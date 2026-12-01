import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Droplets, FlaskConical, CheckCircle2, Clock } from 'lucide-react';
import { CalidadBadge, PublicacionBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { CuerpoAgua, Muestreo, SalidaCampo } from '../types';

export const DashboardPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [salidas, setSalidas] = useState<SalidaCampo[]>([]);
  const [muestreos, setMuestreos] = useState<Muestreo[]>([]);
  const [cuerpos, setCuerpos] = useState<CuerpoAgua[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<SalidaCampo[]>('/salidas-campo'),
      api.get<Muestreo[]>('/muestreos'),
      api.get<CuerpoAgua[]>('/cuerpos-agua'),
    ])
      .then(([s, m, c]) => {
        setSalidas(s.data);
        setMuestreos(m.data);
        setCuerpos(c.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const pendientes = muestreos.filter((m) => m.estadoPublicacion === 'PENDIENTE').length;
  const publicados = muestreos.filter((m) => m.estadoPublicacion === 'PUBLICADO').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bienvenido, {user?.nombreCompleto}
          </h1>
          <p className="text-sm text-slate-500">
            {isAdmin
              ? 'Supervisión general de comunidades, salidas de campo y publicación de análisis.'
              : 'Aquí puedes consultar tus salidas de campo asignadas y registrar tus muestreos.'}
          </p>
        </div>
        <Link
          to={isAdmin ? '/salidas' : '/muestreos'}
          className="inline-flex items-center justify-center rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-cyan-700"
        >
          {isAdmin ? '+ Programar Salida de Campo' : '+ Registrar Nuevo Muestreo'}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Salidas {isAdmin ? 'Totales' : 'Asignadas'}</span>
            <Compass className="h-5 w-5 text-cyan-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{loading ? '—' : salidas.length}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Cuerpos de Agua</span>
            <Droplets className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{loading ? '—' : cuerpos.length}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Pendientes de Revisión</span>
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{loading ? '—' : pendientes}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Análisis Publicados</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{loading ? '—' : publicados}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-cyan-600" />
            <h2 className="font-semibold text-slate-900">Últimos Análisis de Muestreo</h2>
          </div>
          <Link to="/muestreos" className="text-xs font-semibold text-cyan-700 hover:underline">
            Ver todos →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Cuerpo de Agua</th>
                <th className="px-5 py-3">Técnico</th>
                <th className="px-5 py-3">Turbidez</th>
                <th className="px-5 py-3">Caudal</th>
                <th className="px-5 py-3">Calidad</th>
                <th className="px-5 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {muestreos.slice(0, 6).map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 whitespace-nowrap text-slate-600">
                    {new Date(m.fechaMuestreo).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-900">{m.cuerpoAgua.nombre}</td>
                  <td className="px-5 py-3 text-slate-600">{m.tecnico.nombreCompleto}</td>
                  <td className="px-5 py-3 font-mono text-xs">{m.turbidezNtu} NTU</td>
                  <td className="px-5 py-3 font-mono text-xs">{m.caudalM3s} m³/s</td>
                  <td className="px-5 py-3">
                    <CalidadBadge estado={m.estadoCalidad} />
                  </td>
                  <td className="px-5 py-3">
                    <PublicacionBadge estado={m.estadoPublicacion} />
                  </td>
                </tr>
              ))}
              {!loading && muestreos.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                    Aún no hay análisis registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
