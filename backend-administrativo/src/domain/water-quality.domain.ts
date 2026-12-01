import { BadRequestException } from '@nestjs/common';

export type EstadoCalidadDomain = 'OPTIMO' | 'BUENO' | 'ALERTA' | 'CRITICO';

export interface CaudalResult {
  areaSeccionM2: number;
  caudalM3s: number;
}

export interface TurbidezEvaluation {
  clasificacion: string;
  estado: EstadoCalidadDomain;
}

export interface WaterQualityEvaluation {
  clasificacionTurbidez: string;
  areaSeccionM2: number;
  caudalM3s: number;
  estadoTurbidez: EstadoCalidadDomain;
  estadoPh: EstadoCalidadDomain;
  estadoOxigeno: EstadoCalidadDomain;
  estadoTemperatura: EstadoCalidadDomain;
  estadoCalidad: EstadoCalidadDomain;
}

const SEVERITY_ORDER: Record<EstadoCalidadDomain, number> = {
  OPTIMO: 0,
  BUENO: 1,
  ALERTA: 2,
  CRITICO: 3,
};

function roundTo(value: number, decimals = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Fórmula del caudal: Q = A × V
 * donde A = ancho × profundidad media (m²) y V = velocidad media del agua (m/s)
 */
export function calcularCaudal(
  anchoMetros: number,
  profundidadMediaMetros: number,
  velocidadAguaMs: number,
): CaudalResult {
  if (anchoMetros <= 0 || profundidadMediaMetros <= 0 || velocidadAguaMs <= 0) {
    throw new BadRequestException(
      'El ancho, la profundidad media y la velocidad del agua deben ser mayores a 0.',
    );
  }

  const areaSeccionM2 = roundTo(anchoMetros * profundidadMediaMetros, 4);
  const caudalM3s = roundTo(areaSeccionM2 * velocidadAguaMs, 4);

  return { areaSeccionM2, caudalM3s };
}

/**
 * Clasificación oficial de turbidez (NTU) según requerimientos del proyecto:
 * - NTU < 1: Agua muy clara, casi cristalina
 * - 1 - 5 NTU: Agua clara, ideal para consumo humano
 * - 5 - 10 NTU: Agua ligeramente turbia
 * - 10 - 50 NTU: Agua turbia (no recomendable para consumo humano directo)
 * - > 50 NTU: Agua muy turbia (no apta para consumo humano ni muchos usos industriales)
 */
export function evaluarTurbidez(turbidezNtu: number): TurbidezEvaluation {
  if (turbidezNtu < 0) {
    throw new BadRequestException('La turbidez (NTU) no puede ser negativa.');
  }

  if (turbidezNtu < 1) {
    return {
      clasificacion: 'Agua muy clara, casi cristalina',
      estado: 'OPTIMO',
    };
  }
  if (turbidezNtu <= 5) {
    return {
      clasificacion: 'Agua clara, ideal para consumo humano',
      estado: 'BUENO',
    };
  }
  if (turbidezNtu <= 10) {
    return {
      clasificacion: 'Agua ligeramente turbia',
      estado: 'ALERTA',
    };
  }
  if (turbidezNtu <= 50) {
    return {
      clasificacion: 'Agua turbia (no recomendable para consumo humano directo)',
      estado: 'ALERTA',
    };
  }
  return {
    clasificacion: 'Agua muy turbia (no apta para consumo humano ni usos industriales)',
    estado: 'CRITICO',
  };
}

export function evaluarPh(ph: number): EstadoCalidadDomain {
  if (ph < 0 || ph > 14) {
    throw new BadRequestException('El valor de pH debe estar entre 0 y 14.');
  }
  if (ph >= 6.5 && ph <= 8.5) return 'OPTIMO';
  if ((ph >= 6.0 && ph < 6.5) || (ph > 8.5 && ph <= 9.0)) return 'ALERTA';
  return 'CRITICO';
}

export function evaluarOxigenoDisuelto(oxigenoMgL: number): EstadoCalidadDomain {
  if (oxigenoMgL < 0 || oxigenoMgL > 25) {
    throw new BadRequestException('El oxígeno disuelto debe estar entre 0 y 25 mg/L.');
  }
  if (oxigenoMgL >= 7.0) return 'OPTIMO';
  if (oxigenoMgL >= 6.0) return 'BUENO';
  if (oxigenoMgL >= 4.0) return 'ALERTA';
  return 'CRITICO';
}

export function evaluarTemperatura(temperaturaC: number): EstadoCalidadDomain {
  if (temperaturaC < -5 || temperaturaC > 60) {
    throw new BadRequestException('La temperatura debe estar entre -5 °C y 60 °C.');
  }
  if (temperaturaC >= 10 && temperaturaC <= 25) return 'OPTIMO';
  if ((temperaturaC >= 5 && temperaturaC < 10) || (temperaturaC > 25 && temperaturaC <= 30)) {
    return 'ALERTA';
  }
  return 'CRITICO';
}

export function evaluarCalidadMuestreo(input: {
  turbidezNtu: number;
  anchoMetros: number;
  profundidadMediaMetros: number;
  velocidadAguaMs: number;
  ph: number;
  oxigenoDisueltoMgL: number;
  temperaturaC: number;
}): WaterQualityEvaluation {
  const caudal = calcularCaudal(
    input.anchoMetros,
    input.profundidadMediaMetros,
    input.velocidadAguaMs,
  );
  const turbidez = evaluarTurbidez(input.turbidezNtu);
  const estadoPh = evaluarPh(input.ph);
  const estadoOxigeno = evaluarOxigenoDisuelto(input.oxigenoDisueltoMgL);
  const estadoTemperatura = evaluarTemperatura(input.temperaturaC);

  const estados: EstadoCalidadDomain[] = [
    turbidez.estado,
    estadoPh,
    estadoOxigeno,
    estadoTemperatura,
  ];

  const estadoCalidad = estados.reduce((peor, actual) =>
    SEVERITY_ORDER[actual] > SEVERITY_ORDER[peor] ? actual : peor,
  );

  return {
    clasificacionTurbidez: turbidez.clasificacion,
    areaSeccionM2: caudal.areaSeccionM2,
    caudalM3s: caudal.caudalM3s,
    estadoTurbidez: turbidez.estado,
    estadoPh,
    estadoOxigeno,
    estadoTemperatura,
    estadoCalidad,
  };
}
