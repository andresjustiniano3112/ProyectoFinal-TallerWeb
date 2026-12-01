import React, { useEffect, useState } from 'react';
import { Edit2, Plus } from 'lucide-react';
import { api } from '../services/api';
import { Comunidad, Departamento, Municipio } from '../types';

export const LocalidadesPage: React.FC = () => {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [comunidades, setComunidades] = useState<Comunidad[]>([]);

  const [depNombre, setDepNombre] = useState('');
  const [munForm, setMunForm] = useState({ nombre: '', departamentoId: '' });
  const [comForm, setComForm] = useState({ nombre: '', municipioId: '' });
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    const [d, m, c] = await Promise.all([
      api.get<Departamento[]>('/localidades/departamentos'),
      api.get<Municipio[]>('/localidades/municipios'),
      api.get<Comunidad[]>('/localidades/comunidades'),
    ]);
    setDepartamentos(d.data);
    setMunicipios(m.data);
    setComunidades(c.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addDepartamento = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/localidades/departamentos', { nombre: depNombre });
      setDepNombre('');
      await loadAll();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error');
    }
  };

  const editDepartamento = async (d: Departamento) => {
    const nuevo = window.prompt('Editar nombre del departamento:', d.nombre);
    if (!nuevo || nuevo.trim() === d.nombre) return;
    await api.patch(`/localidades/departamentos/${d.id}`, { nombre: nuevo });
    await loadAll();
  };

  const addMunicipio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/localidades/municipios', {
        nombre: munForm.nombre,
        departamentoId: Number(munForm.departamentoId),
      });
      setMunForm({ nombre: '', departamentoId: munForm.departamentoId });
      await loadAll();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error');
    }
  };

  const editMunicipio = async (m: Municipio) => {
    const nuevo = window.prompt('Editar nombre del municipio:', m.nombre);
    if (!nuevo || nuevo.trim() === m.nombre) return;
    await api.patch(`/localidades/municipios/${m.id}`, { nombre: nuevo });
    await loadAll();
  };

  const addComunidad = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/localidades/comunidades', {
        nombre: comForm.nombre,
        municipioId: Number(comForm.municipioId),
      });
      setComForm({ nombre: '', municipioId: comForm.municipioId });
      await loadAll();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error');
    }
  };

  const editComunidad = async (c: Comunidad) => {
    const nuevo = window.prompt('Editar nombre de la comunidad:', c.nombre);
    if (!nuevo || nuevo.trim() === c.nombre) return;
    await api.patch(`/localidades/comunidades/${c.id}`, { nombre: nuevo });
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Gestión de Localidades</h1>
        <p className="text-sm text-slate-500">
          Registro y edición de Departamentos, Municipios y Comunidades de muestreo.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Departamentos */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">1. Departamentos ({departamentos.length})</h2>
          <form onSubmit={addDepartamento} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Nuevo departamento..."
              value={depNombre}
              onChange={(e) => setDepNombre(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center rounded-lg bg-cyan-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-cyan-700"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <ul className="divide-y divide-slate-100 text-sm max-h-80 overflow-y-auto">
            {departamentos.map((d) => (
              <li key={d.id} className="flex items-center justify-between py-2">
                <div>
                  <span className="font-medium text-slate-800">{d.nombre}</span>
                  <span className="ml-2 text-xs text-slate-400">
                    ({d._count?.municipios ?? 0} mun.)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => editDepartamento(d)}
                  className="text-slate-400 hover:text-cyan-600"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Municipios */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">2. Municipios ({municipios.length})</h2>
          <form onSubmit={addMunicipio} className="space-y-2">
            <select
              required
              value={munForm.departamentoId}
              onChange={(e) => setMunForm({ ...munForm, departamentoId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="">Seleccionar departamento...</option>
              {departamentos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nombre}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Nuevo municipio..."
                value={munForm.nombre}
                onChange={(e) => setMunForm({ ...munForm, nombre: e.target.value })}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center rounded-lg bg-cyan-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-cyan-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>
          <ul className="divide-y divide-slate-100 text-sm max-h-80 overflow-y-auto">
            {municipios.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2">
                <div>
                  <span className="font-medium text-slate-800">{m.nombre}</span>
                  <p className="text-xs text-slate-400">{m.departamento?.nombre}</p>
                </div>
                <button
                  type="button"
                  onClick={() => editMunicipio(m)}
                  className="text-slate-400 hover:text-cyan-600"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Comunidades */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">3. Comunidades ({comunidades.length})</h2>
          <form onSubmit={addComunidad} className="space-y-2">
            <select
              required
              value={comForm.municipioId}
              onChange={(e) => setComForm({ ...comForm, municipioId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="">Seleccionar municipio...</option>
              {municipios.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} ({m.departamento?.nombre})
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Nueva comunidad..."
                value={comForm.nombre}
                onChange={(e) => setComForm({ ...comForm, nombre: e.target.value })}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center rounded-lg bg-cyan-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-cyan-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>
          <ul className="divide-y divide-slate-100 text-sm max-h-80 overflow-y-auto">
            {comunidades.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2">
                <div>
                  <span className="font-medium text-slate-800">{c.nombre}</span>
                  <p className="text-xs text-slate-400">
                    {c.municipio?.nombre} · {c.municipio?.departamento?.nombre}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => editComunidad(c)}
                  className="text-slate-400 hover:text-cyan-600"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
