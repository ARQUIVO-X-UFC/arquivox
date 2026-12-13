// TST-DSH, TST-ETP — spec.md REQ-DSH-01..05, REQ-ETP-01..08
import { describe, it, expect } from 'vitest';
import {
  METAS_3_01_11,
  progressoIndicador,
  percentualItensComOpcaoSustentavel,
  diferencaCtp,
} from '../../src/domain/metricas.js';
import { SECOES_ETP, montarConteudoEtp, nomeArquivoEtp } from '../../src/domain/etp.js';

describe('TST-DSH-01 Indicador 3.01.11', () => {
  it('metas do PLS UFC 2025-2027', () => {
    expect(METAS_3_01_11).toEqual({ linhaBase: 2, anoBase: 2024, metas: { 2025: 4, 2026: 6, 2027: 7 } });
  });

  const publicadas = [{ ano: 2025 }, { ano: 2025 }, { ano: 2026 }];

  it('realizado acumulado = linha de base + fichas publicadas até o ano', () => {
    expect(progressoIndicador({ ano: 2025, fichasPublicadas: publicadas })).toEqual({
      ano: 2025, realizado: 4, meta: 4, atingida: true,
    });
    expect(progressoIndicador({ ano: 2026, fichasPublicadas: publicadas })).toEqual({
      ano: 2026, realizado: 5, meta: 6, atingida: false,
    });
    expect(progressoIndicador({ ano: 2026, fichasPublicadas: [...publicadas, { ano: 2026 }] }).atingida).toBe(true);
  });

  it('ano fora de 2025–2027 lança RangeError', () => {
    expect(() => progressoIndicador({ ano: 2028, fichasPublicadas: [] })).toThrow(RangeError);
  });
});

describe('TST-DSH-02 métricas de escolha', () => {
  it('percentual de itens com ao menos uma oferta de IS ≥ 60 (ignora itens sem ofertas)', () => {
    const itens = [
      { ofertasAvaliadas: [{ is: { valor: 83.7 } }, { is: { valor: 10 } }] },
      { ofertasAvaliadas: [{ is: { valor: 59.9 } }] },
      { ofertasAvaliadas: [] },
    ];
    expect(percentualItensComOpcaoSustentavel(itens)).toBeCloseTo(0.5, 6);
    expect(percentualItensComOpcaoSustentavel([])).toBeNull();
  });

  it('diferença de CTP = Σ (CTP do menor preço − CTP escolhida) × quantidade', () => {
    const escolhas = [
      { quantidade: 10, ctpMenorPreco: 4768.4, ctpEscolhida: 4696.95 },
      { quantidade: 2, ctpMenorPreco: 1000, ctpEscolhida: 1100 },
    ];
    expect(diferencaCtp(escolhas)).toBeCloseTo(514.5, 2);
  });
});

const ENTRADA_ETP = {
  numero: 1,
  ano: 2026,
  usuario: { nome: 'Ana Beatriz Moura', cargo: 'Técnica em Tecnologia da Informação' },
  levantamento: { id: 'lev-1', nome: 'Laboratório de Engenharia de Software' },
  itens: [
    { id: 'i1', nome: 'Notebook corporativo', quantidade: 10, produtoId: 'notebook-corporativo' },
    { id: 'i2', nome: 'Monitor 24 polegadas', quantidade: 10, produtoId: 'monitor-24' },
  ],
  escolhas: {
    i1: { ofertaId: 'of-nb-01', preco: 4290, ctp: 4696.95, is: 83.7, fornecedor: 'Alencar Distribuidora de TI' },
    i2: { ofertaId: 'of-mn-01', preco: 899, ctp: 1012.5, is: 72, fornecedor: 'Sertão Tech Informática' },
  },
  campos: {
    numeroProcesso: '',
    justificativaNecessidade: '',
    memoriaCalculo: '',
    decisaoParcelamento: null,
  },
};

describe('TST-ETP-01 estrutura', () => {
  it('15 seções com títulos exatos; obrigatórias = 2, 5, 7, 9, 14 (art. 18, §2º)', () => {
    expect(SECOES_ETP.map((s) => s.titulo)).toEqual([
      'Informações básicas',
      'Descrição da necessidade',
      'Previsão no Plano de Contratações Anual',
      'Requisitos da contratação',
      'Estimativa das quantidades',
      'Levantamento de mercado',
      'Estimativa do valor da contratação',
      'Descrição da solução como um todo',
      'Justificativa para o parcelamento ou não da contratação',
      'Resultados pretendidos',
      'Providências a serem adotadas',
      'Contratações correlatas e/ou interdependentes',
      'Impactos ambientais e medidas mitigadoras',
      'Declaração de viabilidade',
      'Responsáveis',
    ]);
    expect(SECOES_ETP.filter((s) => s.obrigatoria).map((s) => s.id)).toEqual(['2', '5', '7', '9', '14']);
  });

  it('nome do arquivo', () => {
    expect(nomeArquivoEtp(1, 2026)).toBe('ETP_1_2026_UFC_Quixada.pdf');
  });
});

describe('TST-ETP-02 conteúdo montado', () => {
  const etp = montarConteudoEtp(ENTRADA_ETP);

  it('cabeçalho e título', () => {
    expect(etp.titulo).toBe('Estudo Técnico Preliminar nº 1/2026');
    expect(etp.cabecalho).toEqual({ instituicao: 'UNIVERSIDADE FEDERAL DO CEARÁ', unidade: 'CAMPUS QUIXADÁ' });
    expect(etp.secoes).toHaveLength(15);
  });

  it('estimativa do valor: linhas, total e total por extenso', () => {
    const s7 = etp.secoes.find((s) => s.id === '7');
    expect(s7.tabela.linhas).toEqual([
      { item: 1, descricao: 'Notebook corporativo', quantidade: 10, valorUnitario: 4290, valorTotal: 42900 },
      { item: 2, descricao: 'Monitor 24 polegadas', quantidade: 10, valorUnitario: 899, valorTotal: 8990 },
    ]);
    expect(etp.totalPrevisto).toBe(51890);
    expect(etp.totalPorExtenso).toBe('cinquenta e um mil oitocentos e noventa reais');
  });

  it('lista pendências de campos obrigatórios vazios, por seção', () => {
    expect(etp.pendencias).toEqual(['1', '2', '5', '9']);
    const completo = montarConteudoEtp({
      ...ENTRADA_ETP,
      campos: {
        numeroProcesso: '23067.000123/2026-11',
        justificativaNecessidade: 'Renovação do laboratório.',
        memoriaCalculo: '1 notebook e 1 monitor por bancada, 10 bancadas.',
        decisaoParcelamento: 'parcelar',
      },
    });
    expect(completo.pendencias).toEqual([]);
  });

  it('nunca simula assinatura', () => {
    expect(JSON.stringify(etp)).not.toMatch(/Assinou eletronicamente/i);
  });

  it('não altera a entrada', () => {
    const copia = structuredClone(ENTRADA_ETP);
    montarConteudoEtp(ENTRADA_ETP);
    expect(ENTRADA_ETP).toEqual(copia);
  });
});
