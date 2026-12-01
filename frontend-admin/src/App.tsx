import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CuerposAguaPage } from './pages/CuerposAguaPage';
import { DashboardPage } from './pages/DashboardPage';
import { LocalidadesPage } from './pages/LocalidadesPage';
import { LoginPage } from './pages/LoginPage';
import { MuestreosPage } from './pages/MuestreosPage';
import { ReportesPage } from './pages/ReportesPage';
import { SalidasCampoPage } from './pages/SalidasCampoPage';
import { UsuariosPage } from './pages/UsuariosPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
  children,
  adminOnly = false,
}) => {
  const { token, isAdmin } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/admin">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="salidas" element={<SalidasCampoPage />} />
            <Route path="muestreos" element={<MuestreosPage />} />
            <Route
              path="cuerpos-agua"
              element={
                <ProtectedRoute adminOnly>
                  <CuerposAguaPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="localidades"
              element={
                <ProtectedRoute adminOnly>
                  <LocalidadesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="reportes"
              element={
                <ProtectedRoute adminOnly>
                  <ReportesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="usuarios"
              element={
                <ProtectedRoute adminOnly>
                  <UsuariosPage />
                </ProtectedRoute>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
