import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { FilesService } from './files.service';

describe('FilesService (Application)', () => {
  let service: FilesService;
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'servicio-archivos-test-'));
    const mockConfig = {
      get: (key: string) => {
        if (key === 'UPLOAD_DIR') return tempDir;
        if (key === 'MAX_FILE_SIZE_MB') return '1';
        return undefined;
      },
    } as unknown as ConfigService;

    service = new FilesService(mockConfig);
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('guarda una imagen válida en disco y retorna su metadata', async () => {
    const fakeFile = {
      originalname: 'rio-pilcomayo.jpg',
      mimetype: 'image/jpeg',
      size: 1024,
      buffer: Buffer.alloc(1024, 1),
    } as Express.Multer.File;

    const result = await service.saveFile(fakeFile);

    expect(result.tipo).toBe('IMAGEN');
    expect(result.archivoId.endsWith('.jpg')).toBe(true);
    expect(result.urlRelativa).toBe(`/files/${result.archivoId}`);
    expect(fs.existsSync(path.join(tempDir, result.archivoId))).toBe(true);
  });

  it('rechaza un archivo con tipo MIME no permitido', async () => {
    const badFile = {
      originalname: 'malware.exe',
      mimetype: 'application/x-msdownload',
      size: 512,
      buffer: Buffer.alloc(512),
    } as Express.Multer.File;

    await expect(service.saveFile(badFile)).rejects.toThrow(BadRequestException);
  });

  it('rechaza un archivo que excede el tamaño máximo configurado', async () => {
    const tooBig = {
      originalname: 'video-enorme.mp4',
      mimetype: 'video/mp4',
      size: 2 * 1024 * 1024, // 2 MB > 1 MB max
      buffer: Buffer.alloc(10),
    } as Express.Multer.File;

    await expect(service.saveFile(tooBig)).rejects.toThrow(BadRequestException);
  });

  it('bloquea intentos de path traversal en lectura y borrado', async () => {
    expect(() => service.getFileMeta('../../secret.env')).toThrow(BadRequestException);
    await expect(service.deleteFile('../otro.jpg')).rejects.toThrow(BadRequestException);
  });

  it('elimina correctamente un archivo guardado y luego lanza NotFoundException', async () => {
    const fakeVideo = {
      originalname: 'muestreo.mp4',
      mimetype: 'video/mp4',
      size: 2048,
      buffer: Buffer.alloc(2048, 2),
    } as Express.Multer.File;

    const saved = await service.saveFile(fakeVideo);
    const deleted = await service.deleteFile(saved.archivoId);
    expect(deleted).toEqual({ deleted: true, archivoId: saved.archivoId });

    expect(() => service.getFileMeta(saved.archivoId)).toThrow(NotFoundException);
  });
});
