import { describe, expect, it } from 'vitest';
import { ACCION, ESTADOS, TRANSICIONES, etiquetaEstado } from './estados';

describe('máquina de estados del trámite (espejo del backend)', () => {
  it('RESUELTO y RECHAZADO son estados finales', () => {
    expect(TRANSICIONES.RESUELTO).toEqual([]);
    expect(TRANSICIONES.RECHAZADO).toEqual([]);
  });

  it('un trámite INGRESADO solo puede ser admitido o rechazado', () => {
    expect(TRANSICIONES.INGRESADO).toEqual(['ADMITIDO', 'RECHAZADO']);
  });

  it('no se puede llegar a EN_TERRENO sin pasar por ADMITIDO y EN_GESTION', () => {
    const origenes = ESTADOS.filter((e) => TRANSICIONES[e].includes('EN_TERRENO'));
    expect(origenes).toEqual(['EN_GESTION']);
    expect(ESTADOS.filter((e) => TRANSICIONES[e].includes('EN_GESTION'))).toEqual(['ADMITIDO']);
  });

  it('todo estado activo puede rechazarse', () => {
    for (const e of ESTADOS.filter((x) => TRANSICIONES[x].length > 0)) {
      expect(TRANSICIONES[e]).toContain('RECHAZADO');
    }
  });

  it('cada transición ofrecida tiene texto de acción', () => {
    for (const e of ESTADOS) {
      for (const siguiente of TRANSICIONES[e]) {
        expect(ACCION[siguiente].length).toBeGreaterThan(0);
      }
    }
  });

  it('etiquetaEstado traduce y tolera estados desconocidos', () => {
    expect(etiquetaEstado('EN_GESTION')).toBe('En gestión');
    expect(etiquetaEstado('OTRO')).toBe('OTRO');
  });
});
