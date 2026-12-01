import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RolUsuario } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  CreateComunidadDto,
  CreateDepartamentoDto,
  CreateMunicipioDto,
} from './dto/localidad.dto';
import { LocalidadesService } from './localidades.service';

@ApiTags('Localidades (Departamentos, Municipios y Comunidades)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('localidades')
export class LocalidadesController {
  constructor(private readonly localidadesService: LocalidadesService) {}

  @Get('departamentos')
  @ApiOperation({ summary: 'Listar departamentos' })
  findDepartamentos() {
    return this.localidadesService.findDepartamentos();
  }

  @Post('departamentos')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Crear departamento' })
  createDepartamento(@Body() dto: CreateDepartamentoDto) {
    return this.localidadesService.createDepartamento(dto);
  }

  @Patch('departamentos/:id')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Editar departamento' })
  updateDepartamento(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateDepartamentoDto,
  ) {
    return this.localidadesService.updateDepartamento(id, dto);
  }

  @Get('municipios')
  @ApiOperation({ summary: 'Listar municipios (opcionalmente por departamento)' })
  findMunicipios(@Query('departamentoId') departamentoId?: string) {
    return this.localidadesService.findMunicipios(
      departamentoId ? Number(departamentoId) : undefined,
    );
  }

  @Post('municipios')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Crear municipio' })
  createMunicipio(@Body() dto: CreateMunicipioDto) {
    return this.localidadesService.createMunicipio(dto);
  }

  @Patch('municipios/:id')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Editar municipio' })
  updateMunicipio(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateMunicipioDto>,
  ) {
    return this.localidadesService.updateMunicipio(id, dto);
  }

  @Get('comunidades')
  @ApiOperation({ summary: 'Listar comunidades (por municipio o departamento)' })
  findComunidades(
    @Query('municipioId') municipioId?: string,
    @Query('departamentoId') departamentoId?: string,
  ) {
    return this.localidadesService.findComunidades({
      municipioId: municipioId ? Number(municipioId) : undefined,
      departamentoId: departamentoId ? Number(departamentoId) : undefined,
    });
  }

  @Post('comunidades')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Crear comunidad' })
  createComunidad(@Body() dto: CreateComunidadDto) {
    return this.localidadesService.createComunidad(dto);
  }

  @Patch('comunidades/:id')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Editar comunidad' })
  updateComunidad(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateComunidadDto>,
  ) {
    return this.localidadesService.updateComunidad(id, dto);
  }
}
