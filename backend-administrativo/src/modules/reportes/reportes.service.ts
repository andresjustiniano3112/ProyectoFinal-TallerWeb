import { Injectable } from '@nestjs/common';
import { EstadoCalidad, EstadoPublicacion } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class ReportesService {
  constructor(private readonly prisma: PrismaService) {}

  async reportePorComunidades(filters?: {
    departamentoId?: number;
    municipioId?: number;
    comunidadId?: number;
    fechaDesde?: string;
    fechaHasta?: string;
    soloPublicados?: boolean;
  }) {
    const where: Record<string, unknown> = {};

    if (filters?.soloPublicados) {
      where.estadoPublicacion = EstadoPublicacion.PUBLICADO;
    }

    if (filters?.fechaDesde || filters?.fechaHasta) {
      where.fechaMuestreo = {
        ...(filters.fechaDesde ? { gte: new Date(filters.fechaDesde) } : {}),
        ...(filters.fechaHasta ? { lte: new Date(filters.fechaHasta) } : {}),
      };
    }

    if (filters?.comunidadId) {
      where.cuerpoAgua = { comunidadId: filters.comunidadId };
    } else if (filters?.municipioId) {
      where.cuerpoAgua = { comunidad: { municipioId: filters.municipioId } };
    } else if (filters?.departamentoId) {
      where.cuerpoAgua = {
        comunidad: { municipio: { departamentoId: filters.departamentoId } },
      };
    }

    const muestreos = await this.prisma.muestreo.findMany({
      where,
      include: {
        cuerpoAgua: {
          include: {
            comunidad: {
              include: { municipio: { include: { departamento: true } } },
            },
          },
        },
        tecnico: { select: { id: true, nombreCompleto: true } },
      },
      orderBy: { fechaMuestreo: 'desc' },
    });

    const agrupado = new Map<
      number,
      {
        comunidadId: number;
        comunidad: string;
        municipio: string;
        departamento: string;
        totalAnalisis: number;
        publicados: number;
        pendientes: number;
        observados: number;
        conteoEstados: Record<EstadoCalidad, number>;
        sumTurbidez: number;
        sumCaudal: number;
        sumPh: number;
        sumOxigeno: number;
        sumTemperatura: number;
        cuerposEvaluados: Set<string>;
      }
    >();

    for (const m of muestreos) {
      const com = m.cuerpoAgua.comunidad;
      if (!agrupado.has(com.id)) {
        agrupado.set(com.id, {
          comunidadId: com.id,
          comunidad: com.nombre,
          municipio: com.municipio.nombre,
          departamento: com.municipio.departamento.nombre,
          totalAnalisis: 0,
          publicados: 0,
          pendientes: 0,
          observados: 0,
          conteoEstados: { OPTIMO: 0, BUENO: 0, ALERTA: 0, CRITICO: 0 },
          sumTurbidez: 0,
          sumCaudal: 0,
          sumPh: 0,
          sumOxigeno: 0,
          sumTemperatura: 0,
          cuerposEvaluados: new Set<string>(),
        });
      }

      const item = agrupado.get(com.id)!;
      item.totalAnalisis += 1;
      if (m.estadoPublicacion === EstadoPublicacion.PUBLICADO) item.publicados += 1;
      if (m.estadoPublicacion === EstadoPublicacion.PENDIENTE) item.pendientes += 1;
      if (m.estadoPublicacion === EstadoPublicacion.OBSERVADO) item.observados += 1;
      item.conteoEstados[m.estadoCalidad] += 1;
      item.sumTurbidez += m.turbidezNtu;
      item.sumCaudal += m.caudalM3s;
      item.sumPh += m.ph;
      item.sumOxigeno += m.oxigenoDisueltoMgL;
      item.sumTemperatura += m.temperaturaC;
      item.cuerposEvaluados.add(m.cuerpoAguaId);
    }

    const porComunidad = Array.from(agrupado.values()).map((g) => ({
      comunidadId: g.comunidadId,
      comunidad: g.comunidad,
      municipio: g.municipio,
      departamento: g.departamento,
      cuerposEvaluados: g.cuerposEvaluados.size,
      totalAnalisis: g.totalAnalisis,
      publicados: g.publicados,
      pendientes: g.pendientes,
      observados: g.observados,
      conteoEstados: g.conteoEstados,
      promedios: {
        turbidezNtu: Number((g.sumTurbidez / g.totalAnalisis).toFixed(2)),
        caudalM3s: Number((g.sumCaudal / g.totalAnalisis).toFixed(2)),
        ph: Number((g.sumPh / g.totalAnalisis).toFixed(2)),
        oxigenoDisueltoMgL: Number((g.sumOxigeno / g.totalAnalisis).toFixed(2)),
        temperaturaC: Number((g.sumTemperatura / g.totalAnalisis).toFixed(2)),
      },
    }));

    return {
      resumenGlobal: {
        totalAnalisis: muestreos.length,
        totalComunidades: porComunidad.length,
        publicados: muestreos.filter((m) => m.estadoPublicacion === EstadoPublicacion.PUBLICADO)
          .length,
        pendientes: muestreos.filter((m) => m.estadoPublicacion === EstadoPublicacion.PENDIENTE)
          .length,
      },
      porComunidad,
      detalle: muestreos.map((m) => ({
        id: m.id,
        fechaMuestreo: m.fechaMuestreo,
        departamento: m.cuerpoAgua.comunidad.municipio.departamento.nombre,
        municipio: m.cuerpoAgua.comunidad.municipio.nombre,
        comunidad: m.cuerpoAgua.comunidad.nombre,
        cuerpoAgua: m.cuerpoAgua.nombre,
        tipoCuerpoAgua: m.cuerpoAgua.tipo,
        tecnico: m.tecnico.nombreCompleto,
        turbidezNtu: m.turbidezNtu,
        caudalM3s: m.caudalM3s,
        ph: m.ph,
        oxigenoDisueltoMgL: m.oxigenoDisueltoMgL,
        temperaturaC: m.temperaturaC,
        estadoCalidad: m.estadoCalidad,
        estadoPublicacion: m.estadoPublicacion,
      })),
    };
  }
}
