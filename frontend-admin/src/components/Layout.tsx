import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Compass,
  Droplets,
  ExternalLink,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Layout: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Resumen', icon: LayoutDashboard, show: true },
    { to: '/salidas', label: 'Salidas de Campo', icon: Compass, show: true },
    { to: '/muestreos', label: 'Análisis de Muestreos', icon: FlaskConical, show: true },
    { to: '/cuerpos-agua', label: 'Cuerpos de Agua', icon: Droplets, show: isAdmin },
    { to: '/localidades', label: 'Localidades', icon: MapPin, show: isAdmin },
    { to: '/reportes', label: 'Reportes por Comunidad', icon: BarChart3, show: isAdmin },
    { to: '/usuarios', label: 'Usuarios', icon: Users, show: isAdmin },
  ].filter((i) => i.show);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-slate-950">
              <Droplets className="h-5 w-5" />
            </div>
            <span className="text-sm tracking-tight">Control Agua</span>
          </Link>
          <button
            type="button"
            className="text-slate-400 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4 space-y-3">
          <a
            href="/"
            className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-cyan-300 hover:bg-slate-700"
          >
            <span>Ver Portal Público</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{user?.nombreCompleto}</p>
              <p className="text-[11px] text-cyan-400">
                {user?.rol === 'ADMINISTRATIVO' ? 'Administrativo' : 'Técnico de Campo'}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-sm font-medium text-slate-600">
            Plataforma de Supervisión y Trazabilidad de Calidad de Agua
          </div>
          <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 sm:inline-flex">
            {user?.email}
          </span>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
