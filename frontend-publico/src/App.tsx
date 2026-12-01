import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Droplets, Lock } from 'lucide-react';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';

export function App() {
  const [instanceId, setInstanceId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/instance.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { instance?: string } | null) => {
        if (d?.instance) setInstanceId(d.instance);
      })
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-slate-50">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link to="/" className="flex items-center gap-2.5 font-extrabold text-slate-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-600 text-white shadow-xs">
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm leading-tight">Observatorio del Agua</p>
                <p className="text-[11px] font-medium text-slate-500">
                  Portal Público de Concientización
                </p>
              </div>
            </Link>

            <a
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Lock className="h-3.5 w-3.5 text-cyan-600" /> Acceso Personal
            </a>
          </div>
        </header>

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/cuerpo/:id" element={<DetailPage />} />
          </Routes>
        </main>

        <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
            <p>Plataforma de Control de Calidad de Agua · Datos abiertos para la comunidad</p>
            {instanceId && (
              <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-800 border border-cyan-200">
                Instancia: {instanceId}
              </span>
            )}
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
