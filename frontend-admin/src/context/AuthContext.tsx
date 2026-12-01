import React, { createContext, useContext, useState } from 'react';
import { api } from '../services/api';
import { RolUsuario } from '../types';

export interface AuthSessionUser {
  id: string;
  nombreCompleto: string;
  email: string;
  rol: RolUsuario;
}

interface AuthContextValue {
  user: AuthSessionUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('agua_token'));
  const [user, setUser] = useState<AuthSessionUser | null>(() => {
    const raw = localStorage.getItem('agua_user');
    return raw ? (JSON.parse(raw) as AuthSessionUser) : null;
  });

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('agua_token', data.accessToken);
    localStorage.setItem('agua_user', JSON.stringify(data.usuario));
    setToken(data.accessToken);
    setUser(data.usuario);
  };

  const logout = () => {
    localStorage.removeItem('agua_token');
    localStorage.removeItem('agua_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAdmin: user?.rol === 'ADMINISTRATIVO',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
