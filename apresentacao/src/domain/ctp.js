export const PARAMETROS_CTP_PADRAO = Object.freeze({
  tarifaKwh: 0.85,
  taxaManutencaoAnual: 0.04,
  custoDescarteREEE: 120,
});

function arredondarCentavos(valor) {
  return Math.round(valor * 100) / 100;
}

/**
 * Calcula o Custo Total da Posse (CTP = CA + CO + CM + CD) por unidade.
 * @param {{ preco:number, kwhAno:number|null, vidaUtilAnos:number, garantiaAnos:number, logisticaReversa:boolean|null }} entrada
 * @param {{ tarifaKwh:number, taxaManutencaoAnual:number, custoDescarteREEE:number }} [parametros]
 * @returns {{ ca:number, co:number, cm:number, cd:number, total:number, naoInformados:Array<'CO'|'CD'> }}
 */
export function calcularCTP(entrada, parametros = PARAMETROS_CTP_PADRAO) {
  if (!entrada || typeof entrada.preco !== 'number' || !Number.isFinite(entrada.preco) || entrada.preco <= 0) {
    throw new RangeError('Preço unitário deve ser um número maior que zero.');
  }

  const naoInformados = [];
  const ca = arredondarCentavos(entrada.preco);

  let co = 0;
  if (entrada.kwhAno === null || entrada.kwhAno === undefined) {
    naoInformados.push('CO');
  } else {
    co = arredondarCentavos(entrada.kwhAno * parametros.tarifaKwh * entrada.vidaUtilAnos);
  }

  const anosSemGarantia = Math.max(0, entrada.vidaUtilAnos - (entrada.garantiaAnos ?? 0));
  const cm = arredondarCentavos(entrada.preco * parametros.taxaManutencaoAnual * anosSemGarantia);

  let cd = 0;
  if (entrada.logisticaReversa !== true) {
    cd = arredondarCentavos(parametros.custoDescarteREEE);
    if (entrada.logisticaReversa === null || entrada.logisticaReversa === undefined) {
      naoInformados.push('CD');
    }
  }

  const total = arredondarCentavos(ca + co + cm + cd);
  return { ca, co, cm, cd, total, naoInformados };
}
