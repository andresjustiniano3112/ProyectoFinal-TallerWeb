import {
  classifyMediaMime,
  getExtensionForMime,
  getMimeForFileName,
  isSafeFileName,
  validateFileSize,
} from './file-policy';

describe('FilePolicy (Domain)', () => {
  describe('classifyMediaMime & getExtensionForMime', () => {
    it('clasifica imágenes permitidas correctamente', () => {
      expect(classifyMediaMime('image/jpeg')).toBe('IMAGEN');
      expect(classifyMediaMime('image/png')).toBe('IMAGEN');
      expect(classifyMediaMime('image/webp')).toBe('IMAGEN');
      expect(getExtensionForMime('image/jpeg')).toBe('jpg');
      expect(getExtensionForMime('image/png')).toBe('png');
    });

    it('clasifica videos permitidos correctamente', () => {
      expect(classifyMediaMime('video/mp4')).toBe('VIDEO');
      expect(classifyMediaMime('video/webm')).toBe('VIDEO');
      expect(getExtensionForMime('video/mp4')).toBe('mp4');
    });

    it('rechaza tipos MIME peligrosos o no permitidos', () => {
      expect(classifyMediaMime('application/x-msdownload')).toBeNull();
      expect(classifyMediaMime('text/html')).toBeNull();
      expect(classifyMediaMime('application/javascript')).toBeNull();
      expect(getExtensionForMime('application/pdf')).toBeNull();
    });
  });

  describe('validateFileSize', () => {
    it('acepta archivos dentro del límite en MB', () => {
      expect(validateFileSize(1024 * 1024, 50)).toBe(true);
      expect(validateFileSize(50 * 1024 * 1024, 50)).toBe(true);
    });

    it('rechaza archivos vacíos o que superan el límite', () => {
      expect(validateFileSize(0, 50)).toBe(false);
      expect(validateFileSize(-10, 50)).toBe(false);
      expect(validateFileSize(50 * 1024 * 1024 + 1, 50)).toBe(false);
    });
  });

  describe('isSafeFileName (prevención de path traversal)', () => {
    it('acepta nombres UUID seguros con extensión válida', () => {
      expect(isSafeFileName('550e8400-e29b-41d4-a716-446655440000.jpg')).toBe(true);
      expect(isSafeFileName('video-muestreo-1.mp4')).toBe(true);
    });

    it('rechaza intentos de path traversal o rutas con barras', () => {
      expect(isSafeFileName('../../etc/passwd')).toBe(false);
      expect(isSafeFileName('..\\windows\\system32\\cmd.exe')).toBe(false);
      expect(isSafeFileName('sub/archivo.jpg')).toBe(false);
      expect(isSafeFileName('')).toBe(false);
    });
  });

  describe('getMimeForFileName', () => {
    it('resuelve el MIME correcto por extensión', () => {
      expect(getMimeForFileName('foto.jpg')).toBe('image/jpeg');
      expect(getMimeForFileName('clip.mp4')).toBe('video/mp4');
      expect(getMimeForFileName('desconocido.xyz')).toBe('application/octet-stream');
    });
  });
});
