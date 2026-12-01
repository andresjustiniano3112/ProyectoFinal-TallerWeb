import axios from 'axios';
import { MediaItem } from '../types';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const FILES_BASE_URL = import.meta.env.VITE_FILES_URL || '/files';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agua_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.endsWith('/login')) {
      localStorage.removeItem('agua_token');
      localStorage.removeItem('agua_user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  },
);

export async function uploadMediaFiles(files: File[]): Promise<MediaItem[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));

  const token = localStorage.getItem('agua_token');
  const response = await axios.post(`${FILES_BASE_URL}/upload-multiple`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  return (response.data as Array<{
    archivoId: string;
    urlRelativa: string;
    tipo: 'IMAGEN' | 'VIDEO';
    nombreOriginal: string;
  }>).map((item) => ({
    archivoIdServicio: item.archivoId,
    urlRelativa: item.urlRelativa,
    tipoMedia: item.tipo,
    nombreOriginal: item.nombreOriginal,
  }));
}

export function resolveMediaUrl(urlRelativa: string): string {
  if (urlRelativa.startsWith('http://') || urlRelativa.startsWith('https://')) {
    return urlRelativa;
  }
  return urlRelativa;
}
