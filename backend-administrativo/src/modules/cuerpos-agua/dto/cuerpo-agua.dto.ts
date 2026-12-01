import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoCuerpoAgua, TipoMedia } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class MediaItemDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000.jpg' })
  @IsString()
  archivoIdServicio: string;

  @ApiProperty({ example: '/files/550e8400-e29b-41d4-a716-446655440000.jpg' })
  @IsString()
  urlRelativa: string;

  @ApiProperty({ enum: TipoMedia })
  @IsEnum(TipoMedia)
  tipoMedia: TipoMedia;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nombreOriginal?: string;
}

export class CreateCuerpoAguaDto {
  @ApiProperty({ example: 'Laguna Larati' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ enum: TipoCuerpoAgua })
  @IsEnum(TipoCuerpoAgua)
  tipo: TipoCuerpoAgua;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ example: -17.3452 })
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitud: number;

  @ApiProperty({ example: -66.0268 })
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitud: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  comunidadId: number;

  @ApiPropertyOptional({ type: [MediaItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MediaItemDto)
  media?: MediaItemDto[];
}

export class UpdateCuerpoAguaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  nombre?: string;

  @ApiPropertyOptional({ enum: TipoCuerpoAgua })
  @IsOptional()
  @IsEnum(TipoCuerpoAgua)
  tipo?: TipoCuerpoAgua;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitud?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitud?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  comunidadId?: number;

  @ApiPropertyOptional({ type: [MediaItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MediaItemDto)
  media?: MediaItemDto[];
}
