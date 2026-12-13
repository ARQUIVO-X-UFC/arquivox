// Fixture canônica do produto "notebook-corporativo" (spec.md §8.4, SEED-NB-01..04).
// Os valores esperados foram calculados com PARAMETROS_CTP_PADRAO e PESOS_IS_PADRAO.
// NÃO altere estes números sem alterar spec.md e o seed: eles são o contrato.

export const VIDA_UTIL_NOTEBOOK = 5;
export const KWH_MIN_NOTEBOOK = 15;

export const OFERTAS_NOTEBOOK = [
  {
    id: 'of-nb-01',
    fornecedorId: 'forn-alencar',
    modelo: 'Vertex Pro 14',
    preco: 4290,
    kwhAno: 15,
    garantiaAnos: 3,
    logisticaReversa: true,
    distanciaKm: 165,
    selos: { epeat: 'gold', energyStar: true },
    origem: 'BR',
  },
  {
    id: 'of-nb-02',
    fornecedorId: 'forn-megahub',
    modelo: 'Kairo Book 14',
    preco: 3890,
    kwhAno: 32,
    garantiaAnos: 1,
    logisticaReversa: false,
    distanciaKm: 2900,
    selos: { epeat: null, energyStar: false },
    origem: 'EXT',
  },
  {
    id: 'of-nb-03',
    fornecedorId: 'forn-sertao',
    modelo: 'Vertex Pro 14',
    preco: 4490,
    kwhAno: 15,
    garantiaAnos: 3,
    logisticaReversa: true,
    distanciaKm: 5,
    selos: { epeat: 'gold', energyStar: true },
    origem: 'BR',
  },
  {
    id: 'of-nb-04',
    fornecedorId: 'forn-fortalbyte',
    modelo: 'Nordtech Note 14',
    preco: 4150,
    kwhAno: null,
    garantiaAnos: 1,
    logisticaReversa: null,
    distanciaKm: 165,
    selos: null,
    origem: 'BR',
  },
];

export const ESPERADO = {
  'of-nb-01': { co: 63.75, cm: 343.2, cd: 0, ctp: 4696.95, is: 83.7, selo: 'A' },
  'of-nb-02': { co: 136, cm: 622.4, cd: 120, ctp: 4768.4, is: 9.375, selo: 'D' },
  'of-nb-03': { co: 63.75, cm: 359.2, cd: 0, ctp: 4912.95, is: 89.95, selo: 'A' },
  'of-nb-04': { co: 0, cm: 664, cd: 120, ctp: 4934, is: 53.7, selo: 'C' },
};

// Ordem do ranking por peso de custo w (spec.md REQ-RNK-03, AC-RNK-02/03).
export const ORDEM_POR_W = {
  0.6: ['of-nb-01', 'of-nb-03', 'of-nb-04', 'of-nb-02'],
  0.4: ['of-nb-03', 'of-nb-01', 'of-nb-04', 'of-nb-02'],
  1: ['of-nb-01', 'of-nb-02', 'of-nb-03', 'of-nb-04'],
  0: ['of-nb-03', 'of-nb-01', 'of-nb-04', 'of-nb-02'],
};

export const NOTA_FINAL_W06 = {
  'of-nb-01': 93.48,
  'of-nb-03': 93.3421,
  'of-nb-04': 78.5973,
  'of-nb-02': 62.851,
};
