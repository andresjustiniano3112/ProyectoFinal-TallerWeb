import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RolUsuario, TipoCuerpoAgua } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateCuerpoAguaDto, MediaItemDto, UpdateCuerpoAguaDto } from './dto/cuerpo-agua.dto';
import { CuerposAguaService } from './cuerpos-agua.service';

@ApiTags('Cuerpos de Agua')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('cuerpos-agua')
export class CuerposAguaController {
  constructor(private readonly cuerposAguaService: CuerposAguaService) {}

  @Get()
  @ApiOperation({ summary: 'Listar cuerpos de agua con filtros geográficos y por tipo' })
  findAll(
    @Query('departamentoId') departamentoId?: string,
    @Query('municipioId') municipioId?: string,
    @Query('comunidadId') comunidadId?: string,
    @Query('tipo') tipo?: TipoCuerpoAgua,
    @Query('search') search?: string,
  ) {
    return this.cuerposAguaService.findAll({
      departamentoId: departamentoId ? Number(departamentoId) : undefined,
      municipioId: municipioId ? Number(municipioId) : undefined,
      comunidadId: comunidadId ? Number(comunidadId) : undefined,
      tipo,
      search,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un cuerpo de agua' })
  findOne(@Param('id') id: string) {
    return this.cuerposAguaService.findOne(id);
  }

  @Post()
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Registrar nuevo cuerpo de agua con ubicación y galería' })
  create(@Body() dto: CreateCuerpoAguaDto) {
    return this.cuerposAguaService.create(dto);
  }

  @Patch(':id')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Editar un cuerpo de agua' })
  update(@Param('id') id: string, @Body() dto: UpdateCuerpoAguaDto) {
    return this.cuerposAguaService.update(id, dto);
  }

  @Post(':id/media')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Agregar imágenes o videos a la galería del cuerpo de agua' })
  addMedia(@Param('id') id: string, @Body() items: MediaItemDto[]) {
    return this.cuerposAguaService.addMedia(id, items);
  }

  @Delete(':id/media/:mediaId')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Quitar imagen o video de la galería del cuerpo de agua' })
  removeMedia(@Param('id') id: string, @Param('mediaId') mediaId: string) {
    return this.cuerposAguaService.removeMedia(id, mediaId);
  }

  @Delete(':id')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Eliminar o dar de baja un cuerpo de agua' })
  remove(@Param('id') id: string) {
    return this.cuerposAguaService.remove(id);
  }
}
