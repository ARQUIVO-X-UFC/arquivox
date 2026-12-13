export const METAS_3_01_11 = Object.freeze({
  linhaBase: 2,
  anoBase: 2024,
  metas: Object.freeze({ 2025: 4, 2026: 6, 2027: 7 }),
});

/**
 * Calcula o progresso acumulado do Indicador 3.01.11 do PLS UFC para um ano entre 2025 e 2027.
 * @param {{ ano:number, fichasPublicadas:Array<{ ano:number }> }} entrada
 * @returns {{ ano:number, realizado:number, meta:number, atingida:boolean }}
 */
export function progressoIndicador({ ano, fichasPublicadas }) {
  if (!Object.prototype.hasOwnProperty.call(METAS_3_01_11.metas, ano)) {
    throw new RangeError('Ano deve estar entre 2025 e 2027.');
  }
  const publicadasAteAno = (fichasPublicadas ?? []).filter((f) => f.ano <= ano).length;
  const realizado = METAS_3_01_11.linhaBase + publicadasAteAno;
  const meta = METAS_3_01_11.metas[ano];
  return {
    ano,
    realizado,
    meta,
    atingida: realizado >= meta,
  };
}

/**
 * Percentual (0..1) de itens com ao menos uma oferta de IS >= 60.
 * @param {Array<{ ofertasAvaliadas?:Array<{ is?:{ valor:number } }> }>} itens
 * @returns {number|null}
 */
export function percentualItensComOpcaoSustentavel(itens) {
  const comOfertas = (itens ?? []).filter((i) => Array.isArray(i.ofertasAvaliadas) && i.ofertasAvaliadas.length > 0);
  if (comOfertas.length === 0) return null;
  const sustentaveis = comOfertas.filter((i) => i.ofertasAvaliadas.some((o) => (o.is?.valor ?? 0) >= 60));
  return sustentaveis.length / comOfertas.length;
}

/**
 * Diferença acumulada de CTP: Σ (ctpMenorPreco − ctpEscolhida) × quantidade.
 * @param {Array<{ quantidade:number, ctpMenorPreco:number, ctpEscolhida:number }>} escolhas
 * @returns {number}
 */
export function diferencaCtp(escolhas) {
  return (escolhas ?? []).reduce(
    (acc, e) => acc + (e.ctpMenorPreco - e.ctpEscolhida) * e.quantidade,
    0,
  );
}
