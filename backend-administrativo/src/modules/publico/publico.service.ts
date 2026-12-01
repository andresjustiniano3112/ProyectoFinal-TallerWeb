import { Injectable, NotFoundException } from '@nestjs/common';
import { EstadoCalidad, EstadoPublicacion, TipoCuerpoAgua } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class PublicoService {
  constructor(private readonly prisma: PrismaService) {}

  async listarCuerposAgua(filters?: {
    tipo?: TipoCuerpoAgua;
    departamentoId?: number;
    estado?: EstadoCalidad;
    search?: string;
  }) {
    const cuerpos = await this.prisma.cuerpoAgua.findMany({
      where: {
        activo: true,
        ...(filters?.tipo ? { tipo: filters.tipo } : {}),
        ...(filters?.departamentoId
          ? { comunidad: { municipio: { departamentoId: filters.departamentoId } } }
          : {}),
        ...(filters?.search
          ? { nombre: { contains: filters.search.trim(), mode: 'insensitive' } }
          : {}),
      },
      include: {
        comunidad: {
          include: { municipio: { include: { departamento: true } } },
        },
        media: { orderBy: { creadoEn: 'desc' } },
        muestreos: {
          where: { estadoPublicacion: EstadoPublicacion.PUBLICADO },
          orderBy: { fechaMuestreo: 'desc' },
          take: 1,
          include: {
            articulo: true,
            media: { orderBy: { creadoEn: 'desc' }, take: 1 },
          },
        },
        _count: {
          select: {
            muestreos: { where: { estadoPublicacion: EstadoPublicacion.PUBLICADO } },
          },
        },
      },
      orderBy: { nombre: 'asc' },
    });

    const mapped = cuerpos.map((c) => {
      const ultimo = c.muestreos[0] ?? null;
      const imagenPortada =
        c.media.find((m) => m.tipoMedia === 'IMAGEN')?.urlRelativa ??
        ultimo?.media.find((m) => m.tipoMedia === 'IMAGEN')?.urlRelativa ??
        null;

      return {
        id: c.id,
        nombre: c.nombre,
        tipo: c.tipo,
        descripcion: c.descripcion,
        latitud: c.latitud,
        longitud: c.longitud,
        comunidad: c.comunidad.nombre,
        municipio: c.comunidad.municipio.nombre,
        departamento: c.comunidad.municipio.departamento.nombre,
        departamentoId: c.comunidad.municipio.departamento.id,
        imagenPortada,
        totalMuestreosPublicados: c._count.muestreos,
        estadoActual: ultimo?.estadoCalidad ?? null,
        ultimoMuestreo: ultimo
          ? {
              id: ultimo.id,
              fechaMuestreo: ultimo.fechaMuestreo,
              turbidezNtu: ultimo.turbidezNtu,
              clasificacionTurbidez: ultimo.clasificacionTurbidez,
              caudalM3s: ultimo.caudalM3s,
              ph: ultimo.ph,
              oxigenoDisueltoMgL: ultimo.oxigenoDisueltoMgL,
              temperaturaC: ultimo.temperaturaC,
              estadoCalidad: ultimo.estadoCalidad,
              articuloTitulo: ultimo.articulo?.titulo ?? null,
            }
          : null,
      };
    });

    if (filters?.estado) {
      return mapped.filter((c) => c.estadoActual === filters.estado);
    }
    return mapped;
  }

  async detalleCuerpoAgua(id: string) {
    const cuerpo = await this.prisma.cuerpoAgua.findFirst({
      where: { id, activo: true },
      include: {
        comunidad: {
          include: { municipio: { include: { departamento: true } } },
        },
        media: { orderBy: { creadoEn: 'desc' } },
        muestreos: {
          where: { estadoPublicacion: EstadoPublicacion.PUBLICADO },
          orderBy: { fechaMuestreo: 'desc' },
          include: {
            tecnico: { select: { nombreCompleto: true } },
            articulo: {
              include: { autor: { select: { nombreCompleto: true } } },
            },
            media: { orderBy: { creadoEn: 'desc' } },
          },
        },
      },
    });

    if (!cuerpo) {
      throw new NotFoundException('Cuerpo de agua no encontrado.');
    }

    const galeriaMuestreos = cuerpo.muestreos.flatMap((m) =>
      m.media.map((media) => ({
        ...media,
        origen: 'MUESTREO',
        fechaMuestreo: m.fechaMuestreo,
      })),
    );

    const galeriaCuerpo = cuerpo.media.map((media) => ({
      ...media,
      origen: 'CUERPO_AGUA',
      fechaMuestreo: null,
    }));

    return {
      id: cuerpo.id,
      nombre: cuerpo.nombre,
      tipo: cuerpo.tipo,
      descripcion: cuerpo.descripcion,
      latitud: cuerpo.latitud,
      longitud: cuerpo.longitud,
      ubicacion: {
        comunidad: cuerpo.comunidad.nombre,
        municipio: cuerpo.comunidad.municipio.nombre,
        departamento: cuerpo.comunidad.municipio.departamento.nombre,
      },
      estadoActual: cuerpo.muestreos[0]?.estadoCalidad ?? null,
      galeria: [...galeriaCuerpo, ...galeriaMuestreos],
      historialTecnico: cuerpo.muestreos.map((m) => ({
        id: m.id,
        fechaMuestreo: m.fechaMuestreo,
        publicadoEn: m.publicadoEn,
        tecnico: m.tecnico.nombreCompleto,
        turbidezNtu: m.turbidezNtu,
        clasificacionTurbidez: m.clasificacionTurbidez,
        anchoMetros: m.anchoMetros,
        profundidadMediaMetros: m.profundidadMediaMetros,
        velocidadAguaMs: m.velocidadAguaMs,
        areaSeccionM2: m.areaSeccionM2,
        caudalM3s: m.caudalM3s,
        ph: m.ph,
        oxigenoDisueltoMgL: m.oxigenoDisueltoMgL,
        temperaturaC: m.temperaturaC,
        estadoCalidad: m.estadoCalidad,
        observacionesTecnico: m.observacionesTecnico,
        articulo: m.articulo
          ? {
              titulo: m.articulo.titulo,
              contenido: m.articulo.contenido,
              autor: m.articulo.autor.nombreCompleto,
              actualizadoEn: m.articulo.actualizadoEn,
            }
          : null,
        media: m.media,
      })),
    };
  }

  async obtenerResumenYDepartamentos() {
    const [departamentos, totalCuerpos, totalComunidades, totalPublicados] = await Promise.all([
      this.prisma.departamento.findMany({ orderBy: { nombre: 'asc' } }),
      this.prisma.cuerpoAgua.count({ where: { activo: true } }),
      this.prisma.comunidad.count(),
      this.prisma.muestreo.count({ where: { estadoPublicacion: EstadoPublicacion.PUBLICADO } }),
    ]);

    return {
      departamentos,
      stats: {
        totalCuerpos,
        totalComunidades,
        totalPublicados,
      },
    };
  }
}
