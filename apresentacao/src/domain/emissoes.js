export const FATOR_EMISSAO_PADRAO = 0.1;

/**
 * Estima as emissões de CO2e (em kg) do frete rodoviário: km × toneladas × fator.
 * @param {{ distanciaKm:number|null, pesoKg:number|null, quantidade:number|null }} entrada
 * @param {number} [fator]
 * @returns {number|null}
 */
export function co2eFrete({ distanciaKm, pesoKg, quantidade }, fator = FATOR_EMISSAO_PADRAO) {
  if (distanciaKm === null || distanciaKm === undefined || pesoKg === null || pesoKg === undefined || quantidade === null || quantidade === undefined) {
    return null;
  }
  const toneladas = (pesoKg * quantidade) / 1000;
  return distanciaKm * toneladas * fator;
}
