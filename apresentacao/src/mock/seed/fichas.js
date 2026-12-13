const criteriosPadrao = (overrides = {}) => ({
  A2: 'B',
  A3: 'A',
  A4: 'B',
  A5: 'B',
  A6: 'A',
  B4: 'A',
  B5: 'A',
  ...overrides,
});

export const FICHAS_SEED = [
  { produtoId: 'notebook-corporativo', status: 'sugestao', publicadaEm: null, criterios: criteriosPadrao() },
  { produtoId: 'desktop-corporativo', status: 'sugestao', publicadaEm: null, criterios: criteriosPadrao() },
  { produtoId: 'monitor-24', status: 'publicada', publicadaEm: '2025-06-10', criterios: criteriosPadrao({ A4: 'B', A5: 'A' }) },
  { produtoId: 'multifuncional-laser', status: 'sugestao', publicadaEm: null, criterios: criteriosPadrao({ A5: 'C', A6: 'B' }) },
  { produtoId: 'nobreak-1500', status: 'sugestao', publicadaEm: null, criterios: criteriosPadrao({ A6: 'C', A5: 'B' }) },
  { produtoId: 'switch-24p', status: 'publicada', publicadaEm: '2026-03-02', criterios: criteriosPadrao({ A4: 'B', A5: 'A' }) },
  { produtoId: 'access-point-wifi6', status: 'sugestao', publicadaEm: null, criterios: criteriosPadrao({ A5: 'A' }) },
  { produtoId: 'projetor-3lcd', status: 'publicada', publicadaEm: '2025-09-01', criterios: criteriosPadrao({ A5: 'B', A6: 'B' }) },
  { produtoId: 'kit-teclado-mouse', status: 'sugestao', publicadaEm: null, criterios: criteriosPadrao({ A4: 'C', A6: 'B', B4: 'B' }) },
  { produtoId: 'webcam-fullhd', status: 'sugestao', publicadaEm: null, criterios: criteriosPadrao({ A4: 'C', B4: 'B' }) },
];
