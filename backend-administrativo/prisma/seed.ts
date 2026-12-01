import {
  EstadoCalidad,
  EstadoPublicacion,
  PrismaClient,
  RolUsuario,
  TipoCuerpoAgua,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed de Control de Calidad de Agua...');

  const adminPass = await bcrypt.hash('Admin123*', 10);
  const tecnicoPass = await bcrypt.hash('Tecnico123*', 10);

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@agua.bo' },
    update: {},
    create: {
      nombreCompleto: 'Dra. Elena Vargas (Admin)',
      email: 'admin@agua.bo',
      passwordHash: adminPass,
      rol: RolUsuario.ADMINISTRATIVO,
      activo: true,
    },
  });

  const tecnico1 = await prisma.usuario.upsert({
    where: { email: 'carlos.tecnico@agua.bo' },
    update: {},
    create: {
      nombreCompleto: 'Ing. Carlos Mendoza',
      email: 'carlos.tecnico@agua.bo',
      passwordHash: tecnicoPass,
      rol: RolUsuario.TECNICO,
      activo: true,
    },
  });

  const tecnico2 = await prisma.usuario.upsert({
    where: { email: 'maria.tecnico@agua.bo' },
    update: {},
    create: {
      nombreCompleto: 'Téc. María Rojas',
      email: 'maria.tecnico@agua.bo',
      passwordHash: tecnicoPass,
      rol: RolUsuario.TECNICO,
      activo: true,
    },
  });

  // Departamentos -> Municipios -> Comunidades
  const depCba = await prisma.departamento.upsert({
    where: { nombre: 'Cochabamba' },
    update: {},
    create: { nombre: 'Cochabamba' },
  });

  const depScz = await prisma.departamento.upsert({
    where: { nombre: 'Santa Cruz' },
    update: {},
    create: { nombre: 'Santa Cruz' },
  });

  const munSacaba = await prisma.municipio.upsert({
    where: { nombre_departamentoId: { nombre: 'Sacaba', departamentoId: depCba.id } },
    update: {},
    create: { nombre: 'Sacaba', departamentoId: depCba.id },
  });

  const munTiquipaya = await prisma.municipio.upsert({
    where: { nombre_departamentoId: { nombre: 'Tiquipaya', departamentoId: depCba.id } },
    update: {},
    create: { nombre: 'Tiquipaya', departamentoId: depCba.id },
  });

  const munSamaipata = await prisma.municipio.upsert({
    where: { nombre_departamentoId: { nombre: 'Samaipata', departamentoId: depScz.id } },
    update: {},
    create: { nombre: 'Samaipata', departamentoId: depScz.id },
  });

  const comLarati = await prisma.comunidad.upsert({
    where: { nombre_municipioId: { nombre: 'Larati', municipioId: munSacaba.id } },
    update: {},
    create: { nombre: 'Larati', municipioId: munSacaba.id },
  });

  const comMontecillo = await prisma.comunidad.upsert({
    where: { nombre_municipioId: { nombre: 'Montecillo Alto', municipioId: munTiquipaya.id } },
    update: {},
    create: { nombre: 'Montecillo Alto', municipioId: munTiquipaya.id },
  });

  const comCuevas = await prisma.comunidad.upsert({
    where: { nombre_municipioId: { nombre: 'Las Cuevas', municipioId: munSamaipata.id } },
    update: {},
    create: { nombre: 'Las Cuevas', municipioId: munSamaipata.id },
  });

  // Cuerpos de agua (solo si no existen)
  const existingBodies = await prisma.cuerpoAgua.count();
  if (existingBodies === 0) {
    const lagunaLarati = await prisma.cuerpoAgua.create({
      data: {
        nombre: 'Laguna Larati',
        tipo: TipoCuerpoAgua.LAGO,
        descripcion:
          'Laguna altoandina que abastece de agua para riego y alberga aves migratorias de la región.',
        latitud: -17.3452,
        longitud: -66.0268,
        comunidadId: comLarati.id,
      },
    });

    const rioTaquina = await prisma.cuerpoAgua.create({
      data: {
        nombre: 'Río Taquiña',
        tipo: TipoCuerpoAgua.RIO,
        descripcion:
          'Cuenca de montaña fundamental para las comunidades del valle central y recarga de acuíferos.',
        latitud: -17.3195,
        longitud: -66.2124,
        comunidadId: comMontecillo.id,
      },
    });

    const arroyoCuevas = await prisma.cuerpoAgua.create({
      data: {
        nombre: 'Arroyo Las Cuevas',
        tipo: TipoCuerpoAgua.ARROYO,
        descripcion:
          'Arroyo cristalino de bosques subandinos con cascadas naturales y alta biodiversidad.',
        latitud: -18.1815,
        longitud: -63.7294,
        comunidadId: comCuevas.id,
      },
    });

    const humedalAlalay = await prisma.cuerpoAgua.create({
      data: {
        nombre: 'Humedal San Isidro',
        tipo: TipoCuerpoAgua.HUMEDAL,
        descripcion:
          'Humedal regulador microclimático bajo vigilancia periódica por descargas urbanas cercanas.',
        latitud: -17.4071,
        longitud: -66.1355,
        comunidadId: comLarati.id,
      },
    });

    // Salida de campo 1 (con muestreos publicados para mostrar en el portal público)
    const salida1 = await prisma.salidaCampo.create({
      data: {
        fechaInicio: new Date('2026-10-10T08:00:00Z'),
        fechaFin: new Date('2026-10-12T17:00:00Z'),
        descripcion: 'Monitoreo estacional de cuenca alta y cuerpos de agua prioritarios',
        creadoPorId: admin.id,
        tecnicos: {
          create: [{ tecnicoId: tecnico1.id }, { tecnicoId: tecnico2.id }],
        },
        cuerposAgua: {
          create: [
            { cuerpoAguaId: lagunaLarati.id },
            { cuerpoAguaId: rioTaquina.id },
            { cuerpoAguaId: arroyoCuevas.id },
            { cuerpoAguaId: humedalAlalay.id },
          ],
        },
      },
    });

    // Muestreo publicado 1: Arroyo Las Cuevas (Óptimo)
    await prisma.muestreo.create({
      data: {
        salidaCampoId: salida1.id,
        cuerpoAguaId: arroyoCuevas.id,
        tecnicoId: tecnico1.id,
        fechaMuestreo: new Date('2026-10-10T10:30:00Z'),
        turbidezNtu: 0.7,
        clasificacionTurbidez: 'Agua muy clara, casi cristalina',
        anchoMetros: 5,
        profundidadMediaMetros: 1.5,
        velocidadAguaMs: 0.8,
        areaSeccionM2: 7.5,
        caudalM3s: 6.0,
        ph: 7.3,
        oxigenoDisueltoMgL: 8.6,
        temperaturaC: 18.5,
        estadoCalidad: EstadoCalidad.OPTIMO,
        observacionesTecnico: 'Flujo constante, sin sedimentos visibles ni residuos sólidos en riberas.',
        estadoPublicacion: EstadoPublicacion.PUBLICADO,
        revisadoPorId: admin.id,
        publicadoEn: new Date('2026-10-13T14:00:00Z'),
        articulo: {
          create: {
            titulo: 'Arroyo Las Cuevas mantiene niveles cristalinos en el monitoreo de octubre',
            contenido:
              'Los análisis técnicos confirman una turbidez inferior a 1 NTU y una oxigenación sobresaliente (8.6 mg/L), lo que evidencia la buena conservación de la cobertura vegetal en la microcuenca. Recomendamos a visitantes y comunidades evitar el uso de detergentes cerca del cauce.',
            autorId: admin.id,
          },
        },
      },
    });

    // Muestreo publicado 2: Laguna Larati (Bueno)
    await prisma.muestreo.create({
      data: {
        salidaCampoId: salida1.id,
        cuerpoAguaId: lagunaLarati.id,
        tecnicoId: tecnico1.id,
        fechaMuestreo: new Date('2026-10-11T09:15:00Z'),
        turbidezNtu: 3.4,
        clasificacionTurbidez: 'Agua clara, ideal para consumo humano',
        anchoMetros: 12,
        profundidadMediaMetros: 2.1,
        velocidadAguaMs: 0.15,
        areaSeccionM2: 25.2,
        caudalM3s: 3.78,
        ph: 7.8,
        oxigenoDisueltoMgL: 6.8,
        temperaturaC: 14.2,
        estadoCalidad: EstadoCalidad.BUENO,
        observacionesTecnico: 'Condiciones estables, ligera presencia de materia vegetal natural.',
        estadoPublicacion: EstadoPublicacion.PUBLICADO,
        revisadoPorId: admin.id,
        publicadoEn: new Date('2026-10-13T15:00:00Z'),
        articulo: {
          create: {
            titulo: 'Laguna Larati registra calidad favorable para ecosistemas altoandinos',
            contenido:
              'El espejo de agua presenta parámetros dentro del estándar recomendado (3.4 NTU y pH 7.8). Continuaremos el seguimiento mensual para prevenir el arrastre de sedimentos durante la época de lluvias.',
            autorId: admin.id,
          },
        },
      },
    });

    // Muestreo publicado 3: Río Taquiña (Alerta)
    await prisma.muestreo.create({
      data: {
        salidaCampoId: salida1.id,
        cuerpoAguaId: rioTaquina.id,
        tecnicoId: tecnico2.id,
        fechaMuestreo: new Date('2026-10-11T14:00:00Z'),
        turbidezNtu: 18.5,
        clasificacionTurbidez: 'Agua turbia (no recomendable para consumo humano directo)',
        anchoMetros: 6.2,
        profundidadMediaMetros: 0.9,
        velocidadAguaMs: 1.1,
        areaSeccionM2: 5.58,
        caudalM3s: 6.138,
        ph: 8.6,
        oxigenoDisueltoMgL: 5.4,
        temperaturaC: 17.0,
        estadoCalidad: EstadoCalidad.ALERTA,
        observacionesTecnico: 'Incremento de sedimentos por lluvias en cabecera de cuenca.',
        estadoPublicacion: EstadoPublicacion.PUBLICADO,
        revisadoPorId: admin.id,
        publicadoEn: new Date('2026-10-14T10:00:00Z'),
        articulo: {
          create: {
            titulo: 'Alerta preventiva en Río Taquiña por incremento de turbidez',
            contenido:
              'Se registró una turbidez de 18.5 NTU asociada al arrastre de sedimentos. El agua no es recomendable para consumo humano directo sin tratamiento previo de filtración y desinfección.',
            autorId: admin.id,
          },
        },
      },
    });

    // Muestreo publicado 4: Humedal San Isidro (Crítico)
    await prisma.muestreo.create({
      data: {
        salidaCampoId: salida1.id,
        cuerpoAguaId: humedalAlalay.id,
        tecnicoId: tecnico2.id,
        fechaMuestreo: new Date('2026-10-12T11:20:00Z'),
        turbidezNtu: 64.0,
        clasificacionTurbidez: 'Agua muy turbia (no apta para consumo humano ni usos industriales)',
        anchoMetros: 8.0,
        profundidadMediaMetros: 0.7,
        velocidadAguaMs: 0.1,
        areaSeccionM2: 5.6,
        caudalM3s: 0.56,
        ph: 9.2,
        oxigenoDisueltoMgL: 3.1,
        temperaturaC: 24.5,
        estadoCalidad: EstadoCalidad.CRITICO,
        observacionesTecnico: 'Alta carga orgánica y baja oxigenación; requiere intervención comunitaria.',
        estadoPublicacion: EstadoPublicacion.PUBLICADO,
        revisadoPorId: admin.id,
        publicadoEn: new Date('2026-10-14T16:30:00Z'),
        articulo: {
          create: {
            titulo: 'Estado crítico en Humedal San Isidro: llamado urgente a la protección',
            contenido:
              'Los niveles de turbidez (64 NTU) y oxígeno disuelto (3.1 mg/L) reflejan eutrofización avanzada. Es fundamental detener descargas de aguas residuales y coordinar jornadas de limpieza con las comunidades vecinas.',
            autorId: admin.id,
          },
        },
      },
    });

    // Salida de campo 2 (sin muestreos aún -> editable y eliminable!)
    await prisma.salidaCampo.create({
      data: {
        fechaInicio: new Date('2026-12-05T08:00:00Z'),
        fechaFin: new Date('2026-12-07T17:00:00Z'),
        descripcion: 'Campaña de seguimiento post-lluvias en Laguna Larati y Río Taquiña',
        creadoPorId: admin.id,
        tecnicos: {
          create: [{ tecnicoId: tecnico1.id }],
        },
        cuerposAgua: {
          create: [{ cuerpoAguaId: lagunaLarati.id }, { cuerpoAguaId: rioTaquina.id }],
        },
      },
    });
  }

  console.log('Seed completado con éxito.');
  console.log('Credenciales iniciales:');
  console.log('  Admin:   admin@agua.bo / Admin123*');
  console.log('  Técnico: carlos.tecnico@agua.bo / Tecnico123*');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
