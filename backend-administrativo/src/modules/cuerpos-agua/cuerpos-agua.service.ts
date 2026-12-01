import { Injectable, NotFoundException } from '@nestjs/common';
import { TipoCuerpoAgua } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateCuerpoAguaDto, MediaItemDto, UpdateCuerpoAguaDto } from './dto/cuerpo-agua.dto';

const CUERPO_INCLUDE = {
  comunidad: {
    include: {
      municipio: {
        include: { departamento: true },
      },
    },
  },
  media: { orderBy: { creadoEn: 'desc' as const } },
  _count: { select: { muestreos: true, salidas: true } },
};

@Injectable()
export class CuerposAguaService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(filters?: {
    departamentoId?: number;
    municipioId?: number;
    comunidadId?: number;
    tipo?: TipoCuerpoAgua;
    search?: string;
  }) {
    return this.prisma.cuerpoAgua.findMany({
      where: {
        activo: true,
        ...(filters?.tipo ? { tipo: filters.tipo } : {}),
        ...(filters?.comunidadId ? { comunidadId: filters.comunidadId } : {}),
        ...(filters?.municipioId ? { comunidad: { municipioId: filters.municipioId } } : {}),
        ...(filters?.departamentoId
          ? { comunidad: { municipio: { departamentoId: filters.departamentoId } } }
          : {}),
        ...(filters?.search
          ? { nombre: { contains: filters.search.trim(), mode: 'insensitive' } }
          : {}),
      },
      include: CUERPO_INCLUDE,
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.cuerpoAgua.findUnique({
      where: { id },
      include: CUERPO_INCLUDE,
    });
    if (!item) throw new NotFoundException('Cuerpo de agua no encontrado.');
    return item;
  }

  async create(dto: CreateCuerpoAguaDto) {
    const comunidad = await this.prisma.comunidad.findUnique({
      where: { id: dto.comunidadId },
    });
    if (!comunidad) throw new NotFoundException('La comunidad indicada no existe.');

    return this.prisma.cuerpoAgua.create({
      data: {
        nombre: dto.nombre.trim(),
        tipo: dto.tipo,
        descripcion: dto.descripcion?.trim(),
        latitud: dto.latitud,
        longitud: dto.longitud,
        comunidadId: dto.comunidadId,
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
      include: CUERPO_INCLUDE,
    });
  }

  async update(id: string, dto: UpdateCuerpoAguaDto) {
    await this.findOne(id);

    if (dto.comunidadId) {
      const comunidad = await this.prisma.comunidad.findUnique({
        where: { id: dto.comunidadId },
      });
      if (!comunidad) throw new NotFoundException('La comunidad indicada no existe.');
    }

    return this.prisma.cuerpoAgua.update({
      where: { id },
      data: {
        ...(dto.nombre !== undefined ? { nombre: dto.nombre.trim() } : {}),
        ...(dto.tipo !== undefined ? { tipo: dto.tipo } : {}),
        ...(dto.descripcion !== undefined ? { descripcion: dto.descripcion.trim() } : {}),
        ...(dto.latitud !== undefined ? { latitud: dto.latitud } : {}),
        ...(dto.longitud !== undefined ? { longitud: dto.longitud } : {}),
        ...(dto.comunidadId !== undefined ? { comunidadId: dto.comunidadId } : {}),
        ...(dto.media
          ? {
              media: {
                deleteMany: {},
                create: dto.media.map((m) => ({
                  archivoIdServicio: m.archivoIdServicio,
                  urlRelativa: m.urlRelativa,
                  tipoMedia: m.tipoMedia,
                  nombreOriginal: m.nombreOriginal,
                })),
              },
            }
          : {}),
      },
      include: CUERPO_INCLUDE,
    });
  }

  async addMedia(id: string, items: MediaItemDto[]) {
    await this.findOne(id);
    await this.prisma.mediaArchivo.createMany({
      data: items.map((m) => ({
        archivoIdServicio: m.archivoIdServicio,
        urlRelativa: m.urlRelativa,
        tipoMedia: m.tipoMedia,
        nombreOriginal: m.nombreOriginal,
        cuerpoAguaId: id,
      })),
    });
    return this.findOne(id);
  }

  async removeMedia(cuerpoAguaId: string, mediaId: string) {
    const media = await this.prisma.mediaArchivo.findFirst({
      where: { id: mediaId, cuerpoAguaId },
    });
    if (!media) throw new NotFoundException('Archivo de galería no encontrado.');
    await this.prisma.mediaArchivo.delete({ where: { id: mediaId } });
    return { deleted: true, mediaId };
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    if (item._count.muestreos > 0 || item._count.salidas > 0) {
      return this.prisma.cuerpoAgua.update({
        where: { id },
        data: { activo: false },
      });
    }
    return this.prisma.cuerpoAgua.delete({ where: { id } });
  }
}
