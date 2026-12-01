import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, MinLength } from 'class-validator';

export class CreateDepartamentoDto {
  @ApiProperty({ example: 'Cochabamba' })
  @IsString()
  @MinLength(2)
  nombre: string;
}

export class CreateMunicipioDto {
  @ApiProperty({ example: 'Sacaba' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  departamentoId: number;
}

export class CreateComunidadDto {
  @ApiProperty({ example: 'Larati' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  municipioId: number;
}
