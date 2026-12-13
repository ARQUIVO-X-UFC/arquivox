// TST-CTP — spec.md REQ-CTP-01..05
import { describe, it, expect } from 'vitest';
import { calcularCTP, PARAMETROS_CTP_PADRAO } from '../../src/domain/ctp.js';
import { OFERTAS_NOTEBOOK, ESPERADO, VIDA_UTIL_NOTEBOOK } from '../fixtures/notebook.js';

describe('TST-CTP-01 parâmetros padrão', () => {
  it('são os da spec', () => {
    expect(PARAMETROS_CTP_PADRAO).toEqual({
      tarifaKwh: 0.85,
      taxaManutencaoAnual: 0.04,
      custoDescarteREEE: 120,
    });
  });

  it('é imutável', () => {
    expect(Object.isFrozen(PARAMETROS_CTP_PADRAO)).toBe(true);
  });
});

describe('TST-CTP-02 CTP = CA + CO + CM + CD (fixture notebook)', () => {
  it.each(OFERTAS_NOTEBOOK.map((o) => [o.id, o]))('%s', (id, of) => {
    const r = calcularCTP({ ...of, vidaUtilAnos: VIDA_UTIL_NOTEBOOK });
    const e = ESPERADO[id];
    expect(r.ca).toBe(of.preco);
    expect(r.co).toBeCloseTo(e.co, 2);
    expect(r.cm).toBeCloseTo(e.cm, 2);
    expect(r.cd).toBe(e.cd);
    expect(r.total).toBeCloseTo(e.ctp, 2);
  });
});

describe('TST-CTP-03 casos de borda', () => {
  const base = { preco: 1000, kwhAno: 10, vidaUtilAnos: 5, garantiaAnos: 1, logisticaReversa: true };

  it('garantia maior que a vida útil não gera CM negativo', () => {
    expect(calcularCTP({ ...base, garantiaAnos: 8 }).cm).toBe(0);
  });

  it('consumo ausente → CO = 0 e "CO" listado em naoInformados', () => {
    const r = calcularCTP({ ...base, kwhAno: null });
    expect(r.co).toBe(0);
    expect(r.naoInformados).toContain('CO');
  });

  it('logística reversa ausente é tratada como "não" (cobra descarte) e listada', () => {
    const r = calcularCTP({ ...base, logisticaReversa: null });
    expect(r.cd).toBe(120);
    expect(r.naoInformados).toContain('CD');
  });

  it('aceita parâmetros personalizados', () => {
    const r = calcularCTP(base, { tarifaKwh: 1, taxaManutencaoAnual: 0, custoDescarteREEE: 50 });
    expect(r.co).toBe(50);
    expect(r.cm).toBe(0);
  });

  it('arredonda cada componente para centavos', () => {
    const r = calcularCTP({ ...base, preco: 999.99, kwhAno: 3.333 });
    expect(Number.isInteger(Math.round(r.co * 100))).toBe(true);
    expect(r.co).toBe(14.17);
  });

  it('rejeita preço inválido', () => {
    expect(() => calcularCTP({ ...base, preco: 0 })).toThrow(RangeError);
    expect(() => calcularCTP({ ...base, preco: -10 })).toThrow(RangeError);
  });
});
