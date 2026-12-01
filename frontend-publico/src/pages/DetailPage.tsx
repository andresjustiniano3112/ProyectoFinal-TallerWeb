import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import {
  ArrowLeft,
  Calendar,
  FileText,
  Film,
  Image as ImageIcon,
  MapPin,
  User,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  estadoStyle,
  labelTipo,
  publicApi,
  PublicCuerpoAguaDetail,
} from '../services/publicApi';

export const DetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<PublicCuerpoAguaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    publicApi
      .get<PublicCuerpoAguaDetail>(`/public/cuerpos-agua/${id}`)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-400">
        Cargando ficha técnica...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center space-y-4">
        <p className="text-slate-600">No se encontró el cuerpo de agua solicitado.</p>
        <Link to="/" className="text-sm font-semibold text-cyan-700 hover:underline">
          ← Volver a la galería
        </Link>
      </div>
    );
  }

  const badge = estadoStyle(data.estadoActual);
  const ultimo = data.historialTecnico[0] ?? null;
  const chartData = [...data.historialTecnico]
    .reverse()
    .map((h) => ({
      fecha: new Date(h.fechaMuestreo).toLocaleDateString(),
      Turbidez: h.turbidezNtu,
      Caudal: h.caudalM3s,
      pH: h.ph,
      Oxígeno: h.oxigenoDisueltoMgL,
    }));

  const articulos = data.historialTecnico.filter((h) => h.articulo);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Volver a todos los cuerpos de agua
      </Link>

      {/* Cabecera */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-cyan-50 px-3 py-0.5 text-xs font-semibold text-cyan-800 border border-cyan-200">
                {labelTipo(data.tipo)}
              </span>
              <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${badge.cls}`}>
                Estado actual: {badge.label}
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">{data.nombre}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4 text-cyan-600" />
              {data.ubicacion.comunidad} · {data.ubicacion.municipio} ·{' '}
              {data.ubicacion.departamento}
            </p>
            {data.descripcion && (
              <p className="mt-3 max-w-3xl text-sm text-slate-600 leading-relaxed">
                {data.descripcion}
              </p>
            )}
          </div>
          <div className="text-right font-mono text-xs text-slate-500">
            <p>Lat: {data.latitud.toFixed(6)}</p>
            <p>Lng: {data.longitud.toFixed(6)}</p>
          </div>
        </div>

        {/* Último muestreo KPIs */}
        {ultimo && (
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-5">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Turbidez</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{ultimo.turbidezNtu} NTU</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{ultimo.clasificacionTurbidez}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Caudal (Q=A×V)</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{ultimo.caudalM3s} m³/s</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                A={ultimo.areaSeccionM2}m² · V={ultimo.velocidadAguaMs}m/s
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">pH</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{ultimo.ph}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Rango óptimo: 6.5 - 8.5</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Oxígeno Disuelto</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {ultimo.oxigenoDisueltoMgL} mg/L
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Óptimo: ≥ 6 mg/L</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Temperatura</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{ultimo.temperaturaC} °C</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Último: {new Date(ultimo.fechaMuestreo).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Artículos Informativos */}
      {articulos.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <FileText className="h-5 w-5 text-cyan-600" /> Artículos Informativos y Recomendaciones
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {articulos.map((h) => (
              <article
                key={h.id}
                className="rounded-xl border border-cyan-100 bg-white p-5 shadow-xs space-y-2"
              >
                <span className="text-xs font-medium text-cyan-700">
                  Publicado el {new Date(h.publicadoEn || h.fechaMuestreo).toLocaleDateString()} ·{' '}
                  {h.articulo!.autor}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{h.articulo!.titulo}</h3>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {h.articulo!.contenido}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Galería de Imágenes y Videos + Ubicación */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <ImageIcon className="h-5 w-5 text-cyan-600" /> Galería de Imágenes y Videos (
            {data.galeria.length})
          </h2>
          {data.galeria.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {data.galeria.map((item) =>
                item.tipoMedia === 'IMAGEN' ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedImage(item.urlRelativa)}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 focus:outline-none"
                  >
                    <img
                      src={item.urlRelativa}
                      alt={item.nombreOriginal || data.nombre}
                      className="h-36 w-full object-cover transition hover:scale-105"
                    />
                  </button>
                ) : (
                  <div
                    key={item.id}
                    className="relative overflow-hidden rounded-xl border border-slate-200 bg-black"
                  >
                    <video
                      src={item.urlRelativa}
                      controls
                      className="h-36 w-full object-cover"
                    />
                    <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                      <Film className="h-3 w-3" /> Video
                    </span>
                  </div>
                ),
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-400">
              Aún no se han cargado imágenes o videos para este cuerpo de agua.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Ubicación Geográfica</h2>
          <div className="h-64 overflow-hidden rounded-xl border border-slate-200">
            <MapContainer
              center={[data.latitud, data.longitud]}
              zoom={13}
              className="h-full w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[data.latitud, data.longitud]} />
            </MapContainer>
          </div>
        </section>
      </div>

      {/* Gráfico de Evolución */}
      {chartData.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Evolución de Parámetros Técnicos</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="fecha" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Turbidez" stroke="#0891b2" strokeWidth={2} />
                <Line type="monotone" dataKey="Caudal" stroke="#2563eb" strokeWidth={2} />
                <Line type="monotone" dataKey="pH" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="Oxígeno" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Historial Técnico */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            Historial de Registros Técnicos ({data.historialTecnico.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Técnico</th>
                <th className="px-4 py-3">Turbidez</th>
                <th className="px-4 py-3">Caudal</th>
                <th className="px-4 py-3">pH</th>
                <th className="px-4 py-3">OD</th>
                <th className="px-4 py-3">Temp.</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.historialTecnico.map((h) => {
                const st = estadoStyle(h.estadoCalidad);
                return (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(h.fechaMuestreo).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        {h.tecnico}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-mono font-semibold">{h.turbidezNtu} NTU</p>
                      <p className="text-[11px] text-slate-400">{h.clasificacionTurbidez}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{h.caudalM3s} m³/s</td>
                    <td className="px-4 py-3 font-mono text-xs">{h.ph}</td>
                    <td className="px-4 py-3 font-mono text-xs">{h.oxigenoDisueltoMgL} mg/L</td>
                    <td className="px-4 py-3 font-mono text-xs">{h.temperaturaC} °C</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>
                        {st.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {data.historialTecnico.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                    Todavía no existen muestreos publicados para este cuerpo de agua.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lightbox simple para imagen */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Vista ampliada"
            className="max-h-[90vh] max-w-[90vw] rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
