import axios from 'axios';

export type TipoCuerpoAgua = 'RIO' | 'ARROYO' | 'LAGO' | 'HUMEDAL';
export type EstadoCalidad = 'OPTIMO' | 'BUENO' | 'ALERTA' | 'CRITICO';
export type TipoMedia = 'IMAGEN' | 'VIDEO';

export interface PublicCuerpoAguaCard {
  id: string;
  nombre: string;
  tipo: TipoCuerpoAgua;
  descripcion?: string | null;
  latitud: number;
  longitud: number;
  comunidad: string;
  municipio: string;
  departamento: string;
  departamentoId: number;
  imagenPortada: string | null;
  totalMuestreosPublicados: number;
  estadoActual: EstadoCalidad | null;
  ultimoMuestreo: {
    id: string;
    fechaMuestreo: string;
    turbidezNtu: number;
    clasificacionTurbidez: string;
    caudalM3s: number;
    ph: number;
    oxigenoDisueltoMgL: number;
    temperaturaC: number;
    estadoCalidad: EstadoCalidad;
    articuloTitulo: string | null;
  } | null;
}

export interface PublicMediaItem {
  id: string;
  archivoIdServicio: string;
  urlRelativa: string;
  tipoMedia: TipoMedia;
  nombreOriginal?: string | null;
  origen: 'CUERPO_AGUA' | 'MUESTREO';
  fechaMuestreo?: string | null;
}

export interface PublicCuerpoAguaDetail {
  id: string;
  nombre: string;
  tipo: TipoCuerpoAgua;
  descripcion?: string | null;
  latitud: number;
  longitud: number;
  ubicacion: {
    comunidad: string;
    municipio: string;
    departamento: string;
  };
  estadoActual: EstadoCalidad | null;
  galeria: PublicMediaItem[];
  historialTecnico: Array<{
    id: string;
    fechaMuestreo: string;
    publicadoEn?: string | null;
    tecnico: string;
    turbidezNtu: number;
    clasificacionTurbidez: string;
    anchoMetros: number;
    profundidadMediaMetros: number;
    velocidadAguaMs: number;
    areaSeccionM2: number;
    caudalM3s: number;
    ph: number;
    oxigenoDisueltoMgL: number;
    temperaturaC: number;
    estadoCalidad: EstadoCalidad;
    observacionesTecnico?: string | null;
    articulo: {
      titulo: string;
      contenido: string;
      autor: string;
      actualizadoEn: string;
    } | null;
    media: PublicMediaItem[];
  }>;
}

export interface PublicResumen {
  departamentos: Array<{ id: number; nombre: string }>;
  stats: {
    totalCuerpos: number;
    totalComunidades: number;
    totalPublicados: number;
  };
}

export const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

export function labelTipo(tipo: TipoCuerpoAgua): string {
  const map: Record<TipoCuerpoAgua, string> = {
    RIO: 'Río',
    ARROYO: 'Arroyo',
    LAGO: 'Lago',
    HUMEDAL: 'Humedal',
  };
  return map[tipo];
}

export function estadoStyle(estado: EstadoCalidad | null): { label: string; cls: string } {
  if (!estado) {
    return { label: 'Sin muestreo publicado', cls: 'bg-slate-100 text-slate-600 border-slate-200' };
  }
  const map: Record<EstadoCalidad, { label: string; cls: string }> = {
    OPTIMO: { label: 'Óptimo', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    BUENO: { label: 'Bueno', cls: 'bg-sky-100 text-sky-800 border-sky-200' },
    ALERTA: { label: 'Alerta', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
    CRITICO: { label: 'Crítico', cls: 'bg-rose-100 text-rose-800 border-rose-200' },
  };
  return map[estado];
}
