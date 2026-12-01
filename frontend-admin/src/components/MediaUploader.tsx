import React, { useState } from 'react';
import { Film, Trash2, UploadCloud } from 'lucide-react';
import { resolveMediaUrl, uploadMediaFiles } from '../services/api';
import { MediaItem } from '../types';

interface MediaUploaderProps {
  items: MediaItem[];
  onChange: (items: MediaItem[]) => void;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({ items, onChange }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const uploaded = await uploadMediaFiles(Array.from(fileList));
      onChange([...items, ...uploaded]);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error al subir archivos al microservicio de archivos.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-cyan-500 hover:bg-cyan-50/40">
        <UploadCloud className="mb-1.5 h-7 w-7 text-cyan-600" />
        <span className="text-sm font-medium text-slate-700">
          {uploading ? 'Subiendo al microservicio de archivos...' : 'Seleccionar imágenes o videos'}
        </span>
        <span className="mt-0.5 text-xs text-slate-500">
          JPG, PNG, WEBP, MP4, WEBM (máx. 50 MB por archivo)
        </span>
        <input
          type="file"
          multiple
          accept="image/*,video/mp4,video/webm,video/quicktime"
          className="hidden"
          onChange={handleFiles}
          disabled={uploading}
        />
      </label>

      {error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={`${item.archivoIdServicio}-${idx}`}
              className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-900"
            >
              {item.tipoMedia === 'IMAGEN' ? (
                <img
                  src={resolveMediaUrl(item.urlRelativa)}
                  alt={item.nombreOriginal || 'Imagen'}
                  className="h-24 w-full object-cover"
                />
              ) : (
                <div className="flex h-24 w-full flex-col items-center justify-center bg-slate-800 text-slate-200">
                  <Film className="h-6 w-6 text-cyan-400" />
                  <span className="mt-1 max-w-[90%] truncate text-[11px]">
                    {item.nombreOriginal || 'Video'}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="absolute right-1.5 top-1.5 rounded-full bg-rose-600 p-1 text-white shadow hover:bg-rose-700"
                title="Quitar archivo"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
