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
import { RolUsuario } from '@prisma/client';
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateSalidaCampoDto, UpdateSalidaCampoDto } from './dto/salida-campo.dto';
import { SalidasCampoService } from './salidas-campo.service';

@ApiTags('Salidas de Campo')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('salidas-campo')
export class SalidasCampoController {
  constructor(private readonly salidasService: SalidasCampoService) {}

  @Get()
  @ApiOperation({
    summary:
      'Listar salidas de campo (Admin filtra por departamento/cuerpo/técnico; Técnico ve solo las suyas)',
  })
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('departamentoId') departamentoId?: string,
    @Query('cuerpoAguaId') cuerpoAguaId?: string,
    @Query('tecnicoId') tecnicoId?: string,
  ) {
    return this.salidasService.findAll(user, {
      departamentoId: departamentoId ? Number(departamentoId) : undefined,
      cuerpoAguaId,
      tecnicoId,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ver detalle de una salida de campo y sus muestreos' })
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.salidasService.findOne(id, user);
  }

  @Post()
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Programar nueva salida de campo' })
  create(@Body() dto: CreateSalidaCampoDto, @CurrentUser() user: AuthUser) {
    return this.salidasService.create(dto, user.userId);
  }

  @Patch(':id')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Editar salida de campo (solo si no tiene muestreos)' })
  update(@Param('id') id: string, @Body() dto: UpdateSalidaCampoDto) {
    return this.salidasService.update(id, dto);
  }

  @Delete(':id')
  @Roles(RolUsuario.ADMINISTRATIVO)
  @ApiOperation({ summary: 'Eliminar salida de campo (solo si no tiene muestreos)' })
  remove(@Param('id') id: string) {
    return this.salidasService.remove(id);
  }
}
