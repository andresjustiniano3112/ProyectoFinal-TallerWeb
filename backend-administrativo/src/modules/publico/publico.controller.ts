import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EstadoCalidad, TipoCuerpoAgua } from '@prisma/client';
import { PublicoService } from './publico.service';

@ApiTags('Portal Público (Solo Lectura)')
@Controller('public')
export class PublicoController {
  constructor(private readonly publicoService: PublicoService) {}

  @Get('resumen')
  @ApiOperation({ summary: 'Estadísticas generales y departamentos para el portal público' })
  resumen() {
    return this.publicoService.obtenerResumenYDepartamentos();
  }

  @Get('cuerpos-agua')
  @ApiOperation({ summary: 'Galería pública de cuerpos de agua y su último estado publicado' })
  listar(
    @Query('tipo') tipo?: TipoCuerpoAgua,
    @Query('departamentoId') departamentoId?: string,
    @Query('estado') estado?: EstadoCalidad,
    @Query('search') search?: string,
  ) {
    return this.publicoService.listarCuerposAgua({
      tipo,
      departamentoId: departamentoId ? Number(departamentoId) : undefined,
      estado,
      search,
    });
  }

  @Get('cuerpos-agua/:id')
  @ApiOperation({ summary: 'Detalle público: galería, artículos e historial técnico' })
  detalle(@Param('id') id: string) {
    return this.publicoService.detalleCuerpoAgua(id);
  }
}
