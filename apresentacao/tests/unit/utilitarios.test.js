// TST-FMT, TST-EXT, TST-EMI — spec.md NFR-11, REQ-ETP-07, REQ-DSH-06
import { describe, it, expect } from 'vitest';
import { formatarMoeda, formatarNumero, formatarPercentual, parsePreco } from '../../src/domain/format.js';
import { valorPorExtenso } from '../../src/domain/extenso.js';
import { co2eFrete, FATOR_EMISSAO_PADRAO } from '../../src/domain/emissoes.js';

describe('TST-FMT-01 formatação pt-BR (espaço comum, nunca U+00A0)', () => {
  it.each([
    [4696.95, 'R$ 4.696,95'],
    [0, 'R$ 0,00'],
    [216000, 'R$ 216.000,00'],
    [1234567.891, 'R$ 1.234.567,89'],
  ])('formatarMoeda(%s) → %s', (v, s) => {
    expect(formatarMoeda(v)).toBe(s);
    expect(formatarMoeda(v)).not.toMatch(/ /);
  });

  it('formatarNumero e formatarPercentual', () => {
    expect(formatarNumero(83.7, 1)).toBe('83,7');
    expect(formatarNumero(9.375, 1)).toBe('9,4');
    expect(formatarPercentual(0.625)).toBe('62,5%');
    expect(formatarPercentual(1)).toBe('100%');
  });
});

describe('TST-FMT-02 parsePreco (corrige o bug do frontend atual)', () => {
  it.each([
    ['R$ 1.234.567,89', 1234567.89],
    ['R$ 4.290,00', 4290],
    ['4.290', 4290],
    ['899,90', 899.9],
    [3890, 3890],
  ])('%s → %s', (entrada, saida) => {
    expect(parsePreco(entrada)).toBeCloseTo(saida, 2);
  });

  it.each([['abc'], [''], [null], [undefined], [Number.NaN]])('%s → null', (entrada) => {
    expect(parsePreco(entrada)).toBeNull();
  });
});

describe('TST-EXT-01 valorPorExtenso', () => {
  it.each([
    [0, 'zero reais'],
    [0.01, 'um centavo'],
    [0.5, 'cinquenta centavos'],
    [1, 'um real'],
    [2, 'dois reais'],
    [100, 'cem reais'],
    [101, 'cento e um reais'],
    [1000, 'mil reais'],
    [1001, 'mil e um reais'],
    [1500.5, 'mil e quinhentos reais e cinquenta centavos'],
    [4696.95, 'quatro mil seiscentos e noventa e seis reais e noventa e cinco centavos'],
    [9000, 'nove mil reais'],
    [51890, 'cinquenta e um mil oitocentos e noventa reais'],
    [216000, 'duzentos e dezesseis mil reais'],
    [1000000, 'um milhão de reais'],
    [2500000, 'dois milhões e quinhentos mil reais'],
    [1234567.89, 'um milhão duzentos e trinta e quatro mil quinhentos e sessenta e sete reais e oitenta e nove centavos'],
  ])('%s → %s', (v, s) => expect(valorPorExtenso(v)).toBe(s));

  it('fora de [0; 999.999.999,99] lança RangeError', () => {
    expect(() => valorPorExtenso(-1)).toThrow(RangeError);
    expect(() => valorPorExtenso(1e9)).toThrow(RangeError);
  });
});

describe('TST-EMI-01 co2eFrete', () => {
  it('kg CO2e = km × toneladas × fator', () => {
    expect(FATOR_EMISSAO_PADRAO).toBe(0.1);
    expect(co2eFrete({ distanciaKm: 165, pesoKg: 2, quantidade: 10 })).toBeCloseTo(0.33, 6);
    expect(co2eFrete({ distanciaKm: 2900, pesoKg: 2, quantidade: 10 }, 0.2)).toBeCloseTo(11.6, 6);
  });

  it('distância ou peso ausente → null', () => {
    expect(co2eFrete({ distanciaKm: null, pesoKg: 2, quantidade: 1 })).toBeNull();
    expect(co2eFrete({ distanciaKm: 10, pesoKg: null, quantidade: 1 })).toBeNull();
  });
});
