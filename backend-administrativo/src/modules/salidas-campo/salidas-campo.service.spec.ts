import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { RolUsuario } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { SalidasCampoService } from './salidas-campo.service';

describe('SalidasCampoService (Reglas de Negocio y Filtros)', () => {
  let service: SalidasCampoService;
  let prismaMock: {
    salidaCampo: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    usuario: { count: jest.Mock };
    cuerpoAgua: { count: jest.Mock };
  };

  beforeEach(() => {
    prismaMock = {
      salidaCampo: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      usuario: { count: jest.fn() },
      cuerpoAgua: { count: jest.fn() },
    };
    service = new SalidasCampoService(prismaMock as unknown as PrismaService);
  });

  it('filtra automáticamente las salidas por el técnico en sesión', async () => {
    prismaMock.salidaCampo.findMany.mockResolvedValue([]);

    await service.findAll(
      {
        userId: 'tec-1',
        email: 'tec@agua.bo',
        rol: RolUsuario.TECNICO,
        nombreCompleto: 'Técnico 1',
      },
      { tecnicoId: 'otro-tecnico' }, // debe ser ignorado para rol TECNICO
    );

    expect(prismaMock.salidaCampo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          tecnicos: { some: { tecnicoId: 'tec-1' } },
        }),
      }),
    );
  });

  it('bloquea la edición de una salida de campo si ya tiene muestreos realizados', async () => {
    prismaMock.salidaCampo.findUnique.mockResolvedValue({
      id: 'salida-1',
      fechaInicio: new Date('2026-10-10'),
      fechaFin: new Date('2026-10-12'),
      _count: { muestreos: 2 },
    });

    await expect(
      service.update('salida-1', { descripcion: 'Nuevo texto' }),
    ).rejects.toThrow(ConflictException);
    expect(prismaMock.salidaCampo.update).not.toHaveBeenCalled();
  });

  it('bloquea la eliminación de una salida de campo si ya tiene muestreos realizados', async () => {
    prismaMock.salidaCampo.findUnique.mockResolvedValue({
      id: 'salida-1',
      _count: { muestreos: 1 },
    });

    await expect(service.remove('salida-1')).rejects.toThrow(ConflictException);
    expect(prismaMock.salidaCampo.delete).not.toHaveBeenCalled();
  });

  it('permite eliminar una salida de campo si NO tiene muestreos realizados', async () => {
    prismaMock.salidaCampo.findUnique.mockResolvedValue({
      id: 'salida-libre',
      _count: { muestreos: 0 },
    });
    prismaMock.salidaCampo.delete.mockResolvedValue({ id: 'salida-libre' });

    const res = await service.remove('salida-libre');
    expect(res).toEqual({ deleted: true, id: 'salida-libre' });
    expect(prismaMock.salidaCampo.delete).toHaveBeenCalledWith({
      where: { id: 'salida-libre' },
    });
  });

  it('rechaza crear salida si fechaFin es anterior a fechaInicio', async () => {
    await expect(
      service.create(
        {
          fechaInicio: '2026-12-15T08:00:00Z',
          fechaFin: '2026-12-10T08:00:00Z',
          descripcion: 'Fechas invertidas',
          tecnicosIds: ['11111111-1111-4111-8111-111111111111'],
          cuerposAguaIds: ['22222222-2222-4222-8222-222222222222'],
        },
        'admin-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('impide a un técnico ver el detalle de una salida donde no está asignado', async () => {
    prismaMock.salidaCampo.findUnique.mockResolvedValue({
      id: 'salida-ajena',
      tecnicos: [{ tecnicoId: 'tec-otro' }],
      _count: { muestreos: 0 },
    });

    await expect(
      service.findOne('salida-ajena', {
        userId: 'tec-1',
        email: 'tec@agua.bo',
        rol: RolUsuario.TECNICO,
        nombreCompleto: 'Técnico 1',
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
