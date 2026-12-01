import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsDateString, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateSalidaCampoDto {
  @ApiProperty({ example: '2026-12-10T08:00:00Z' })
  @IsDateString()
  fechaInicio: string;

  @ApiProperty({ example: '2026-12-12T17:00:00Z' })
  @IsDateString()
  fechaFin: string;

  @ApiProperty({ example: 'Muestreo trimestral de calidad en ríos de la cuenca alta' })
  @IsString()
  @MinLength(5)
  descripcion: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  tecnicosIds: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  cuerposAguaIds: string[];
}

export class UpdateSalidaCampoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaInicio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaFin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(5)
  descripcion?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  tecnicosIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  cuerposAguaIds?: string[];
}
