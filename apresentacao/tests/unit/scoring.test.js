// TST-RNK — spec.md REQ-IS-01..04, REQ-RNK-01..04
import { describe, it, expect } from 'vitest';
import {
  PESOS_IS_PADRAO,
  W_PADRAO,
  NOTA_NEUTRA,
  calcularIS,
  seloIS,
  notaCusto,
  notaFinal,
  validarPesos,
  avaliarOfertas,
} from '../../src/domain/scoring.js';
import {
  OFERTAS_NOTEBOOK,
  ESPERADO,
  ORDEM_POR_W,
  NOTA_FINAL_W06,
  VIDA_UTIL_NOTEBOOK,
} from '../fixtures/notebook.js';

describe('TST-IS-01 constantes', () => {
  it('pesos padrão somam 1 e seguem a spec', () => {
    expect(PESOS_IS_PADRAO).toEqual({ B1: 0.25, B2: 0.2, B3: 0.2, A7: 0.2, A1: 0.15 });
    expect(W_PADRAO).toBe(0.6);
    expect(NOTA_NEUTRA).toBe(50);
  });
});

describe('TST-IS-02 calcularIS', () => {
  it('nota máxima em todos os critérios → 100', () => {
    const r = calcularIS({ B1: 100, B2: 100, B3: 100, A7: 100, A1: 100 });
    expect(r.valor).toBeCloseTo(100, 6);
    expect(r.naoInformados).toEqual([]);
  });

  it('critério nulo vale 50 e aparece em naoInformados, na ordem B1,B2,B3,A7,A1', () => {
    const r = calcularIS({ B1: 75, B2: null, B3: null, A7: null, A1: 33 });
    expect(r.valor).toBeCloseTo(53.7, 6);
    expect(r.naoInformados).toEqual(['B2', 'B3', 'A7']);
  });
});

describe('TST-IS-03 seloIS', () => {
  it.each([[100, 'A'], [80, 'A'], [79.99, 'B'], [60, 'B'], [59.99, 'C'], [40, 'C'], [39.99, 'D'], [0, 'D']])(
    '%s → %s', (v, s) => expect(seloIS(v)).toBe(s),
  );
});

describe('TST-IS-04 validarPesos', () => {
  it('aceita pesos que somam 1 (tolerância 1e-9)', () => {
    expect(validarPesos(PESOS_IS_PADRAO)).toBe(true);
  });

  it('recusa soma diferente de 1, peso negativo ou chave faltando', () => {
    expect(validarPesos({ ...PESOS_IS_PADRAO, B1: 0.3 })).toBe(false);
    expect(validarPesos({ ...PESOS_IS_PADRAO, B1: -0.25, B2: 0.7 })).toBe(false);
    const { A1, ...semA1 } = PESOS_IS_PADRAO;
    expect(validarPesos(semA1)).toBe(false);
  });
});

describe('TST-RNK-01 notaCusto e notaFinal', () => {
  it('notaCusto = 100 × CTPmin ÷ CTP', () => {
    expect(notaCusto(4696.95, 4696.95)).toBe(100);
    expect(notaCusto(4768.4, 4696.95)).toBeCloseTo(98.5016, 3);
  });

  it('notaFinal = w × notaCusto + (1 − w) × IS', () => {
    expect(notaFinal({ notaCusto: 100, is: 83.7 }, 0.6)).toBeCloseTo(93.48, 6);
  });

  it('w fora de [0,1] lança RangeError', () => {
    expect(() => notaFinal({ notaCusto: 100, is: 50 }, 1.1)).toThrow(RangeError);
    expect(() => notaFinal({ notaCusto: 100, is: 50 }, -0.1)).toThrow(RangeError);
  });
});

describe('TST-RNK-02 avaliarOfertas (fixture notebook)', () => {
  const avaliar = (w) => avaliarOfertas(OFERTAS_NOTEBOOK, { vidaUtilAnos: VIDA_UTIL_NOTEBOOK, w });

  it('preenche ctp, is, selo, notaCusto, notaFinal e posicao', () => {
    const r = avaliar(0.6);
    for (const of of r) {
      const e = ESPERADO[of.id];
      expect(of.ctp.total).toBeCloseTo(e.ctp, 2);
      expect(of.is.valor).toBeCloseTo(e.is, 4);
      expect(of.selo).toBe(e.selo);
      expect(of.notaFinal).toBeCloseTo(NOTA_FINAL_W06[of.id], 3);
    }
    expect(r.map((o) => o.posicao)).toEqual([1, 2, 3, 4]);
  });

  it.each(Object.entries(ORDEM_POR_W))('w = %s → ordem esperada', (w, ordem) => {
    expect(avaliar(Number(w)).map((o) => o.id)).toEqual(ordem);
  });

  it('com w = 0,6 vence o distribuidor de Fortaleza; com w = 0,4 vence o fornecedor de Quixadá', () => {
    expect(avaliar(0.6)[0].fornecedorId).toBe('forn-alencar');
    expect(avaliar(0.4)[0].fornecedorId).toBe('forn-sertao');
  });

  it('não altera o array de entrada', () => {
    const copia = structuredClone(OFERTAS_NOTEBOOK);
    avaliar(0.6);
    expect(OFERTAS_NOTEBOOK).toEqual(copia);
  });

  it('desempate: menor CTP, depois menor distância, depois id', () => {
    const a = { ...OFERTAS_NOTEBOOK[0], id: 'b' };
    const b = { ...OFERTAS_NOTEBOOK[0], id: 'a' };
    const r = avaliarOfertas([a, b], { vidaUtilAnos: 5, w: 0.6 });
    expect(r.map((o) => o.id)).toEqual(['a', 'b']);
  });

  it('lista vazia → array vazio', () => {
    expect(avaliarOfertas([], { vidaUtilAnos: 5, w: 0.6 })).toEqual([]);
  });
});
