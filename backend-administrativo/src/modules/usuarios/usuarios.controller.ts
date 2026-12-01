import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RolUsuario } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateUsuarioDto, UpdateUsuarioDto } from './dto/usuario.dto';
import { UsuariosService } from './usuarios.service';

@ApiTags('Usuarios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRATIVO)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios administrativos y técnicos' })
  findAll(@Query('rol') rol?: RolUsuario, @Query('activo') activo?: string) {
    return this.usuariosService.findAll({ rol, activo });
  }

  @Post()
  @ApiOperation({ summary: 'Crear nuevo usuario (Administrativo o Técnico)' })
  create(@Body() dto: CreateUsuarioDto) {
    return this.usuariosService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar datos de un usuario' })
  update(@Param('id') id: string, @Body() dto: UpdateUsuarioDto) {
    return this.usuariosService.update(id, dto);
  }

  @Patch(':id/baja')
  @ApiOperation({ summary: 'Dar de baja lógica a un usuario (preserva trazabilidad)' })
  darDeBaja(@Param('id') id: string) {
    return this.usuariosService.setActivo(id, false);
  }

  @Patch(':id/reactivar')
  @ApiOperation({ summary: 'Reactivar un usuario dado de baja' })
  reactivar(@Param('id') id: string) {
    return this.usuariosService.setActivo(id, true);
  }
}
