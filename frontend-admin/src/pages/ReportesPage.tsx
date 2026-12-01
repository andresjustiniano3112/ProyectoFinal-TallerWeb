import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalidadBadge, PublicacionBadge } from '../components/Badges';
import { api } from '../services/api';
import { Comunidad, Departamento, EstadoCalidad, EstadoPublicacion } from '../types';

interface ReporteResponse {
  resumenGlobal: {
    totalAnalisis: number;
    totalComunidades: number;
    publicados: number;
    pendientes: number;
  };
  porComunidad: Array<{
    comunidadId: number;
    comunidad: string;
    municipio: string;
    departamento: string;
    cuerposEvaluados: number;
    totalAnalisis: number;
    publicados: number;
    pendientes: number;
    conteoEstados: Record<EstadoCalidad, number>;
    promedios: {
      turbidezNtu: number;
      caudalM3s: number;
      ph: number;
      oxigenoDisueltoMgL: number;
      temperaturaC: number;
    };
  }>;
  detalle: Array<{
    id: string;
    fechaMuestreo: string;
    departamento: string;
    municipio: string;
    comunidad: string;
    cuerpoAgua: string;
    tecnico: string;
    turbidezNtu: number;
    caudalM3s: number;
    ph: number;
    oxigenoDisueltoMgL: number;
    temperaturaC: number;
    estadoCalidad: EstadoCalidad;
    estadoPublicacion: EstadoPublicacion;
  }>;
}

