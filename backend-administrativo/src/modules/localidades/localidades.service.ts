import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import {
  CreateComunidadDto,
  CreateDepartamentoDto,
  CreateMunicipioDto,
} from './dto/localidad.dto';

@Injectable()
export class LocalidadesService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Departamentos ---
  findDepartamentos() {
    return this.prisma.departamento.findMany({
      include: { _count: { select: { municipios: true } } },
      orderBy: { nombre: 'asc' },
    });
  }

  async createDepartamento(dto: CreateDepartamentoDto) {
    const nombre = dto.nombre.trim();
    const exists = await this.prisma.departamento.findUnique({ where: { nombre } });
    if (exists) throw new ConflictException('Ya existe un departamento con ese nombre.');
    return this.prisma.departamento.create({ data: { nombre } });
  }

  async updateDepartamento(id: number, dto: CreateDepartamentoDto) {
    const dep = await this.prisma.departamento.findUnique({ where: { id } });
    if (!dep) throw new NotFoundException('Departamento no encontrado.');
    return this.prisma.departamento.update({
      where: { id },
      data: { nombre: dto.nombre.trim() },
    });
  }

  // --- Municipios ---
  findMunicipios(departamentoId?: number) {
    return this.prisma.municipio.findMany({
      where: departamentoId ? { departamentoId } : undefined,
      include: {
        departamento: true,
        _count: { select: { comunidades: true } },
      },
      orderBy: { nombre: 'asc' },
    });
  }

  async createMunicipio(dto: CreateMunicipioDto) {
    const dep = await this.prisma.departamento.findUnique({
      where: { id: dto.departamentoId },
    });
    if (!dep) throw new NotFoundException('Departamento no encontrado.');

    try {
      return await this.prisma.municipio.create({
        data: { nombre: dto.nombre.trim(), departamentoId: dto.departamentoId },
        include: { departamento: true },
      });
    } catch {
      throw new ConflictException('Ya existe ese municipio en el departamento indicado.');
    }
  }

  async updateMunicipio(id: number, dto: Partial<CreateMunicipioDto>) {
    const mun = await this.prisma.municipio.findUnique({ where: { id } });
    if (!mun) throw new NotFoundException('Municipio no encontrado.');
    return this.prisma.municipio.update({
      where: { id },
      data: {
        ...(dto.nombre ? { nombre: dto.nombre.trim() } : {}),
        ...(dto.departamentoId ? { departamentoId: dto.departamentoId } : {}),
      },
      include: { departamento: true },
    });
  }

  // --- Comunidades ---
  findComunidades(filters?: { municipioId?: number; departamentoId?: number }) {
    return this.prisma.comunidad.findMany({
      where: {
        ...(filters?.municipioId ? { municipioId: filters.municipioId } : {}),
        ...(filters?.departamentoId
          ? { municipio: { departamentoId: filters.departamentoId } }
          : {}),
      },
      include: {
        municipio: { include: { departamento: true } },
        _count: { select: { cuerposAgua: true } },
      },
      orderBy: { nombre: 'asc' },
    });
  }

  async createComunidad(dto: CreateComunidadDto) {
    const mun = await this.prisma.municipio.findUnique({ where: { id: dto.municipioId } });
    if (!mun) throw new NotFoundException('Municipio no encontrado.');

    try {
      return await this.prisma.comunidad.create({
        data: { nombre: dto.nombre.trim(), municipioId: dto.municipioId },
        include: { municipio: { include: { departamento: true } } },
      });
    } catch {
      throw new ConflictException('Ya existe esa comunidad en el municipio indicado.');
    }
  }

  async updateComunidad(id: number, dto: Partial<CreateComunidadDto>) {
    const com = await this.prisma.comunidad.findUnique({ where: { id } });
    if (!com) throw new NotFoundException('Comunidad no encontrada.');
    return this.prisma.comunidad.update({
      where: { id },
      data: {
        ...(dto.nombre ? { nombre: dto.nombre.trim() } : {}),
        ...(dto.municipioId ? { municipioId: dto.municipioId } : {}),
      },
      include: { municipio: { include: { departamento: true } } },
    });
  }
}
