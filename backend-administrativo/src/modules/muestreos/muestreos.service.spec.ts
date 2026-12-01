import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { EstadoPublicacion, RolUsuario } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { MuestreosService } from './muestreos.service';

describe('MuestreosService (Registro Técnico y Publicación Admin)', () => {
  let service: MuestreosService;
  let prismaMock: {
    salidaCampo: { findUnique: jest.Mock };
    muestreo: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(() => {
    prismaMock = {
      salidaCampo: { findUnique: jest.fn() },
      muestreo: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };
    service = new MuestreosService(prismaMock as unknown as PrismaService);
  });

  it('calcula caudal, clasifica turbidez y crea el muestreo en estado PENDIENTE', async () => {
    prismaMock.salidaCampo.findUnique.mockResolvedValue({
      id: 'salida-1',
      tecnicos: [{ tecnicoId: 'tec-1' }],
      cuerposAgua: [{ cuerpoAguaId: 'cuerpo-1' }],
    });
    prismaMock.muestreo.create.mockImplementation(({ data }) => Promise.resolve(data));

    const result = await service.create(
      {
        salidaCampoId: 'salida-1',
        cuerpoAguaId: 'cuerpo-1',
        turbidezNtu: 0.7,
        anchoMetros: 5,
        profundidadMediaMetros: 1.5,
        velocidadAguaMs: 0.8,
        ph: 7.2,
        oxigenoDisueltoMgL: 8.5,
        temperaturaC: 18,
      },
      {
        userId: 'tec-1',
        email: 'tec@agua.bo',
        rol: RolUsuario.TECNICO,
        nombreCompleto: 'Técnico 1',
      },
    );

    expect(result.areaSeccionM2).toBe(7.5);
    expect(result.caudalM3s).toBe(6);
    expect(result.estadoCalidad).toBe('OPTIMO');
    expect(result.estadoPublicacion).toBe(EstadoPublicacion.PENDIENTE);
  });

  it('impide a un técnico registrar un muestreo en una salida donde NO está asignado', async () => {
    prismaMock.salidaCampo.findUnique.mockResolvedValue({
      id: 'salida-1',
      tecnicos: [{ tecnicoId: 'tec-otro' }],
      cuerposAgua: [{ cuerpoAguaId: 'cuerpo-1' }],
    });

    await expect(
      service.create(
        {
          salidaCampoId: 'salida-1',
          cuerpoAguaId: 'cuerpo-1',
          turbidezNtu: 2,
          anchoMetros: 4,
          profundidadMediaMetros: 1,
          velocidadAguaMs: 0.5,
          ph: 7,
          oxigenoDisueltoMgL: 7,
          temperaturaC: 18,
        },
        {
          userId: 'tec-1',
          email: 'tec@agua.bo',
          rol: RolUsuario.TECNICO,
          nombreCompleto: 'Técnico 1',
        },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rechaza registrar un muestreo para un cuerpo de agua que no pertenece a la salida', async () => {
    prismaMock.salidaCampo.findUnique.mockResolvedValue({
      id: 'salida-1',
      tecnicos: [{ tecnicoId: 'tec-1' }],
      cuerposAgua: [{ cuerpoAguaId: 'cuerpo-otro' }],
    });

    await expect(
      service.create(
        {
          salidaCampoId: 'salida-1',
          cuerpoAguaId: 'cuerpo-1',
          turbidezNtu: 2,
          anchoMetros: 4,
          profundidadMediaMetros: 1,
          velocidadAguaMs: 0.5,
          ph: 7,
          oxigenoDisueltoMgL: 7,
          temperaturaC: 18,
        },
        {
          userId: 'tec-1',
          email: 'tec@agua.bo',
          rol: RolUsuario.TECNICO,
          nombreCompleto: 'Técnico 1',
        },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('publica un muestreo con artículo informativo correctamente', async () => {
    prismaMock.muestreo.findUnique.mockResolvedValue({
      id: 'muestreo-1',
      publicadoEn: null,
      articulo: null,
    });
    prismaMock.muestreo.update.mockImplementation(({ data }) => Promise.resolve(data));

    const updated = await service.revisarYPublicar(
      'muestreo-1',
      {
        estadoPublicacion: EstadoPublicacion.PUBLICADO,
        articuloTitulo: 'Informe comunitario',
        articuloContenido: 'El río presenta parámetros excelentes.',
      },
      'admin-1',
    );

    expect(updated.estadoPublicacion).toBe(EstadoPublicacion.PUBLICADO);
    expect(updated.revisadoPorId).toBe('admin-1');
    expect(updated.publicadoEn).toBeInstanceOf(Date);
    expect(updated.articulo).toBeDefined();
  });

  it('exige título y contenido completos si se incluye artículo informativo', async () => {
    prismaMock.muestreo.findUnique.mockResolvedValue({
      id: 'muestreo-1',
      publicadoEn: null,
      articulo: null,
    });

    await expect(
      service.revisarYPublicar(
        'muestreo-1',
        {
          estadoPublicacion: EstadoPublicacion.PUBLICADO,
          articuloTitulo: 'Solo título sin cuerpo',
        },
        'admin-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
