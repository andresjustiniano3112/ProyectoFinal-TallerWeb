import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { RolUsuario } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateUsuarioDto, UpdateUsuarioDto } from './dto/usuario.dto';

const USER_SELECT = {
  id: true,
  nombreCompleto: true,
  email: true,
  rol: true,
  activo: true,
  creadoEn: true,
  actualizadoEn: true,
};

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters?: { rol?: RolUsuario; activo?: string }) {
    const where: Record<string, unknown> = {};
    if (filters?.rol) where.rol = filters.rol;
    if (filters?.activo !== undefined && filters.activo !== '') {
      where.activo = filters.activo === 'true';
    }

    return this.prisma.usuario.findMany({
      where,
      select: USER_SELECT,
      orderBy: [{ activo: 'desc' }, { nombreCompleto: 'asc' }],
    });
  }

  async create(dto: CreateUsuarioDto) {
    const emailNormalized = dto.email.toLowerCase().trim();
    const existing = await this.prisma.usuario.findUnique({
      where: { email: emailNormalized },
    });
    if (existing) {
      throw new ConflictException('Ya existe un usuario registrado con ese correo electrónico.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    return this.prisma.usuario.create({
      data: {
        nombreCompleto: dto.nombreCompleto.trim(),
        email: emailNormalized,
        passwordHash,
        rol: dto.rol,
      },
      select: USER_SELECT,
    });
  }

  async update(id: string, dto: UpdateUsuarioDto) {
    const user = await this.prisma.usuario.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const data: Record<string, unknown> = {};
    if (dto.nombreCompleto !== undefined) data.nombreCompleto = dto.nombreCompleto.trim();
    if (dto.email !== undefined) {
      const emailNormalized = dto.email.toLowerCase().trim();
      if (emailNormalized !== user.email) {
        const dup = await this.prisma.usuario.findUnique({ where: { email: emailNormalized } });
        if (dup) throw new ConflictException('El correo electrónico ya está en uso.');
      }
      data.email = emailNormalized;
    }
    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }
    if (dto.rol !== undefined) data.rol = dto.rol;
    if (dto.activo !== undefined) data.activo = dto.activo;

    return this.prisma.usuario.update({
      where: { id },
      data,
      select: USER_SELECT,
    });
  }

  async setActivo(id: string, activo: boolean) {
    const user = await this.prisma.usuario.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }
    return this.prisma.usuario.update({
      where: { id },
      data: { activo },
      select: USER_SELECT,
    });
  }
}
