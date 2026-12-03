import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  Activity,
  Droplets,
  MapPin,
  Search,
  ShieldCheck,
  Waves,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  EstadoCalidad,
  estadoStyle,
  labelTipo,
  publicApi,
  PublicCuerpoAguaCard,
  PublicResumen,
  TipoCuerpoAgua,
} from '../services/publicApi';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export const HomePage: React.FC = () => {
  const [resumen, setResumen] = useState<PublicResumen | null>(null);
  const [cuerpos, setCuerpos] = useState<PublicCuerpoAguaCard[]>([]);
  const [loading, setLoading] = useState(true);

  const [tipo, setTipo] = useState<TipoCuerpoAgua | ''>('');
  const [departamentoId, setDepartamentoId] = useState('');
  const [estado, setEstado] = useState<EstadoCalidad | ''>('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    publicApi.get<PublicResumen>('/public/resumen').then((r) => setResumen(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (tipo) params.tipo = tipo;
    if (departamentoId) params.departamentoId = departamentoId;
    if (estado) params.estado = estado;
    if (search.trim()) params.search = search.trim();

    publicApi
      .get<PublicCuerpoAguaCard[]>('/public/cuerpos-agua', { params })
      .then((r) => setCuerpos(r.data))
      .finally(() => setLoading(false));
  }, [tipo, departamentoId, estado, search]);

  const mapCenter: [number, number] =
    cuerpos.length > 0 ? [cuerpos[0].latitud, cuerpos[0].longitud] : [-17.3895, -66.1568];

  return (
    <div className="space-y-12 pb-16">
      {/* Hero de Concientización */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-cyan-950 to-teal-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-200 border border-cyan-400/30">
              <Waves className="h-3.5 w-3.5" /> Observatorio Ciudadano de Recursos Hídricos
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              CUIDEMOS nuestros ríos, arroyos, lagos y humedales
            </h1>
            <p className="mt-4 text-base text-cyan-100/90 sm:text-lg">
              Consulta de forma abierta el estado actual y el historial técnico de calidad de agua
              en las comunidades. Información verificada para proteger la vida y los ecosistemas.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 max-w-3xl">
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur border border-white/15">
              <p className="text-xs uppercase tracking-wider text-cyan-200">Cuerpos Monitoreados</p>
              <p className="mt-1 text-3xl font-bold">{resumen?.stats.totalCuerpos ?? '—'}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur border border-white/15">
              <p className="text-xs uppercase tracking-wider text-cyan-200">Comunidades</p>
              <p className="mt-1 text-3xl font-bold">{resumen?.stats.totalComunidades ?? '—'}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur border border-white/15">
              <p className="text-xs uppercase tracking-wider text-cyan-200">Análisis Publicados</p>
              <p className="mt-1 text-3xl font-bold">{resumen?.stats.totalPublicados ?? '—'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filtros + Galería de Cuerpos de Agua */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Galería de Cuerpos de Agua</h2>
            <p className="text-sm text-slate-500">
              El estado de cada sitio refleja su último análisis técnico revisado y publicado.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar cuerpo de agua..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoCuerpoAgua | '')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Todos los tipos</option>
            <option value="RIO">Ríos</option>
            <option value="ARROYO">Arroyos</option>
            <option value="LAGO">Lagos</option>
            <option value="HUMEDAL">Humedales</option>
          </select>

          <select
            value={departamentoId}
            onChange={(e) => setDepartamentoId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Todos los departamentos</option>
            {resumen?.departamentos.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nombre}
              </option>
            ))}
          </select>

          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value as EstadoCalidad | '')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Todos los estados</option>
            <option value="OPTIMO">Óptimo</option>
            <option value="BUENO">Bueno</option>
            <option value="ALERTA">Alerta</option>
            <option value="CRITICO">Crítico</option>
          </select>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Cargando cuerpos de agua...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cuerpos.map((c) => {
              const badge = estadoStyle(c.estadoActual);
              return (
                <Link
                  key={c.id}
                  to={`/cuerpo/${c.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-cyan-700 via-teal-700 to-slate-800">
                    {c.imagenPortada ? (
                      <img
                        src={c.imagenPortada}
                        alt={c.nombre}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-cyan-100/80">
                        <Droplets className="h-12 w-12 opacity-60" />
                        <span className="mt-2 text-xs font-medium">{labelTipo(c.tipo)}</span>
                      </div>
                    )}

                    <div className="absolute left-3 top-3 flex gap-2">
                      <span className="rounded-full bg-slate-900/75 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur">
                        {labelTipo(c.tipo)}
                      </span>
                    </div>

                    <div className="absolute right-3 top-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold shadow-xs ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-cyan-700">
                      {c.nombre}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                      {c.comunidad}, {c.municipio} ({c.departamento})
                    </p>

                    {c.ultimoMuestreo ? (
                      <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-center border border-slate-100">
                        <div>
                          <p className="text-[10px] uppercase text-slate-400">Turbidez</p>
                          <p className="text-xs font-bold text-slate-800">
                            {c.ultimoMuestreo.turbidezNtu} NTU
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-slate-400">Caudal</p>
                          <p className="text-xs font-bold text-slate-800">
                            {c.ultimoMuestreo.caudalM3s} m³/s
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-slate-400">pH</p>
                          <p className="text-xs font-bold text-slate-800">{c.ultimoMuestreo.ph}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-xs text-slate-400 italic">
                        Próximamente se publicarán resultados técnicos.
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-4 text-xs font-semibold text-cyan-700">
                      <span>{c.totalMuestreosPublicados} registro(s) técnico(s)</span>
                      <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                        Ver detalle <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}

            {cuerpos.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-400">
                No se encontraron cuerpos de agua con los criterios seleccionados.
              </div>
            )}
          </div>
        )}
      </section>

      {/* Mapa General */}
      {cuerpos.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Mapa de Sitios Monitoreados</h2>
            <p className="text-sm text-slate-500">
              Ubicación geográfica precisa de cada cuerpo de agua evaluado.
            </p>
          </div>
          <div className="h-96 w-full overflow-hidden rounded-2xl border border-slate-200 shadow-xs">
            <MapContainer center={mapCenter} zoom={7} className="h-full w-full">
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {cuerpos.map((c) => (
                <Marker key={c.id} position={[c.latitud, c.longitud]}>
                  <Popup>
                    <div className="text-xs space-y-1">
                      <p className="font-bold text-slate-900">{c.nombre}</p>
                      <p className="text-slate-600">
                        {labelTipo(c.tipo)} · {c.comunidad}
                      </p>
                      <p className="font-semibold">Estado: {estadoStyle(c.estadoActual).label}</p>
                      <Link
                        to={`/cuerpo/${c.id}`}
                        className="inline-block font-semibold text-cyan-700 underline"
                      >
                        Ver historial técnico →
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </section>
      )}

      {/* Guía de Concientización */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-cyan-900">
            <Info className="h-5 w-5 text-cyan-700" />
            <h2 className="text-xl font-bold">¿Cómo interpretamos la calidad del agua?</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
            <div className="rounded-xl bg-white p-4 border border-cyan-100">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Droplets className="h-4 w-4 text-cyan-600" /> Turbidez (NTU)
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Mide partículas en suspensión. Menor a <strong>5 NTU</strong> es agua clara apta
                para tratamiento de consumo humano; mayor a <strong>50 NTU</strong> indica agua muy
                turbia no apta.
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-cyan-100">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Activity className="h-4 w-4 text-emerald-600" /> pH, Oxígeno y Temperatura
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Un <strong>pH entre 6.5 y 8.5</strong> y <strong>oxígeno disuelto ≥ 6 mg/L</strong>{' '}
                sostienen ecosistemas saludables. Temperaturas elevadas reducen el oxígeno disponible.
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-cyan-100">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-sky-600" /> Caudal (Q = A × V)
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Representa el volumen de agua (m³/s) que atraviesa una sección del cauce. Permite
                detectar sequías, crecidas y capacidad de dilución natural.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
