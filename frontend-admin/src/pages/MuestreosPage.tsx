import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, Plus } from 'lucide-react';
import { CalidadBadge, PublicacionBadge } from '../components/Badges';
import { MediaUploader } from '../components/MediaUploader';
import { useAuth } from '../context/AuthContext';
import { api, resolveMediaUrl } from '../services/api';
import { EstadoPublicacion, MediaItem, Muestreo, SalidaCampo } from '../types';

export const MuestreosPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const initialSalidaId = searchParams.get('salidaId') || '';

  const [muestreos, setMuestreos] = useState<Muestreo[]>([]);
  const [salidas, setSalidas] = useState<SalidaCampo[]>([]);
  const [filtroEstado, setFiltroEstado] = useState('');

  // Modal registrar muestreo
  const [createOpen, setCreateOpen] = useState(Boolean(initialSalidaId));
  const [form, setForm] = useState({
    salidaCampoId: initialSalidaId,
    cuerpoAguaId: '',
    turbidezNtu: '2.5',
    anchoMetros: '5',
    profundidadMediaMetros: '1.5',
    velocidadAguaMs: '0.8',
    ph: '7.2',
    oxigenoDisueltoMgL: '7.8',
    temperaturaC: '18.5',
    observacionesTecnico: '',
    media: [] as MediaItem[],
  });
  const [error, setError] = useState<string | null>(null);

  // Modal revisar y publicar (Admin)
  const [reviewItem, setReviewItem] = useState<Muestreo | null>(null);
  const [reviewForm, setReviewForm] = useState({
    estadoPublicacion: 'PUBLICADO' as EstadoPublicacion,
    comentarioRevision: '',
    articuloTitulo: '',
    articuloContenido: '',
  });

  const load = async () => {
    const [m, s] = await Promise.all([
      api.get<Muestreo[]>('/muestreos', {
        params: {
          ...(initialSalidaId ? { salidaCampoId: initialSalidaId } : {}),
          ...(filtroEstado ? { estadoPublicacion: filtroEstado } : {}),
        },
      }),
      api.get<SalidaCampo[]>('/salidas-campo'),
    ]);
    setMuestreos(m.data);
    setSalidas(s.data);
  };

  useEffect(() => {
    load();
  }, [filtroEstado, initialSalidaId]);

  const selectedSalida = useMemo(
    () => salidas.find((s) => s.id === form.salidaCampoId),
    [salidas, form.salidaCampoId],
  );

  // Cálculo en vivo de caudal Q = A × V
  const areaPreview =
    Number(form.anchoMetros) > 0 && Number(form.profundidadMediaMetros) > 0
      ? Number(form.anchoMetros) * Number(form.profundidadMediaMetros)
      : 0;
  const caudalPreview =
    areaPreview > 0 && Number(form.velocidadAguaMs) > 0
      ? areaPreview * Number(form.velocidadAguaMs)
      : 0;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/muestreos', {
        salidaCampoId: form.salidaCampoId,
        cuerpoAguaId: form.cuerpoAguaId,
        turbidezNtu: Number(form.turbidezNtu),
        anchoMetros: Number(form.anchoMetros),
        profundidadMediaMetros: Number(form.profundidadMediaMetros),
        velocidadAguaMs: Number(form.velocidadAguaMs),
        ph: Number(form.ph),
        oxigenoDisueltoMgL: Number(form.oxigenoDisueltoMgL),
        temperaturaC: Number(form.temperaturaC),
        observacionesTecnico: form.observacionesTecnico || undefined,
        media: form.media.map((m) => ({
          archivoIdServicio: m.archivoIdServicio,
          urlRelativa: m.urlRelativa,
          tipoMedia: m.tipoMedia,
          nombreOriginal: m.nombreOriginal || undefined,
        })),
      });
      setCreateOpen(false);
      setForm({ ...form, observacionesTecnico: '', media: [] });
      await load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
          ?.message || 'Error al registrar muestreo.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  const openReview = (m: Muestreo) => {
    setReviewItem(m);
    setReviewForm({
      estadoPublicacion: m.estadoPublicacion === 'PENDIENTE' ? 'PUBLICADO' : m.estadoPublicacion,
      comentarioRevision: m.comentarioRevision || '',
      articuloTitulo: m.articulo?.titulo || '',
      articuloContenido: m.articulo?.contenido || '',
    });
    setError(null);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItem) return;
    setError(null);
    try {
      await api.patch(`/muestreos/${reviewItem.id}/revisar`, reviewForm);
      setReviewItem(null);
      await load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
          ?.message || 'Error al revisar muestreo.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Análisis de Muestreos</h1>
          <p className="text-sm text-slate-500">
            Registro técnico de turbidez, caudal (Q=A×V), pH, oxígeno disuelto, temperatura y publicación.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Todos los estados</option>
            <option value="PENDIENTE">Pendiente revisión</option>
            <option value="PUBLICADO">Publicado</option>
            <option value="OBSERVADO">Observado</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            <Plus className="h-4 w-4" /> Registrar Muestreo
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {muestreos.map((m) => (
          <div
            key={m.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{m.cuerpoAgua.nombre}</h3>
                  <CalidadBadge estado={m.estadoCalidad} />
                  <PublicacionBadge estado={m.estadoPublicacion} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Fecha: {new Date(m.fechaMuestreo).toLocaleString()} · Técnico:{' '}
                  <span className="font-medium text-slate-700">{m.tecnico.nombreCompleto}</span> ·{' '}
                  {m.cuerpoAgua.comunidad.nombre} ({m.cuerpoAgua.comunidad.municipio?.departamento?.nombre})
                </p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => openReview(m)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                  Revisar / Publicar y Artículo
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs sm:grid-cols-5 border border-slate-100">
              <div>
                <span className="text-slate-500">Turbidez</span>
                <p className="font-bold text-slate-900">{m.turbidezNtu} NTU</p>
                <p className="text-[11px] text-slate-500">{m.clasificacionTurbidez}</p>
              </div>
              <div>
                <span className="text-slate-500">Caudal (Q = A×V)</span>
                <p className="font-bold text-slate-900">{m.caudalM3s} m³/s</p>
                <p className="text-[11px] text-slate-500">
                  A={m.areaSeccionM2}m² · V={m.velocidadAguaMs}m/s
                </p>
              </div>
              <div>
                <span className="text-slate-500">pH</span>
                <p className="font-bold text-slate-900">{m.ph}</p>
              </div>
              <div>
                <span className="text-slate-500">Oxígeno Disuelto</span>
                <p className="font-bold text-slate-900">{m.oxigenoDisueltoMgL} mg/L</p>
              </div>
              <div>
                <span className="text-slate-500">Temperatura</span>
                <p className="font-bold text-slate-900">{m.temperaturaC} °C</p>
              </div>
            </div>

            {m.articulo && (
              <div className="rounded-lg border border-cyan-100 bg-cyan-50/50 p-3 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-cyan-900">
                  <FileText className="h-3.5 w-3.5" /> Artículo publicado: {m.articulo.titulo}
                </p>
                <p className="mt-1 text-slate-700">{m.articulo.contenido}</p>
              </div>
            )}

            {m.media.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {m.media.map((med, i) =>
                  med.tipoMedia === 'IMAGEN' ? (
                    <img
                      key={i}
                      src={resolveMediaUrl(med.urlRelativa)}
                      alt={med.nombreOriginal || 'Evidencia'}
                      className="h-16 w-24 rounded-md object-cover border border-slate-200"
                    />
                  ) : (
                    <video
                      key={i}
                      src={resolveMediaUrl(med.urlRelativa)}
                      controls
                      className="h-16 w-28 rounded-md bg-black"
                    />
                  ),
                )}
              </div>
            )}
          </div>
        ))}

        {muestreos.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-400">
            No hay análisis de muestreos registrados todavía.
          </div>
        )}
      </div>

      {/* Modal Registrar Muestreo */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Registrar Análisis de Muestreo</h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Salida de Campo</label>
                  <select
                    required
                    value={form.salidaCampoId}
                    onChange={(e) =>
                      setForm({ ...form, salidaCampoId: e.target.value, cuerpoAguaId: '' })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Seleccionar salida...</option>
                    {salidas.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.descripcion.slice(0, 48)} ({new Date(s.fechaInicio).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600">Cuerpo de Agua</label>
                  <select
                    required
                    value={form.cuerpoAguaId}
                    onChange={(e) => setForm({ ...form, cuerpoAguaId: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    disabled={!selectedSalida}
                  >
                    <option value="">Seleccionar cuerpo de agua...</option>
                    {selectedSalida?.cuerposAgua.map((c) => (
                      <option key={c.cuerpoAguaId} value={c.cuerpoAguaId}>
                        {c.cuerpoAgua.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Caudal */}
              <div className="rounded-lg border border-cyan-100 bg-cyan-50/40 p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-cyan-900">
                    Análisis de Caudal (Q = A × V)
                  </span>
                  <span className="rounded-md bg-cyan-600 px-2 py-0.5 text-xs font-bold text-white">
                    A = {areaPreview.toFixed(2)} m² · Q = {caudalPreview.toFixed(3)} m³/s
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">Ancho (m)</label>
                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      required
                      value={form.anchoMetros}
                      onChange={(e) => setForm({ ...form, anchoMetros: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Profundidad media (m)
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      required
                      value={form.profundidadMediaMetros}
                      onChange={(e) => setForm({ ...form, profundidadMediaMetros: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Velocidad agua (m/s)
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      required
                      value={form.velocidadAguaMs}
                      onChange={(e) => setForm({ ...form, velocidadAguaMs: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Turbidez + Investigación */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Turbidez (NTU)</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={form.turbidezNtu}
                    onChange={(e) => setForm({ ...form, turbidezNtu: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">pH (0 - 14)</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    max="14"
                    required
                    value={form.ph}
                    onChange={(e) => setForm({ ...form, ph: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Oxígeno (mg/L)</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    max="25"
                    required
                    value={form.oxigenoDisueltoMgL}
                    onChange={(e) => setForm({ ...form, oxigenoDisueltoMgL: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Temp. (°C)</label>
                  <input
                    type="number"
                    step="any"
                    min="-5"
                    max="60"
                    required
                    value={form.temperaturaC}
                    onChange={(e) => setForm({ ...form, temperaturaC: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Observaciones técnicas
                </label>
                <textarea
                  rows={2}
                  value={form.observacionesTecnico}
                  onChange={(e) => setForm({ ...form, observacionesTecnico: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Galería de Imágenes o Videos del muestreo
                </label>
                <MediaUploader
                  items={form.media}
                  onChange={(media) => setForm({ ...form, media })}
                />
              </div>

              {error && <p className="text-xs text-rose-600">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
                >
                  Guardar Muestreo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Revisar / Publicar y Artículo (Admin) */}
      {reviewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              Revisión y Publicación · {reviewItem.cuerpoAgua.nombre}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Turbidez: {reviewItem.turbidezNtu} NTU · Caudal: {reviewItem.caudalM3s} m³/s · pH:{' '}
              {reviewItem.ph} · OD: {reviewItem.oxigenoDisueltoMgL} mg/L · Temp:{' '}
              {reviewItem.temperaturaC} °C
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Decisión de publicación
                </label>
                <select
                  value={reviewForm.estadoPublicacion}
                  onChange={(e) =>
                    setReviewForm({
                      ...reviewForm,
                      estadoPublicacion: e.target.value as EstadoPublicacion,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="PUBLICADO">Aprobar y Publicar en Portal Público</option>
                  <option value="OBSERVADO">Marcar como Observado (no publicar)</option>
                  <option value="PENDIENTE">Mantener Pendiente</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Comentario interno de revisión (opcional)
                </label>
                <input
                  type="text"
                  value={reviewForm.comentarioRevision}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, comentarioRevision: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                <p className="text-xs font-bold uppercase text-slate-700">
                  Artículo Informativo para Concientización (Opcional)
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Título</label>
                  <input
                    type="text"
                    value={reviewForm.articuloTitulo}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, articuloTitulo: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    placeholder="Ej: Estado saludable del río tras lluvias de temporada"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Contenido</label>
                  <textarea
                    rows={4}
                    value={reviewForm.articuloContenido}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, articuloContenido: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    placeholder="Redacta recomendaciones o resumen para la comunidad..."
                  />
                </div>
              </div>

              {error && <p className="text-xs text-rose-600">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewItem(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
                >
                  Guardar Revisión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
