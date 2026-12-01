import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Edit2, FlaskConical, Lock, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { CuerpoAgua, Departamento, SalidaCampo, Usuario } from '../types';

export const SalidasCampoPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [salidas, setSalidas] = useState<SalidaCampo[]>([]);
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [cuerpos, setCuerpos] = useState<CuerpoAgua[]>([]);
  const [tecnicos, setTecnicos] = useState<Usuario[]>([]);

  const [filtros, setFiltros] = useState({
    departamentoId: '',
    cuerpoAguaId: '',
    tecnicoId: '',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SalidaCampo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fechaInicio: '',
    fechaFin: '',
    descripcion: '',
    tecnicosIds: [] as string[],
    cuerposAguaIds: [] as string[],
  });

  const loadSalidas = async () => {
    const params: Record<string, string> = {};
    if (filtros.departamentoId) params.departamentoId = filtros.departamentoId;
    if (filtros.cuerpoAguaId) params.cuerpoAguaId = filtros.cuerpoAguaId;
    if (isAdmin && filtros.tecnicoId) params.tecnicoId = filtros.tecnicoId;

    const { data } = await api.get<SalidaCampo[]>('/salidas-campo', { params });
    setSalidas(data);
  };

  useEffect(() => {
    Promise.all([
      api.get<Departamento[]>('/localidades/departamentos'),
      api.get<CuerpoAgua[]>('/cuerpos-agua'),
      isAdmin ? api.get<Usuario[]>('/usuarios', { params: { rol: 'TECNICO', activo: 'true' } }) : Promise.resolve({ data: [] }),
    ]).then(([d, c, t]) => {
      setDepartamentos(d.data);
      setCuerpos(c.data);
      setTecnicos(t.data);
    });
  }, [isAdmin]);

  useEffect(() => {
    loadSalidas();
  }, [filtros]);

  const openCreate = () => {
    setEditing(null);
    const today = new Date().toISOString().slice(0, 10);
    setForm({
      fechaInicio: today,
      fechaFin: today,
      descripcion: '',
      tecnicosIds: [],
      cuerposAguaIds: [],
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (s: SalidaCampo) => {
    setEditing(s);
    setForm({
      fechaInicio: s.fechaInicio.slice(0, 10),
      fechaFin: s.fechaFin.slice(0, 10),
      descripcion: s.descripcion,
      tecnicosIds: s.tecnicos.map((t) => t.tecnicoId),
      cuerposAguaIds: s.cuerposAgua.map((c) => c.cuerpoAguaId),
    });
    setError(null);
    setModalOpen(true);
  };

  const toggleSelection = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        fechaInicio: new Date(`${form.fechaInicio}T08:00:00Z`).toISOString(),
        fechaFin: new Date(`${form.fechaFin}T18:00:00Z`).toISOString(),
        descripcion: form.descripcion,
        tecnicosIds: form.tecnicosIds,
        cuerposAguaIds: form.cuerposAguaIds,
      };
      if (editing) {
        await api.patch(`/salidas-campo/${editing.id}`, payload);
      } else {
        await api.post('/salidas-campo', payload);
      }
      setModalOpen(false);
      await loadSalidas();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
          ?.message || 'Error al guardar salida de campo.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  const handleDelete = async (s: SalidaCampo) => {
    if (!window.confirm('¿Eliminar esta salida de campo?')) return;
    try {
      await api.delete(`/salidas-campo/${s.id}`);
      await loadSalidas();
    } catch (err: unknown) {
      alert(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'No se pudo eliminar.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Salidas de Campo</h1>
          <p className="text-sm text-slate-500">
            {isAdmin
              ? 'Programación y seguimiento de salidas (editables/eliminables mientras no tengan muestreos).'
              : 'Salidas de campo asignadas a tu cuenta de técnico.'}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            <Plus className="h-4 w-4" /> Programar Salida
          </button>
        )}
      </div>

      {/* Filtros (Admin: Departamento, Cuerpo de Agua y Técnico) */}
      {isAdmin && (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
          <select
            value={filtros.departamentoId}
            onChange={(e) => setFiltros({ ...filtros, departamentoId: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Filtrar por Departamento</option>
            {departamentos.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nombre}
              </option>
            ))}
          </select>

          <select
            value={filtros.cuerpoAguaId}
            onChange={(e) => setFiltros({ ...filtros, cuerpoAguaId: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Filtrar por Cuerpo de Agua</option>
            {cuerpos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>

          <select
            value={filtros.tecnicoId}
            onChange={(e) => setFiltros({ ...filtros, tecnicoId: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Filtrar por Técnico</option>
            {tecnicos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombreCompleto}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-4">
        {salidas.map((s) => (
          <div
            key={s.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-700">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    {new Date(s.fechaInicio).toLocaleDateString()} —{' '}
                    {new Date(s.fechaFin).toLocaleDateString()}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                    {s._count.muestreos} muestreo(s)
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-slate-900">{s.descripcion}</h3>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/muestreos?salidaId=${s.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-800 border border-cyan-200 hover:bg-cyan-100"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Registrar / Ver Muestreos
                </Link>

                {isAdmin &&
                  (s.editable ? (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        title="Editar salida"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        className="rounded-md border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Eliminar salida"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-500"
                      title="Bloqueada porque ya tiene muestreos registrados"
                    >
                      <Lock className="h-3 w-3" /> Con muestreos
                    </span>
                  ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2">
              <div>
                <span className="font-semibold text-slate-500 uppercase">Técnicos asignados:</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {s.tecnicos.map((t) => (
                    <span
                      key={t.tecnicoId}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700 font-medium"
                    >
                      {t.tecnico.nombreCompleto}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-500 uppercase">Cuerpos de agua:</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {s.cuerposAgua.map((c) => (
                    <span
                      key={c.cuerpoAguaId}
                      className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-cyan-800 font-medium border border-cyan-100"
                    >
                      {c.cuerpoAgua.nombre}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}

        {salidas.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-400">
            No se encontraron salidas de campo con los filtros seleccionados.
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              {editing ? 'Editar Salida de Campo' : 'Programar Salida de Campo'}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Fecha inicio</label>
                  <input
                    type="date"
                    required
                    value={form.fechaInicio}
                    onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Fecha final</label>
                  <input
                    type="date"
                    required
                    value={form.fechaFin}
                    onChange={(e) => setForm({ ...form, fechaFin: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Descripción</label>
                <textarea
                  rows={2}
                  required
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Técnicos encargados ({form.tecnicosIds.length} seleccionados)
                </label>
                <div className="max-h-32 overflow-y-auto rounded-lg border border-slate-200 p-2 space-y-1">
                  {tecnicos.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.tecnicosIds.includes(t.id)}
                        onChange={() =>
                          setForm({ ...form, tecnicosIds: toggleSelection(form.tecnicosIds, t.id) })
                        }
                      />
                      <span>{t.nombreCompleto}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Cuerpos de agua a evaluar ({form.cuerposAguaIds.length} seleccionados)
                </label>
                <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-200 p-2 space-y-1">
                  {cuerpos.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.cuerposAguaIds.includes(c.id)}
                        onChange={() =>
                          setForm({
                            ...form,
                            cuerposAguaIds: toggleSelection(form.cuerposAguaIds, c.id),
                          })
                        }
                      />
                      <span>
                        {c.nombre}{' '}
                        <span className="text-xs text-slate-400">
                          ({c.comunidad.nombre} - {c.comunidad.municipio?.departamento?.nombre})
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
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
                  Guardar Salida
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
