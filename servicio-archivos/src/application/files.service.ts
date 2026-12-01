import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  TipoMedia,
  classifyMediaMime,
  getExtensionForMime,
  getMimeForFileName,
  isSafeFileName,
  validateFileSize,
} from '../domain/file-policy';

export interface UploadedMediaResult {
  archivoId: string;
  nombreOriginal: string;
  mimeType: string;
  tipo: TipoMedia;
  tamanioBytes: number;
  urlRelativa: string;
}

export interface StoredFileMeta {
  fullPath: string;
  size: number;
  mimeType: string;
}

@Injectable()
export class FilesService {
  private readonly uploadDir: string;
  private readonly maxFileSizeMb: number;

  constructor(private readonly configService: ConfigService) {
    this.uploadDir = path.resolve(
      this.configService.get<string>('UPLOAD_DIR') || './uploads',
    );
    this.maxFileSizeMb = Number(
      this.configService.get<string>('MAX_FILE_SIZE_MB') || 50,
    );
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveFile(file: Express.Multer.File): Promise<UploadedMediaResult> {
    if (!file) {
      throw new BadRequestException('No se proporcionó ningún archivo');
    }

    const tipo = classifyMediaMime(file.mimetype);
    const ext = getExtensionForMime(file.mimetype);
    if (!tipo || !ext) {
      throw new BadRequestException(
        `Tipo de archivo no permitido (${file.mimetype}). Solo se permiten imágenes (jpg, png, webp, gif) y videos (mp4, webm, mov).`,
      );
    }

    if (!validateFileSize(file.size, this.maxFileSizeMb)) {
      throw new BadRequestException(
        `El archivo supera el tamaño máximo permitido de ${this.maxFileSizeMb} MB o está vacío.`,
      );
    }

    const archivoId = `${uuidv4()}.${ext}`;
    const fullPath = path.join(this.uploadDir, archivoId);

    await fs.promises.writeFile(fullPath, file.buffer);

    return {
      archivoId,
      nombreOriginal: file.originalname,
      mimeType: file.mimetype,
      tipo,
      tamanioBytes: file.size,
      urlRelativa: `/files/${archivoId}`,
    };
  }

  async saveMultipleFiles(
    files: Express.Multer.File[],
  ): Promise<UploadedMediaResult[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Debe enviar al menos un archivo');
    }
    const results: UploadedMediaResult[] = [];
    for (const file of files) {
      results.push(await this.saveFile(file));
    }
    return results;
  }

  getFileMeta(archivoId: string): StoredFileMeta {
    if (!isSafeFileName(archivoId)) {
      throw new BadRequestException('Nombre de archivo inválido');
    }

    const fullPath = path.join(this.uploadDir, archivoId);
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException(`Archivo ${archivoId} no encontrado`);
    }

    const stat = fs.statSync(fullPath);
    return {
      fullPath,
      size: stat.size,
      mimeType: getMimeForFileName(archivoId),
    };
  }

  async deleteFile(archivoId: string): Promise<{ deleted: true; archivoId: string }> {
    const meta = this.getFileMeta(archivoId);
    await fs.promises.unlink(meta.fullPath);
    return { deleted: true, archivoId };
  }
}
