import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EstadoCalidad, EstadoPublicacion, RolUsuario } from '@prisma/client';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { evaluarCalidadMuestreo } from '../../domain/water-quality.domain';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateMuestreoDto, RevisarMuestreoDto } from './dto/muestreo.dto';

const MUESTREO_INCLUDE = {
  salidaCampo: {
    select: { id: true, fechaInicio: true, fechaFin: true, descripcion: true },
  },
  cuerpoAgua: {
    include: {
      comunidad: {
        include: { municipio: { include: { departamento: true } } },
      },
    },
  },
  tecnico: { select: { id: true, nombreCompleto: true, email: true } },
  revisadoPor: { select: { id: true, nombreCompleto: true, email: true } },
  articulo: {
    include: {
      autor: { select: { id: true, nombreCompleto: true } },
    },
  },
  media: { orderBy: { creadoEn: 'desc' as const } },
};

@Injectable()
export class MuestreosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMuestreoDto, user: AuthUser) {
    const salida = await this.prisma.salidaCampo.findUnique({
      where: { id: dto.salidaCampoId },
      include: { tecnicos: true, cuerposAgua: true },
    });

    if (!salida) {
      throw new NotFoundException('Salida de campo no encontrada.');
    }

    if (user.rol === RolUsuario.TECNICO) {
      const assigned = salida.tecnicos.some((t) => t.tecnicoId === user.userId);
      if (!assigned) {
        throw new ForbiddenException(
          'Solo puedes registrar muestreos en salidas de campo donde estés asignado.',
        );
      }
    }

    const bodyInSalida = salida.cuerposAgua.some(
      (c) => c.cuerpoAguaId === dto.cuerpoAguaId,
    );
    if (!bodyInSalida) {
      throw new BadRequestException(
        'El cuerpo de agua seleccionado no forma parte de esta salida de campo.',
      );
    }

    const evaluacion = evaluarCalidadMuestreo({
      turbidezNtu: dto.turbidezNtu,
      anchoMetros: dto.anchoMetros,
      profundidadMediaMetros: dto.profundidadMediaMetros,
      velocidadAguaMs: dto.velocidadAguaMs,
      ph: dto.ph,
      oxigenoDisueltoMgL: dto.oxigenoDisueltoMgL,
      temperaturaC: dto.temperaturaC,
    });

    return this.prisma.muestreo.create({
      data: {
        salidaCampoId: dto.salidaCampoId,
        cuerpoAguaId: dto.cuerpoAguaId,
        tecnicoId: user.userId,
        fechaMuestreo: dto.fechaMuestreo ? new Date(dto.fechaMuestreo) : new Date(),
        turbidezNtu: dto.turbidezNtu,
        clasificacionTurbidez: evaluacion.clasificacionTurbidez,
        anchoMetros: dto.anchoMetros,
        profundidadMediaMetros: dto.profundidadMediaMetros,
        velocidadAguaMs: dto.velocidadAguaMs,
        areaSeccionM2: evaluacion.areaSeccionM2,
        caudalM3s: evaluacion.caudalM3s,
        ph: dto.ph,
        oxigenoDisueltoMgL: dto.oxigenoDisueltoMgL,
        temperaturaC: dto.temperaturaC,
        estadoCalidad: evaluacion.estadoCalidad as EstadoCalidad,
        observacionesTecnico: dto.observacionesTecnico?.trim(),
        estadoPublicacion: EstadoPublicacion.PENDIENTE,
        media: dto.media?.length
          ? {
              create: dto.media.map((m) => ({
                archivoIdServicio: m.archivoIdServicio,
                urlRelativa: m.urlRelativa,
                tipoMedia: m.tipoMedia,
                nombreOriginal: m.nombreOriginal,
              })),
            }
          : undefined,
      },
      include: MUESTREO_INCLUDE,
    });
  }

  findAll(
    user: AuthUser,
    filters?: {
      salidaCampoId?: string;
      cuerpoAguaId?: string;
      estadoPublicacion?: EstadoPublicacion;
      comunidadId?: number;
    },
  ) {
    return this.prisma.muestreo.findMany({
      where: {
        ...(user.rol === RolUsuario.TECNICO ? { tecnicoId: user.userId } : {}),
        ...(filters?.salidaCampoId ? { salidaCampoId: filters.salidaCampoId } : {}),
        ...(filters?.cuerpoAguaId ? { cuerpoAguaId: filters.cuerpoAguaId } : {}),
        ...(filters?.estadoPublicacion
          ? { estadoPublicacion: filters.estadoPublicacion }
          : {}),
        ...(filters?.comunidadId
          ? { cuerpoAgua: { comunidadId: filters.comunidadId } }
          : {}),
      },
      include: MUESTREO_INCLUDE,
      orderBy: { fechaMuestreo: 'desc' },
    });
  }

  async findOne(id: string, user: AuthUser) {
    const muestreo = await this.prisma.muestreo.findUnique({
      where: { id },
      include: MUESTREO_INCLUDE,
    });
    if (!muestreo) throw new NotFoundException('Muestreo no encontrado.');

    if (user.rol === RolUsuario.TECNICO && muestreo.tecnicoId !== user.userId) {
      throw new ForbiddenException('No tienes permiso para ver este muestreo.');
    }

    return muestreo;
  }

  async revisarYPublicar(id: string, dto: RevisarMuestreoDto, adminId: string) {
    const muestreo = await this.prisma.muestreo.findUnique({
      where: { id },
      include: { articulo: true },
    });
    if (!muestreo) throw new NotFoundException('Muestreo no encontrado.');

    const hasArticulo =
      Boolean(dto.articuloTitulo?.trim()) && Boolean(dto.articuloContenido?.trim());

    if (
      (dto.articuloTitulo?.trim() && !dto.articuloContenido?.trim()) ||
      (!dto.articuloTitulo?.trim() && dto.articuloContenido?.trim())
    ) {
      throw new BadRequestException(
        'Si incluyes un artículo informativo, debes completar tanto el título como el contenido.',
      );
    }

    return this.prisma.muestreo.update({
      where: { id },
      data: {
        estadoPublicacion: dto.estadoPublicacion,
        revisadoPorId: adminId,
        comentarioRevision: dto.comentarioRevision?.trim(),
        publicadoEn:
          dto.estadoPublicacion === EstadoPublicacion.PUBLICADO
            ? muestreo.publicadoEn ?? new Date()
            : null,
        ...(hasArticulo
          ? {
              articulo: {
                upsert: {
                  create: {
                    titulo: dto.articuloTitulo!.trim(),
                    contenido: dto.articuloContenido!.trim(),
                    autorId: adminId,
                  },
                  update: {
                    titulo: dto.articuloTitulo!.trim(),
                    contenido: dto.articuloContenido!.trim(),
                    autorId: adminId,
                  },
                },
              },
            }
          : {}),
      },
      include: MUESTREO_INCLUDE,
    });
  }
}
