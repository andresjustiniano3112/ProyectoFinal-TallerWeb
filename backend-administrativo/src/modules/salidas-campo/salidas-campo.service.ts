import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RolUsuario } from '@prisma/client';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateSalidaCampoDto, UpdateSalidaCampoDto } from './dto/salida-campo.dto';

const SALIDA_INCLUDE = {
  creadoPor: { select: { id: true, nombreCompleto: true, email: true } },
  tecnicos: {
    include: {
      tecnico: { select: { id: true, nombreCompleto: true, email: true, activo: true } },
    },
  },
  cuerposAgua: {
    include: {
      cuerpoAgua: {
        include: {
          comunidad: {
            include: { municipio: { include: { departamento: true } } },
          },
        },
      },
    },
  },
  _count: { select: { muestreos: true } },
};

@Injectable()
export class SalidasCampoService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    user: AuthUser,
    filters?: {
      departamentoId?: number;
      cuerpoAguaId?: string;
      tecnicoId?: string;
    },
  ) {
    const where: Record<string, unknown> = {};

    // Técnico solo puede ver las salidas de campo asignadas a su sesión
    if (user.rol === RolUsuario.TECNICO) {
      where.tecnicos = { some: { tecnicoId: user.userId } };
    } else if (filters?.tecnicoId) {
      where.tecnicos = { some: { tecnicoId: filters.tecnicoId } };
    }

    if (filters?.cuerpoAguaId) {
      where.cuerposAgua = { some: { cuerpoAguaId: filters.cuerpoAguaId } };
    }

    if (filters?.departamentoId) {
      where.cuerposAgua = {
        some: {
          ...(filters.cuerpoAguaId ? { cuerpoAguaId: filters.cuerpoAguaId } : {}),
          cuerpoAgua: {
            comunidad: {
              municipio: {
                departamentoId: filters.departamentoId,
              },
            },
          },
        },
      };
    }

    const salidas = await this.prisma.salidaCampo.findMany({
      where,
      include: SALIDA_INCLUDE,
      orderBy: { fechaInicio: 'desc' },
    });

    return salidas.map((s) => ({
      ...s,
      editable: s._count.muestreos === 0,
    }));
  }

  async findOne(id: string, user: AuthUser) {
    const salida = await this.prisma.salidaCampo.findUnique({
      where: { id },
      include: {
        ...SALIDA_INCLUDE,
        muestreos: {
          include: {
            cuerpoAgua: true,
            tecnico: { select: { id: true, nombreCompleto: true, email: true } },
            articulo: true,
            media: true,
          },
          orderBy: { fechaMuestreo: 'desc' },
        },
      },
    });

    if (!salida) throw new NotFoundException('Salida de campo no encontrada.');

    if (user.rol === RolUsuario.TECNICO) {
      const assigned = salida.tecnicos.some((t) => t.tecnicoId === user.userId);
      if (!assigned) {
        throw new ForbiddenException('No estás asignado a esta salida de campo.');
      }
    }

    return {
      ...salida,
      editable: salida._count.muestreos === 0,
    };
  }

  async create(dto: CreateSalidaCampoDto, adminId: string) {
    const inicio = new Date(dto.fechaInicio);
    const fin = new Date(dto.fechaFin);
    if (fin < inicio) {
      throw new BadRequestException('La fecha final no puede ser anterior a la fecha de inicio.');
    }

    const uniqueTecnicos = [...new Set(dto.tecnicosIds)];
    const uniqueCuerpos = [...new Set(dto.cuerposAguaIds)];

    const tecnicosValidos = await this.prisma.usuario.count({
      where: { id: { in: uniqueTecnicos }, rol: RolUsuario.TECNICO, activo: true },
    });
    if (tecnicosValidos !== uniqueTecnicos.length) {
      throw new BadRequestException('Uno o más técnicos indicados no existen o están dados de baja.');
    }

    const cuerposValidos = await this.prisma.cuerpoAgua.count({
      where: { id: { in: uniqueCuerpos }, activo: true },
    });
    if (cuerposValidos !== uniqueCuerpos.length) {
      throw new BadRequestException('Uno o más cuerpos de agua indicados no existen.');
    }

    const created = await this.prisma.salidaCampo.create({
      data: {
        fechaInicio: inicio,
        fechaFin: fin,
        descripcion: dto.descripcion.trim(),
        creadoPorId: adminId,
        tecnicos: { create: uniqueTecnicos.map((tecnicoId) => ({ tecnicoId })) },
        cuerposAgua: { create: uniqueCuerpos.map((cuerpoAguaId) => ({ cuerpoAguaId })) },
      },
      include: SALIDA_INCLUDE,
    });

    return { ...created, editable: true };
  }

  async update(id: string, dto: UpdateSalidaCampoDto) {
    const salida = await this.prisma.salidaCampo.findUnique({
      where: { id },
      include: { _count: { select: { muestreos: true } } },
    });
    if (!salida) throw new NotFoundException('Salida de campo no encontrada.');

    if (salida._count.muestreos > 0) {
      throw new ConflictException(
        'No se puede editar una salida de campo que ya tiene análisis de muestreos registrados.',
      );
    }

    const inicio = dto.fechaInicio ? new Date(dto.fechaInicio) : salida.fechaInicio;
    const fin = dto.fechaFin ? new Date(dto.fechaFin) : salida.fechaFin;
    if (fin < inicio) {
      throw new BadRequestException('La fecha final no puede ser anterior a la fecha de inicio.');
    }

    const uniqueTecnicos = dto.tecnicosIds ? [...new Set(dto.tecnicosIds)] : undefined;
    const uniqueCuerpos = dto.cuerposAguaIds ? [...new Set(dto.cuerposAguaIds)] : undefined;

    const updated = await this.prisma.salidaCampo.update({
      where: { id },
      data: {
        fechaInicio: inicio,
        fechaFin: fin,
        ...(dto.descripcion !== undefined ? { descripcion: dto.descripcion.trim() } : {}),
        ...(uniqueTecnicos
          ? {
              tecnicos: {
                deleteMany: {},
                create: uniqueTecnicos.map((tecnicoId) => ({ tecnicoId })),
              },
            }
          : {}),
        ...(uniqueCuerpos
          ? {
              cuerposAgua: {
                deleteMany: {},
                create: uniqueCuerpos.map((cuerpoAguaId) => ({ cuerpoAguaId })),
              },
            }
          : {}),
      },
      include: SALIDA_INCLUDE,
    });

    return { ...updated, editable: true };
  }

  async remove(id: string) {
    const salida = await this.prisma.salidaCampo.findUnique({
      where: { id },
      include: { _count: { select: { muestreos: true } } },
    });
    if (!salida) throw new NotFoundException('Salida de campo no encontrada.');

    if (salida._count.muestreos > 0) {
      throw new ConflictException(
        'No se puede eliminar una salida de campo que ya tiene análisis de muestreos registrados.',
      );
    }

    await this.prisma.salidaCampo.delete({ where: { id } });
    return { deleted: true, id };
  }
}
