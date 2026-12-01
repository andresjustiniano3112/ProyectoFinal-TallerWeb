import { BadRequestException } from '@nestjs/common';
import {
  calcularCaudal,
  evaluarCalidadMuestreo,
  evaluarOxigenoDisuelto,
  evaluarPh,
  evaluarTemperatura,
  evaluarTurbidez,
} from './water-quality.domain';

describe('WaterQualityDomain (Reglas de Negocio Puras)', () => {
  describe('calcularCaudal (Q = A × V)', () => {
    it('calcula correctamente el ejemplo del documento (5m × 1.5m × 0.8m/s = 6 m³/s)', () => {
      const resultado = calcularCaudal(5, 1.5, 0.8);
      expect(resultado.areaSeccionM2).toBe(7.5);
      expect(resultado.caudalM3s).toBe(6);
    });

    it('lanza error si ancho, profundidad o velocidad son <= 0', () => {
      expect(() => calcularCaudal(0, 1.5, 0.8)).toThrow(BadRequestException);
      expect(() => calcularCaudal(5, -1, 0.8)).toThrow(BadRequestException);
      expect(() => calcularCaudal(5, 1.5, 0)).toThrow(BadRequestException);
    });
  });

  describe('evaluarTurbidez (5 rangos del documento)', () => {
    it('clasifica < 1 NTU como muy clara / OPTIMO', () => {
      const res = evaluarTurbidez(0.6);
      expect(res.clasificacion).toContain('muy clara');
      expect(res.estado).toBe('OPTIMO');
    });

    it('clasifica 1 - 5 NTU como clara / BUENO', () => {
      expect(evaluarTurbidez(1).estado).toBe('BUENO');
      expect(evaluarTurbidez(5).clasificacion).toContain('consumo humano');
    });

    it('clasifica 5 - 10 NTU como ligeramente turbia / ALERTA', () => {
      const res = evaluarTurbidez(8.5);
      expect(res.clasificacion).toContain('ligeramente turbia');
      expect(res.estado).toBe('ALERTA');
    });

    it('clasifica 10 - 50 NTU como turbia / ALERTA', () => {
      const res = evaluarTurbidez(35);
      expect(res.clasificacion).toContain('Agua turbia');
      expect(res.estado).toBe('ALERTA');
    });

    it('clasifica > 50 NTU como muy turbia / CRITICO', () => {
      const res = evaluarTurbidez(50.5);
      expect(res.clasificacion).toContain('muy turbia');
      expect(res.estado).toBe('CRITICO');
    });

    it('rechaza turbidez negativa', () => {
      expect(() => evaluarTurbidez(-0.1)).toThrow(BadRequestException);
    });
  });

  describe('Parámetros de investigación (pH, Oxígeno Disuelto, Temperatura)', () => {
    it('evalúa pH dentro y fuera del rango saludable', () => {
      expect(evaluarPh(7.2)).toBe('OPTIMO');
      expect(evaluarPh(6.2)).toBe('ALERTA');
      expect(evaluarPh(4.5)).toBe('CRITICO');
      expect(() => evaluarPh(15)).toThrow(BadRequestException);
    });

    it('evalúa oxígeno disuelto correctamente', () => {
      expect(evaluarOxigenoDisuelto(8.2)).toBe('OPTIMO');
      expect(evaluarOxigenoDisuelto(6.3)).toBe('BUENO');
      expect(evaluarOxigenoDisuelto(4.8)).toBe('ALERTA');
      expect(evaluarOxigenoDisuelto(2.5)).toBe('CRITICO');
    });

    it('evalúa temperatura correctamente', () => {
      expect(evaluarTemperatura(18)).toBe('OPTIMO');
      expect(evaluarTemperatura(28)).toBe('ALERTA');
      expect(evaluarTemperatura(34)).toBe('CRITICO');
    });
  });

  describe('evaluarCalidadMuestreo (Estado global)', () => {
    it('retorna OPTIMO cuando todos los parámetros son óptimos', () => {
      const res = evaluarCalidadMuestreo({
        turbidezNtu: 0.8,
        anchoMetros: 5,
        profundidadMediaMetros: 1.5,
        velocidadAguaMs: 0.8,
        ph: 7.4,
        oxigenoDisueltoMgL: 8.5,
        temperaturaC: 19,
      });
      expect(res.estadoCalidad).toBe('OPTIMO');
      expect(res.caudalM3s).toBe(6);
    });

    it('toma la peor severidad (CRITICO) si un solo parámetro es crítico', () => {
      const res = evaluarCalidadMuestreo({
        turbidezNtu: 2.0,
        anchoMetros: 4,
        profundidadMediaMetros: 1,
        velocidadAguaMs: 0.5,
        ph: 7.1,
        oxigenoDisueltoMgL: 2.8, // CRITICO
        temperaturaC: 20,
      });
      expect(res.estadoCalidad).toBe('CRITICO');
    });
  });
});
