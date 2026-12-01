import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RolUsuario } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ReportesService } from './reportes.service';

@ApiTags('Reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRATIVO)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('comunidades')
  @ApiOperation({ summary: 'Reporte estadístico y detallado de análisis por comunidades' })
  reportePorComunidades(
    @Query('departamentoId') departamentoId?: string,
    @Query('municipioId') municipioId?: string,
    @Query('comunidadId') comunidadId?: string,
    @Query('fechaDesde') fechaDesde?: string,
    @Query('fechaHasta') fechaHasta?: string,
    @Query('soloPublicados') soloPublicados?: string,
  ) {
    return this.reportesService.reportePorComunidades({
      departamentoId: departamentoId ? Number(departamentoId) : undefined,
      municipioId: municipioId ? Number(municipioId) : undefined,
      comunidadId: comunidadId ? Number(comunidadId) : undefined,
      fechaDesde,
      fechaHasta,
      soloPublicados: soloPublicados === 'true',
    });
  }
}
