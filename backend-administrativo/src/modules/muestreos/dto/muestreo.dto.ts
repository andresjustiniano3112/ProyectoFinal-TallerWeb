import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoPublicacion } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { MediaItemDto } from '../../cuerpos-agua/dto/cuerpo-agua.dto';

export class CreateMuestreoDto {
  @ApiProperty()
  @IsUUID('4')
  salidaCampoId: string;

  @ApiProperty()
  @IsUUID('4')
  cuerpoAguaId: string;

  @ApiPropertyOptional({ example: '2026-12-10T10:30:00Z' })
  @IsOptional()
  @IsDateString()
  fechaMuestreo?: string;

  @ApiProperty({ example: 3.2, description: 'Turbidez en NTU' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  turbidezNtu: number;

  @ApiProperty({ example: 5, description: 'Ancho de la sección transversal (m)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  anchoMetros: number;

  @ApiProperty({ example: 1.5, description: 'Profundidad media (m)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  profundidadMediaMetros: number;

  @ApiProperty({ example: 0.8, description: 'Velocidad media del agua (m/s)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  velocidadAguaMs: number;

  @ApiProperty({ example: 7.2, description: 'pH (0 - 14)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(14)
  ph: number;

  @ApiProperty({ example: 8.1, description: 'Oxígeno disuelto (mg/L)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(25)
  oxigenoDisueltoMgL: number;

  @ApiProperty({ example: 18.5, description: 'Temperatura (°C)' })
  @Type(() => Number)
  @IsNumber()
  @Min(-5)
  @Max(60)
  temperaturaC: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observacionesTecnico?: string;

  @ApiPropertyOptional({ type: [MediaItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MediaItemDto)
  media?: MediaItemDto[];
}

export class RevisarMuestreoDto {
  @ApiProperty({ enum: [EstadoPublicacion.PUBLICADO, EstadoPublicacion.OBSERVADO] })
  @IsEnum(EstadoPublicacion)
  estadoPublicacion: EstadoPublicacion;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comentarioRevision?: string;

  @ApiPropertyOptional({ description: 'Título del artículo informativo opcional' })
  @IsOptional()
  @IsString()
  articuloTitulo?: string;

  @ApiPropertyOptional({ description: 'Contenido del artículo informativo opcional' })
  @IsOptional()
  @IsString()
  articuloContenido?: string;
}
