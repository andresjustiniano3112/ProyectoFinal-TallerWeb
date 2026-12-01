import React, { useEffect, useState } from 'react';
import { Edit2, Film, Image as ImageIcon, MapPin, Plus, Trash2 } from 'lucide-react';
import { TipoAguaBadge } from '../components/Badges';
import { MapPicker } from '../components/MapPicker';
import { MediaUploader } from '../components/MediaUploader';
import { api, resolveMediaUrl } from '../services/api';
import { Comunidad, CuerpoAgua, MediaItem, TipoCuerpoAgua } from '../types';

export const CuerposAguaPage: React.FC = () => {
  const [cuerpos, setCuerpos] = useState<CuerpoAgua[]>([]);
  const [comunidades, setComunidades] = useState<Comunidad[]>([]);
  const [filtroTipo, setFiltroTipo] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CuerpoAgua | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    nombre: '',
    tipo: 'RIO' as TipoCuerpoAgua,
    descripcion: '',
    latitud: -17.3895,
    longitud: -66.1568,
    comunidadId: '',
    media: [] as MediaItem[],
  });

  const load = async () => {
    const [c, com] = await Promise.all([
      api.get<CuerpoAgua[]>('/cuerpos-agua', {
        params: filtroTipo ? { tipo: filtroTipo } : undefined,
      }),
      api.get<Comunidad[]>('/localidades/comunidades'),
    ]);
    setCuerpos(c.data);
    setComunidades(com.data);
  };

  useEffect(() => {
    load();
  }, [filtroTipo]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      nombre: '',
      tipo: 'RIO',
      descripcion: '',
      latitud: -17.3895,
      longitud: -66.1568,
      comunidadId: comunidades[0]?.id ? String(comunidades[0].id) : '',
      media: [],
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: CuerpoAgua) => {
    setEditing(item);
    setForm({
      nombre: item.nombre,
      tipo: item.tipo,
      descripcion: item.descripcion || '',
      latitud: item.latitud,
      longitud: item.longitud,
      comunidadId: String(item.comunidadId),
      media: item.media || [],
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        nombre: form.nombre,
        tipo: form.tipo,
        descripcion: form.descripcion,
        latitud: Number(form.latitud),
        longitud: Number(form.longitud),
        comunidadId: Number(form.comunidadId),
        media: form.media.map((m) => ({
          archivoIdServicio: m.archivoIdServicio,
          urlRelativa: m.urlRelativa,
          tipoMedia: m.tipoMedia,
          nombreOriginal: m.nombreOriginal || undefined,
        })),
      };
      if (editing) {
        await api.patch(`/cuerpos-agua/${editing.id}`, payload);
      } else {
        await api.post('/cuerpos-agua', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
          ?.message || 'Error al guardar cuerpo de agua.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  const handleDelete = async (item: CuerpoAgua) => {
    if (!window.confirm(`¿Eliminar o dar de baja "${item.nombre}"?`)) return;
    await api.delete(`/cuerpos-agua/${item.id}`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cuerpos de Agua</h1>
          <p className="text-sm text-slate-500">
            Ríos, arroyos, lagos y humedales con georreferenciación y galería multimedia.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Todos los tipos</option>
            <option value="RIO">Ríos</option>
            <option value="ARROYO">Arroyos</option>
            <option value="LAGO">Lagos</option>
            <option value="HUMEDAL">Humedales</option>
          </select>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            <Plus className="h-4 w-4" /> Nuevo Cuerpo de Agua
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cuerpos.map((c) => {
          const cover = c.media?.find((m) => m.tipoMedia === 'IMAGEN');
          return (
            <div
              key={c.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="relative h-40 bg-gradient-to-br from-cyan-700 to-slate-800">
                {cover ? (
                  <img
                    src={resolveMediaUrl(cover.urlRelativa)}
                    alt={c.nombre}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-cyan-100/70 text-xs">
                    Sin imagen de portada
                  </div>
                )}
                <div className="absolute left-3 top-3">
                  <TipoAguaBadge tipo={c.tipo} />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-base font-bold text-slate-900">{c.nombre}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-cyan-600" />
                  {c.comunidad.nombre} · {c.comunidad.municipio?.nombre} (
                  {c.comunidad.municipio?.departamento?.nombre})
                </p>
                {c.descripcion && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">{c.descripcion}</p>
                )}
                <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-500 font-mono">
                  <span>Lat: {c.latitud.toFixed(4)}</span>
                  <span>Lng: {c.longitud.toFixed(4)}</span>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 mt-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <ImageIcon className="h-3.5 w-3.5" />
                      {c.media.filter((m) => m.tipoMedia === 'IMAGEN').length}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Film className="h-3.5 w-3.5" />
                      {c.media.filter((m) => m.tipoMedia === 'VIDEO').length}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="rounded-md border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              {editing ? 'Editar Cuerpo de Agua' : 'Registrar Cuerpo de Agua'}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Nombre</label>
                  <input
                    type="text"
                    required
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Categoría</label>
                  <select
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value as TipoCuerpoAgua })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="RIO">Río</option>
                    <option value="ARROYO">Arroyo</option>
                    <option value="LAGO">Lago</option>
                    <option value="HUMEDAL">Humedal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Comunidad</label>
                <select
                  required
                  value={form.comunidadId}
                  onChange={(e) => setForm({ ...form, comunidadId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Seleccionar comunidad...</option>
                  {comunidades.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} — {c.municipio?.nombre} ({c.municipio?.departamento?.nombre})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Descripción</label>
                <textarea
                  rows={2}
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Ubicación Geográfica (haz clic en el mapa o ingresa coordenadas)
                </label>
                <MapPicker
                  lat={form.latitud}
                  lng={form.longitud}
                  onChange={(lat, lng) => setForm({ ...form, latitud: lat, longitud: lng })}
                />
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.latitud}
                    onChange={(e) => setForm({ ...form, latitud: Number(e.target.value) })}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
                    placeholder="Latitud"
                  />
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.longitud}
                    onChange={(e) => setForm({ ...form, longitud: Number(e.target.value) })}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
                    placeholder="Longitud"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Galería de Imágenes y Videos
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
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
