/**
 * Critério B1: nota pela distância rodoviária até o campus (km).
 * @param {number|null|undefined} km
 * @returns {number|null}
 */
export function notaDistancia(km) {
  if (km === null || km === undefined) return null;
  if (typeof km !== 'number' || !Number.isFinite(km) || km < 0) {
    throw new RangeError('Distância deve ser um número não negativo e finito.');
  }
  if (km <= 50) return 100;
  if (km <= 250) return 75;
  if (km <= 1000) return 50;
  if (km <= 2000) return 25;
  return 0;
}

const PONTOS_EPEAT = { gold: 60, silver: 45, bronze: 30 };

/**
 * Critério B2: nota por selos ambientais (EPEAT + ENERGY STAR).
 * @param {{ epeat: 'gold'|'silver'|'bronze'|null, energyStar: boolean }|null|undefined} selos
 * @returns {number|null}
 */
export function notaSelos(selos) {
  if (selos === null || selos === undefined) return null;
  const epeat = PONTOS_EPEAT[selos.epeat] ?? 0;
  const energyStar = selos.energyStar ? 40 : 0;
  return Math.min(100, epeat + energyStar);
}

/**
 * Critério B3: nota de eficiência energética relativa ao menor consumo da categoria.
 * @param {number|null|undefined} kwhAno
 * @param {number|null|undefined} kwhMinCategoria
 * @returns {number|null}
 */
export function notaEficiencia(kwhAno, kwhMinCategoria) {
  if (kwhAno === null || kwhAno === undefined || kwhMinCategoria === null || kwhMinCategoria === undefined) {
    return null;
  }
  if (kwhAno <= 0) return null;
  return Math.min(100, (100 * kwhMinCategoria) / kwhAno);
}

/**
 * Critério A7: nota por logística reversa / descarte de REEE.
 * @param {boolean|null|undefined} valor
 * @returns {number|null}
 */
export function notaLogisticaReversa(valor) {
  if (valor === true) return 100;
  if (valor === false) return 0;
  return null;
}

const PONTOS_ORIGEM = { CE: 100, NE: 67, BR: 33, EXT: 0 };

/**
 * Critério A1: nota pela origem da produção.
 * @param {'CE'|'NE'|'BR'|'EXT'|string|null|undefined} origem
 * @returns {number|null}
 */
export function notaOrigem(origem) {
  if (typeof origem !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(PONTOS_ORIGEM, origem) ? PONTOS_ORIGEM[origem] : null;
}

/**
 * Menor consumo anual (kWh/ano) entre as ofertas que informam o dado.
 * @param {Array<{ kwhAno: number|null|undefined }>} ofertas
 * @returns {number|null}
 */
export function kwhMinimo(ofertas) {
  const validos = ofertas
    .map((o) => o.kwhAno)
    .filter((v) => typeof v === 'number' && Number.isFinite(v) && v > 0);
  if (validos.length === 0) return null;
  return Math.min(...validos);
}

/**
 * Calcula as 5 notas de sustentabilidade de uma oferta.
 * @param {{ distanciaKm:number|null, selos:any, kwhAno:number|null, logisticaReversa:boolean|null, origem:string|null }} oferta
 * @param {number|null} kwhMinCategoria
 * @returns {{ B1:number|null, B2:number|null, B3:number|null, A7:number|null, A1:number|null }}
 */
export function notasDaOferta(oferta, kwhMinCategoria) {
  return {
    B1: notaDistancia(oferta.distanciaKm),
    B2: notaSelos(oferta.selos),
    B3: notaEficiencia(oferta.kwhAno, kwhMinCategoria),
    A7: notaLogisticaReversa(oferta.logisticaReversa),
    A1: notaOrigem(oferta.origem),
  };
}
