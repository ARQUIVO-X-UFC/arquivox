// TST-CRI — spec.md REQ-CRI-01..06
import { describe, it, expect } from 'vitest';
import {
  notaDistancia,
  notaSelos,
  notaEficiencia,
  notaLogisticaReversa,
  notaOrigem,
  notasDaOferta,
  kwhMinimo,
} from '../../src/domain/criterios.js';
import { OFERTAS_NOTEBOOK, KWH_MIN_NOTEBOOK } from '../fixtures/notebook.js';

describe('TST-CRI-01 notaDistancia (B1) — faixas com limite superior inclusivo', () => {
  it.each([
    [0, 100], [50, 100], [50.1, 75], [250, 75], [250.1, 50],
    [1000, 50], [1000.1, 25], [2000, 25], [2000.1, 0], [2900, 0],
  ])('%s km → %s', (km, nota) => {
    expect(notaDistancia(km)).toBe(nota);
  });

  it('retorna null para distância ausente', () => {
    expect(notaDistancia(null)).toBeNull();
    expect(notaDistancia(undefined)).toBeNull();
  });

  it('lança RangeError para distância negativa ou não finita', () => {
    expect(() => notaDistancia(-1)).toThrow(RangeError);
    expect(() => notaDistancia(Number.NaN)).toThrow(RangeError);
  });
});

describe('TST-CRI-02 notaSelos (B2)', () => {
  it.each([
    [{ epeat: 'gold', energyStar: true }, 100],
    [{ epeat: 'gold', energyStar: false }, 60],
    [{ epeat: 'silver', energyStar: true }, 85],
    [{ epeat: 'silver', energyStar: false }, 45],
    [{ epeat: 'bronze', energyStar: true }, 70],
    [{ epeat: 'bronze', energyStar: false }, 30],
    [{ epeat: null, energyStar: true }, 40],
    [{ epeat: null, energyStar: false }, 0],
  ])('%j → %s', (selos, nota) => {
    expect(notaSelos(selos)).toBe(nota);
  });

  it('retorna null quando selos não foram informados', () => {
    expect(notaSelos(null)).toBeNull();
    expect(notaSelos(undefined)).toBeNull();
  });
});

describe('TST-CRI-03 notaEficiencia (B3)', () => {
  it('é 100 × (mínimo da categoria ÷ consumo da oferta)', () => {
    expect(notaEficiencia(15, 15)).toBe(100);
    expect(notaEficiencia(32, 15)).toBeCloseTo(46.875, 6);
  });

  it('nunca passa de 100', () => {
    expect(notaEficiencia(10, 15)).toBe(100);
  });

  it('retorna null sem consumo informado', () => {
    expect(notaEficiencia(null, 15)).toBeNull();
  });

  it('kwhMinimo ignora consumos nulos', () => {
    expect(kwhMinimo(OFERTAS_NOTEBOOK)).toBe(KWH_MIN_NOTEBOOK);
    expect(kwhMinimo([{ kwhAno: null }])).toBeNull();
  });
});

describe('TST-CRI-04 notaLogisticaReversa (A7) e notaOrigem (A1)', () => {
  it('A7: true → 100, false → 0, null → null', () => {
    expect(notaLogisticaReversa(true)).toBe(100);
    expect(notaLogisticaReversa(false)).toBe(0);
    expect(notaLogisticaReversa(null)).toBeNull();
  });

  it.each([['CE', 100], ['NE', 67], ['BR', 33], ['EXT', 0]])('A1: %s → %s', (o, n) => {
    expect(notaOrigem(o)).toBe(n);
  });

  it('A1: valor desconhecido ou ausente → null', () => {
    expect(notaOrigem(null)).toBeNull();
    expect(notaOrigem('XX')).toBeNull();
  });
});

describe('TST-CRI-05 notasDaOferta', () => {
  it('monta as 5 notas da oferta of-nb-04, com nulos onde falta dado', () => {
    const of = OFERTAS_NOTEBOOK.find((o) => o.id === 'of-nb-04');
    expect(notasDaOferta(of, KWH_MIN_NOTEBOOK)).toEqual({
      B1: 75, B2: null, B3: null, A7: null, A1: 33,
    });
  });
});
