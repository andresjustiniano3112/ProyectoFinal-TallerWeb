export type TipoMedia = 'IMAGEN' | 'VIDEO';

const MIME_TO_TYPE_AND_EXT: Record<string, { tipo: TipoMedia; ext: string }> = {
  'image/jpeg': { tipo: 'IMAGEN', ext: 'jpg' },
  'image/png': { tipo: 'IMAGEN', ext: 'png' },
  'image/webp': { tipo: 'IMAGEN', ext: 'webp' },
  'image/gif': { tipo: 'IMAGEN', ext: 'gif' },
  'video/mp4': { tipo: 'VIDEO', ext: 'mp4' },
  'video/webm': { tipo: 'VIDEO', ext: 'webm' },
  'video/quicktime': { tipo: 'VIDEO', ext: 'mov' },
};

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9-]+\.[a-zA-Z0-9]{2,5}$/;

export function classifyMediaMime(mimeType: string): TipoMedia | null {
  const entry = MIME_TO_TYPE_AND_EXT[mimeType.toLowerCase()];
  return entry ? entry.tipo : null;
}

export function getExtensionForMime(mimeType: string): string | null {
  const entry = MIME_TO_TYPE_AND_EXT[mimeType.toLowerCase()];
  return entry ? entry.ext : null;
}

export function getMimeForFileName(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  return EXT_TO_MIME[ext] ?? 'application/octet-stream';
}

export function validateFileSize(sizeBytes: number, maxMb: number): boolean {
  if (sizeBytes <= 0 || maxMb <= 0) return false;
  return sizeBytes <= maxMb * 1024 * 1024;
}

export function isSafeFileName(fileName: string): boolean {
  if (!fileName || fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) {
    return false;
  }
  return SAFE_FILENAME_REGEX.test(fileName);
}