export const ReportesPage: React.FC = () => {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [comunidades, setComunidades] = useState<Comunidad[]>([]);
  const [reporte, setReporte] = useState<ReporteResponse | null>(null);
  const [filtros, setFiltros] = useState({
    departamentoId: '',
    comunidadId: '',
    fechaDesde: '',
    fechaHasta: '',
    soloPublicados: false,
  });

  useEffect(() => {
    Promise.all([
      api.get<Departamento[]>('/localidades/departamentos'),
      api.get<Comunidad[]>('/localidades/comunidades'),
    ]).then(([d, c]) => {
      setDepartamentos(d.data);
      setComunidades(c.data);
    });
  }, []);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (filtros.departamentoId) params.departamentoId = filtros.departamentoId;
    if (filtros.comunidadId) params.comunidadId = filtros.comunidadId;
    if (filtros.fechaDesde) params.fechaDesde = filtros.fechaDesde;
    if (filtros.fechaHasta) params.fechaHasta = filtros.fechaHasta;
    if (filtros.soloPublicados) params.soloPublicados = 'true';

    api.get<ReporteResponse>('/reportes/comunidades', { params }).then((r) => setReporte(r.data));
  }, [filtros]);

  const exportCsv = () => {
    if (!reporte) return;
    const headers = [
      'Fecha',
      'Departamento',
      'Municipio',
      'Comunidad',
      'CuerpoAgua',
      'Tecnico',
      'Turbidez_NTU',
      'Caudal_m3s',
      'pH',
      'Oxigeno_mgL',
      'Temp_C',
      'Calidad',
      'Publicacion',
    ];
    const rows = reporte.detalle.map((d) => [
      new Date(d.fechaMuestreo).toISOString().slice(0, 10),
      d.departamento,
      d.municipio,
      d.comunidad,
      d.cuerpoAgua,
      d.tecnico,
      d.turbidezNtu,
      d.caudalM3s,
      d.ph,
      d.oxigenoDisueltoMgL,
      d.temperaturaC,
      d.estadoCalidad,
      d.estadoPublicacion,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reporte_analisis_comunidades.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reporte de Análisis por Comunidades</h1>
          <p className="text-sm text-slate-500">
            Consolidado estadístico, promedios físico-químicos y trazabilidad por comunidad.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Download className="h-4 w-4" /> Exportar CSV
        </button>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-5">
        <select
          value={filtros.departamentoId}
          onChange={(e) => setFiltros({ ...filtros, departamentoId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Todos los departamentos</option>
          {departamentos.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nombre}
            </option>
          ))}
        </select>

        <select
          value={filtros.comunidadId}
          onChange={(e) => setFiltros({ ...filtros, comunidadId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Todas las comunidades</option>
          {comunidades.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filtros.fechaDesde}
          onChange={(e) => setFiltros({ ...filtros, fechaDesde: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <input
          type="date"
          value={filtros.fechaHasta}
          onChange={(e) => setFiltros({ ...filtros, fechaHasta: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filtros.soloPublicados}
            onChange={(e) => setFiltros({ ...filtros, soloPublicados: e.target.checked })}
          />
          <span>Solo publicados</span>
        </label>
      </div>

      {reporte && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Total Análisis</span>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {reporte.resumenGlobal.totalAnalisis}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Comunidades</span>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {reporte.resumenGlobal.totalComunidades}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Publicados</span>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {reporte.resumenGlobal.publicados}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs font-semibold uppercase text-slate-500">Pendientes</span>
              <p className="mt-1 text-2xl font-bold text-amber-600">
                {reporte.resumenGlobal.pendientes}
              </p>
            </div>
          </div>

          {reporte.porComunidad.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 font-semibold text-slate-900">
                Distribución de Calidad de Agua por Comunidad
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={reporte.porComunidad.map((c) => ({
                      comunidad: c.comunidad,
                      Óptimo: c.conteoEstados.OPTIMO,
                      Bueno: c.conteoEstados.BUENO,
                      Alerta: c.conteoEstados.ALERTA,
                      Crítico: c.conteoEstados.CRITICO,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="comunidad" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Óptimo" fill="#10b981" />
                    <Bar dataKey="Bueno" fill="#0284c7" />
                    <Bar dataKey="Alerta" fill="#f59e0b" />
                    <Bar dataKey="Crítico" fill="#e11d48" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Resumen por comunidad */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3">
              <h2 className="font-semibold text-slate-900">Promedios por Comunidad</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Comunidad</th>
                    <th className="px-4 py-3">Cuerpos</th>
                    <th className="px-4 py-3">Análisis</th>
                    <th className="px-4 py-3">Turbidez Prom.</th>
                    <th className="px-4 py-3">Caudal Prom.</th>
                    <th className="px-4 py-3">pH Prom.</th>
                    <th className="px-4 py-3">OD Prom.</th>
                    <th className="px-4 py-3">Temp. Prom.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reporte.porComunidad.map((c) => (
                    <tr key={c.comunidadId}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{c.comunidad}</p>
                        <p className="text-xs text-slate-400">
                          {c.municipio} · {c.departamento}
                        </p>
                      </td>
                      <td className="px-4 py-3">{c.cuerposEvaluados}</td>
                      <td className="px-4 py-3 font-semibold">{c.totalAnalisis}</td>
                      <td className="px-4 py-3 font-mono text-xs">{c.promedios.turbidezNtu} NTU</td>
                      <td className="px-4 py-3 font-mono text-xs">{c.promedios.caudalM3s} m³/s</td>
                      <td className="px-4 py-3 font-mono text-xs">{c.promedios.ph}</td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {c.promedios.oxigenoDisueltoMgL} mg/L
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{c.promedios.temperaturaC} °C</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detalle */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3">
              <h2 className="font-semibold text-slate-900">Detalle de Análisis</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Comunidad</th>
                    <th className="px-4 py-3">Cuerpo de Agua</th>
                    <th className="px-4 py-3">Técnico</th>
                    <th className="px-4 py-3">Turbidez</th>
                    <th className="px-4 py-3">Caudal</th>
                    <th className="px-4 py-3">Calidad</th>
                    <th className="px-4 py-3">Publicación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reporte.detalle.map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-2.5">{new Date(d.fechaMuestreo).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5">{d.comunidad}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{d.cuerpoAgua}</td>
                      <td className="px-4 py-2.5">{d.tecnico}</td>
                      <td className="px-4 py-2.5 font-mono">{d.turbidezNtu} NTU</td>
                      <td className="px-4 py-2.5 font-mono">{d.caudalM3s} m³/s</td>
                      <td className="px-4 py-2.5">
                        <CalidadBadge estado={d.estadoCalidad} />
                      </td>
                      <td className="px-4 py-2.5">
                        <PublicacionBadge estado={d.estadoPublicacion} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
