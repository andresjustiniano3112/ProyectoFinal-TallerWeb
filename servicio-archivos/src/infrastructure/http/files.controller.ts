import {
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import * as fs from 'fs';
import { memoryStorage } from 'multer';
import { FilesService } from '../../application/files.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Archivos Multimedia')
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get('health')
  @ApiOperation({ summary: 'Verificar estado del microservicio de archivos' })
  health() {
    return { status: 'ok', service: 'servicio-archivos' };
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Subir una imagen o video' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  uploadSingle(@UploadedFile() file: Express.Multer.File) {
    return this.filesService.saveFile(file);
  }

  @Post('upload-multiple')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Subir múltiples imágenes o videos para galería' })
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: memoryStorage(),
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  uploadMultiple(@UploadedFiles() files: Express.Multer.File[]) {
    return this.filesService.saveMultipleFiles(files);
  }

  @Get(':archivoId')
  @ApiOperation({ summary: 'Obtener imagen o reproducir video en streaming (HTTP Range)' })
  serveFile(
    @Param('archivoId') archivoId: string,
    @Headers('range') range: string | undefined,
    @Res() res: Response,
  ) {
    const { fullPath, size, mimeType } = this.filesService.getFileMeta(archivoId);

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=86400');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : size - 1;
      const chunkSize = end - start + 1;

      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
      res.setHeader('Content-Length', chunkSize);
      fs.createReadStream(fullPath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', size);
    fs.createReadStream(fullPath).pipe(res);
  }

  @Delete(':archivoId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar un archivo multimedia almacenado' })
  deleteFile(@Param('archivoId') archivoId: string) {
    return this.filesService.deleteFile(archivoId);
  }
}
