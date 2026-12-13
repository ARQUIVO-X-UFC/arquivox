/**
 * Formata um valor numérico como moeda brasileira (ex.: 'R$ 4.696,95') usando espaço comum.
 * @param {number} valor
 * @returns {string}
 */
export function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
    .format(valor)
    .replace(/[\u00A0\u202F]/g, ' ');
}

/**
 * Formata um número no padrão pt-BR com quantidade fixa de casas decimais.
 * @param {number} valor
 * @param {number} [casas=1]
 * @returns {string}
 */
export function formatarNumero(valor, casas = 1) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  })
    .format(valor)
    .replace(/[\u00A0\u202F]/g, ' ');
}

/**
 * Formata uma fração (0..1) como percentual pt-BR (ex.: 0.625 -> '62,5%').
 * @param {number} fracao
 * @returns {string}
 */
export function formatarPercentual(fracao) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })
    .format(fracao)
    .replace(/[\u00A0\u202F]/g, ' ');
}

/**
 * Converte string monetária pt-BR ou número para número finito, ou null se inválido.
 * @param {string|number|null|undefined} entrada
 * @returns {number|null}
 */
export function parsePreco(entrada) {
  if (typeof entrada === 'number') {
    return Number.isFinite(entrada) ? entrada : null;
  }
  if (typeof entrada !== 'string') return null;

  const limpo = entrada.replace(/R\$/g, '').replace(/\s+/g, '').trim();
  if (!limpo) return null;

  let normalizado = limpo;
  if (normalizado.includes(',')) {
    normalizado = normalizado.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(normalizado)) {
    normalizado = normalizado.replace(/\./g, '');
  }

  if (!/^-?\d+(\.\d+)?$/.test(normalizado)) return null;
  const num = Number(normalizado);
  return Number.isFinite(num) ? num : null;
}
