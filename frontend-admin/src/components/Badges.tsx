import React from 'react';
import { EstadoCalidad, EstadoPublicacion, TipoCuerpoAgua } from '../types';

export const CalidadBadge: React.FC<{ estado: EstadoCalidad | null }> = ({ estado }) => {
  if (!estado) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
        Sin evaluar
      </span>
    );
  }
  const styles: Record<EstadoCalidad, string> = {
    OPTIMO: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    BUENO: 'bg-sky-100 text-sky-800 border border-sky-200',
    ALERTA: 'bg-amber-100 text-amber-800 border border-amber-200',
    CRITICO: 'bg-rose-100 text-rose-800 border border-rose-200',
  };
  const labels: Record<EstadoCalidad, string> = {
    OPTIMO: 'Óptimo',
    BUENO: 'Bueno',
    ALERTA: 'Alerta',
    CRITICO: 'Crítico',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[estado]}`}>
      {labels[estado]}
    </span>
  );
};

export const PublicacionBadge: React.FC<{ estado: EstadoPublicacion }> = ({ estado }) => {
  const styles: Record<EstadoPublicacion, string> = {
    PENDIENTE: 'bg-amber-50 text-amber-700 border border-amber-200',
    PUBLICADO: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    OBSERVADO: 'bg-rose-50 text-rose-700 border border-rose-200',
  };
  const labels: Record<EstadoPublicacion, string> = {
    PENDIENTE: 'Pendiente revisión',
    PUBLICADO: 'Publicado',
    OBSERVADO: 'Observado',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[estado]}`}>
      {labels[estado]}
    </span>
  );
};

export const TipoAguaBadge: React.FC<{ tipo: TipoCuerpoAgua }> = ({ tipo }) => {
  const labels: Record<TipoCuerpoAgua, string> = {
    RIO: 'Río',
    ARROYO: 'Arroyo',
    LAGO: 'Lago',
    HUMEDAL: 'Humedal',
  };
  return (
    <span className="inline-flex items-center rounded-md bg-cyan-50 px-2 py-0.5 text-xs font-medium text-cyan-800 border border-cyan-200">
      {labels[tipo]}
    </span>
  );
};
