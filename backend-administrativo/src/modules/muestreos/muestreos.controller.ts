import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EstadoPublicacion, RolUsuario } from '@prisma/client';
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateMuestreoDto, RevisarMuestreoDto } from './dto/muestreo.dto';
import { MuestreosService } from './muestreos.service';

@ApiTags('Análisis de Muestreos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('muestreos')
export class MuestreosController {
  constructor(private readonly muestreosService: MuestreosService) {}

  @Post()
  @Roles(RolUsuario.TECNICO, RolUsuario.ADMINISTRATIVO)
  @ApiOperation({
    summary: 'Registrar análisis de muestreo (turbidez, caudal, pH, OD, temperatura y galería)',
  })
  create(@Body() dto: CreateMuestreoDto, @CurrentUser() user: AuthUser) {
    return this.muestreosService.create(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Listar análisis de muestreos (con filtros)' })
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('salidaCampoId') salidaCampoId?: string,
    @Query('cuerpoAguaId') cuerpoAguaId?: string,
    @Query('estadoPublicacion') estadoPublicacion?: EstadoPublicacion,
    @Query('comunidadId') comunidadId?: string,
  ) {
    return this.muestreosService.findAll(user, {
      salidaCampoId,
      cuerpoAguaId,
      estadoPublicacion,
      comunidadId: comunidadId ? Number(comunidadId) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle completo de un muestreo' })
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.muestreosService.findOne(id, user);
  }

  @Patch(':id/revisar')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({
    summary: 'Revisar, publicar y opcionalmente adjuntar artículo informativo a un análisis',
  })
  revisar(
    @Param('id') id: string,
    @Body() dto: RevisarMuestreoDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.muestreosService.revisarYPublicar(id, dto, user.userId);
  }
}
