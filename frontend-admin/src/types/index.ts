export type RolUsuario = 'ADMINISTRATIVO' | 'TECNICO';
export type TipoCuerpoAgua = 'RIO' | 'ARROYO' | 'LAGO' | 'HUMEDAL';
export type EstadoCalidad = 'OPTIMO' | 'BUENO' | 'ALERTA' | 'CRITICO';
export type EstadoPublicacion = 'PENDIENTE' | 'PUBLICADO' | 'OBSERVADO';
export type TipoMedia = 'IMAGEN' | 'VIDEO';

export interface Usuario {
  id: string;
  nombreCompleto: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  creadoEn?: string;
}

export interface Departamento {
  id: number;
  nombre: string;
  _count?: { municipios: number };
}

export interface Municipio {
  id: number;
  nombre: string;
  departamentoId: number;
  departamento?: Departamento;
  _count?: { comunidades: number };
}

export interface Comunidad {
  id: number;
  nombre: string;
  municipioId: number;
  municipio?: Municipio & { departamento: Departamento };
  _count?: { cuerposAgua: number };
}

export interface MediaItem {
  id?: string;
  archivoIdServicio: string;
  urlRelativa: string;
  tipoMedia: TipoMedia;
  nombreOriginal?: string | null;
}

export interface CuerpoAgua {
  id: string;
  nombre: string;
  tipo: TipoCuerpoAgua;
  descripcion?: string | null;
  latitud: number;
  longitud: number;
  comunidadId: number;
  activo: boolean;
  comunidad: Comunidad;
  media: MediaItem[];
  _count?: { muestreos: number; salidas: number };
}

export interface SalidaCampo {
  id: string;
  fechaInicio: string;
  fechaFin: string;
  descripcion: string;
  editable: boolean;
  creadoPor: { id: string; nombreCompleto: string; email: string };
  tecnicos: { tecnicoId: string; tecnico: Usuario }[];
  cuerposAgua: { cuerpoAguaId: string; cuerpoAgua: CuerpoAgua }[];
  _count: { muestreos: number };
}

export interface ArticuloInformativo {
  id: string;
  titulo: string;
  contenido: string;
  autor?: { id: string; nombreCompleto: string };
  actualizadoEn?: string;
}

export interface Muestreo {
  id: string;
  salidaCampoId: string;
  cuerpoAguaId: string;
  tecnicoId: string;
  fechaMuestreo: string;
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
  estadoPublicacion: EstadoPublicacion;
  comentarioRevision?: string | null;
  publicadoEn?: string | null;
  salidaCampo: { id: string; fechaInicio: string; fechaFin: string; descripcion: string };
  cuerpoAgua: CuerpoAgua;
  tecnico: { id: string; nombreCompleto: string; email: string };
  revisadoPor?: { id: string; nombreCompleto: string; email: string } | null;
  articulo?: ArticuloInformativo | null;
  media: MediaItem[];
}
