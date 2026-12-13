import { kwhMinimo, notasDaOferta } from './criterios.js';
import { calcularCTP, PARAMETROS_CTP_PADRAO } from './ctp.js';

export const PESOS_IS_PADRAO = Object.freeze({
  B1: 0.25,
  B2: 0.2,
  B3: 0.2,
  A7: 0.2,
  A1: 0.15,
});

export const W_PADRAO = 0.6;
export const NOTA_NEUTRA = 50;

const ORDEM_CRITERIOS = ['B1', 'B2', 'B3', 'A7', 'A1'];

/**
 * Calcula o Índice de Sustentabilidade (0 a 100) a partir das 5 notas de oferta.
 * Critérios ausentes recebem NOTA_NEUTRA (50) e são listados em naoInformados.
 * @param {{ B1:number|null, B2:number|null, B3:number|null, A7:number|null, A1:number|null }} notas
 * @param {typeof PESOS_IS_PADRAO} [pesos]
 * @returns {{ valor:number, naoInformados:string[] }}
 */
export function calcularIS(notas, pesos = PESOS_IS_PADRAO) {
  let valor = 0;
  const naoInformados = [];

  for (const criterio of ORDEM_CRITERIOS) {
    const nota = notas?.[criterio];
    const peso = pesos[criterio];
    if (nota === null || nota === undefined) {
      naoInformados.push(criterio);
      valor += peso * NOTA_NEUTRA;
    } else {
      valor += peso * nota;
    }
  }

  return { valor, naoInformados };
}

/**
 * Converte o valor numérico do IS em selo A/B/C/D.
 * @param {number} valor
 * @returns {'A'|'B'|'C'|'D'}
 */
export function seloIS(valor) {
  if (valor >= 80) return 'A';
  if (valor >= 60) return 'B';
  if (valor >= 40) return 'C';
  return 'D';
}

/**
 * Calcula a nota de custo relativa ao menor CTP do item.
 * @param {number} ctp
 * @param {number} ctpMin
 * @returns {number}
 */
export function notaCusto(ctp, ctpMin) {
  return (100 * ctpMin) / ctp;
}

/**
 * Calcula a nota final ponderada pelo peso de custo w em [0, 1].
 * @param {{ notaCusto:number, is:number }} entrada
 * @param {number} w
 * @returns {number}
 */
export function notaFinal({ notaCusto: nc, is }, w) {
  if (typeof w !== 'number' || !Number.isFinite(w) || w < 0 || w > 1) {
    throw new RangeError('Peso w deve estar entre 0 e 1.');
  }
  return w * nc + (1 - w) * is;
}

/**
 * Valida se o objeto de pesos contém as 5 chaves não negativas com soma 1 (±1e-9).
 * @param {Record<string, number>} pesos
 * @returns {boolean}
 */
export function validarPesos(pesos) {
  if (!pesos || typeof pesos !== 'object') return false;
  let soma = 0;
  for (const criterio of ORDEM_CRITERIOS) {
    const v = pesos[criterio];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return false;
    soma += v;
  }
  return Math.abs(soma - 1) <= 1e-9;
}

/**
 * Avalia, ranqueia e posiciona todas as ofertas de um item sem alterar o array de entrada.
 * @param {Array<any>} ofertas
 * @param {{ vidaUtilAnos:number, w?:number, pesos?:typeof PESOS_IS_PADRAO, parametros?:typeof PARAMETROS_CTP_PADRAO }} opcoes
 * @returns {Array<any>}
 */
export function avaliarOfertas(
  ofertas,
  { vidaUtilAnos, w = W_PADRAO, pesos = PESOS_IS_PADRAO, parametros = PARAMETROS_CTP_PADRAO },
) {
  if (!ofertas || ofertas.length === 0) return [];
  if (typeof w !== 'number' || !Number.isFinite(w) || w < 0 || w > 1) {
    throw new RangeError('Peso w deve estar entre 0 e 1.');
  }

  const kwhMin = kwhMinimo(ofertas);

  const parciais = ofertas.map((oferta) => {
    const ctp = calcularCTP({ ...oferta, vidaUtilAnos }, parametros);
    const notas = notasDaOferta(oferta, kwhMin);
    const is = calcularIS(notas, pesos);
    const selo = seloIS(is.valor);
    return { ...oferta, ctp, notas, is, selo };
  });

  const ctpMin = Math.min(...parciais.map((p) => p.ctp.total));

  const avaliadas = parciais.map((p) => {
    const nc = notaCusto(p.ctp.total, ctpMin);
    const nf = notaFinal({ notaCusto: nc, is: p.is.valor }, w);
    return {
      ...p,
      notaCusto: nc,
      notaFinal: nf,
    };
  });

  avaliadas.sort((a, b) => {
    if (Math.abs(b.notaFinal - a.notaFinal) > 1e-12) {
      return b.notaFinal - a.notaFinal;
    }
    if (a.ctp.total !== b.ctp.total) {
      return a.ctp.total - b.ctp.total;
    }
    const distA = a.distanciaKm ?? Number.POSITIVE_INFINITY;
    const distB = b.distanciaKm ?? Number.POSITIVE_INFINITY;
    if (distA !== distB) {
      return distA - distB;
    }
    return String(a.id).localeCompare(String(b.id));
  });

  return avaliadas.map((item, idx) => ({
    ...item,
    posicao: idx + 1,
  }));
}
