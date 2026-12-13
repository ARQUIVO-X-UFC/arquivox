import { valorPorExtenso } from './extenso.js';
import { formatarMoeda } from './format.js';

export const SECOES_ETP = Object.freeze([
  Object.freeze({ id: '1', titulo: 'Informações básicas', obrigatoria: false }),
  Object.freeze({ id: '2', titulo: 'Descrição da necessidade', obrigatoria: true }),
  Object.freeze({ id: '3', titulo: 'Previsão no Plano de Contratações Anual', obrigatoria: false }),
  Object.freeze({ id: '4', titulo: 'Requisitos da contratação', obrigatoria: false }),
  Object.freeze({ id: '5', titulo: 'Estimativa das quantidades', obrigatoria: true }),
  Object.freeze({ id: '6', titulo: 'Levantamento de mercado', obrigatoria: false }),
  Object.freeze({ id: '7', titulo: 'Estimativa do valor da contratação', obrigatoria: true }),
  Object.freeze({ id: '8', titulo: 'Descrição da solução como um todo', obrigatoria: false }),
  Object.freeze({ id: '9', titulo: 'Justificativa para o parcelamento ou não da contratação', obrigatoria: true }),
  Object.freeze({ id: '10', titulo: 'Resultados pretendidos', obrigatoria: false }),
  Object.freeze({ id: '11', titulo: 'Providências a serem adotadas', obrigatoria: false }),
  Object.freeze({ id: '12', titulo: 'Contratações correlatas e/ou interdependentes', obrigatoria: false }),
  Object.freeze({ id: '13', titulo: 'Impactos ambientais e medidas mitigadoras', obrigatoria: false }),
  Object.freeze({ id: '14', titulo: 'Declaração de viabilidade', obrigatoria: true }),
  Object.freeze({ id: '15', titulo: 'Responsáveis', obrigatoria: false }),
]);

const CAMPOS_OBRIGATORIOS = [
  { secaoId: '1', campo: 'numeroProcesso' },
  { secaoId: '2', campo: 'justificativaNecessidade' },
  { secaoId: '5', campo: 'memoriaCalculo' },
  { secaoId: '9', campo: 'decisaoParcelamento' },
];

/**
 * Gera o nome padronizado do arquivo PDF do ETP.
 * @param {number} numero
 * @param {number} ano
 * @returns {string}
 */
export function nomeArquivoEtp(numero, ano) {
  return `ETP_${numero}_${ano}_UFC_Quixada.pdf`;
}

/**
 * Monta o conteúdo estruturado do ETP a partir do levantamento, escolhas e campos do usuário.
 * Função pura: não altera a entrada.
 * @param {any} entrada
 * @returns {any}
 */
export function montarConteudoEtp(entrada) {
  const { numero, ano, usuario = {}, levantamento = {}, itens = [], escolhas = {}, campos = {} } = entrada;

  const linhasValor = itens.map((item, idx) => {
    const escolha = escolhas[item.id] ?? {};
    const valorUnitario = Number(escolha.preco ?? 0);
    const valorTotal = Math.round(item.quantidade * valorUnitario * 100) / 100;
    return {
      item: idx + 1,
      descricao: item.nome,
      quantidade: item.quantidade,
      valorUnitario,
      valorTotal,
    };
  });

  const totalPrevisto = Math.round(linhasValor.reduce((acc, l) => acc + l.valorTotal, 0) * 100) / 100;
  const totalPorExtenso = valorPorExtenso(totalPrevisto);

  const pendencias = CAMPOS_OBRIGATORIOS
    .filter(({ campo }) => !String(campos?.[campo] ?? '').trim())
    .map(({ secaoId }) => secaoId);

  const listaItensTexto = itens
    .map((i) => `- ${i.nome} (${i.quantidade} un.)`)
    .join('\n');

  const textosPorSecao = {
    '1': [
      `Estudo Técnico Preliminar nº ${numero}/${ano} — Universidade Federal do Ceará, Campus Quixadá.`,
      `Levantamento de referência: ${levantamento.nome ?? ''}.`,
      `Área requisitante: ${usuario.setor ?? 'Coordenação de Tecnologia da Informação — Campus Quixadá'}.`,
      campos.numeroProcesso ? `Processo administrativo: ${campos.numeroProcesso}.` : 'Processo administrativo: não informado.',
    ].join('\n'),
    '2': [
      campos.justificativaNecessidade?.trim() || 'Justificativa da necessidade pendente de preenchimento.',
      listaItensTexto ? `\nItens previstos:\n${listaItensTexto}` : '',
    ].join('\n').trim(),
    '3': campos.itemPca?.trim() || 'Contratação alinhada ao Plano de Contratações Anual (PCA) do Campus Quixadá e ao Objetivo 3.1 do PLS UFC 2025-2027.',
    '4': [
      'Os equipamentos devem atender às especificações técnicas mínimas e aos critérios do Eixo 3 do PLS UFC (selos ambientais, eficiência energética, logística reversa de REEE e conformidade RoHS).',
      campos.requisitosAdicionais?.trim() || '',
    ].filter(Boolean).join('\n'),
    '5': [
      campos.memoriaCalculo?.trim() || 'Memória de cálculo pendente de preenchimento.',
      listaItensTexto ? `\nQuantitativos:\n${listaItensTexto}` : '',
    ].join('\n').trim(),
    '6': itens.map((item) => {
      const esc = escolhas[item.id];
      const just = esc?.justificativa ? ` Justificativa: ${esc.justificativa}` : '';
      return `${item.nome}: oferta escolhida de ${esc?.fornecedor ?? 'fornecedor selecionado'} (${formatarMoeda(esc?.preco ?? 0)}, CTP ${formatarMoeda(esc?.ctp ?? 0)}, IS ${esc?.is ?? '-'}).${just}`;
    }).join('\n'),
    '7': `O valor total estimado da contratação é de ${formatarMoeda(totalPrevisto)} (${totalPorExtenso}).`,
    '8': campos.descricaoSolucao?.trim() || 'A solução compreende o fornecimento dos equipamentos de TI com garantia técnica e destinação ambientalmente adequada ao final da vida útil.',
    '9': campos.decisaoParcelamento === 'parcelar'
      ? 'Opta-se pelo parcelamento da contratação por item, ampliando a competitividade e permitindo a participação de fornecedores regionais.'
      : campos.decisaoParcelamento === 'nao-parcelar'
        ? 'Opta-se pelo não parcelamento da contratação para preservar a padronização técnica e a economia de escala.'
        : 'Decisão sobre o parcelamento pendente de preenchimento.',
    '10': 'Espera-se assegurar o menor Custo Total da Posse (CTP), reduzir emissões de frete e ampliar o percentual de itens com logística reversa.',
    '11': campos.providencias?.trim() || 'Capacitação da equipe técnica, verificação da adequação elétrica e destinação dos equipamentos substituídos conforme política de REEE.',
    '12': campos.correlatas?.trim() || 'Não há.',
    '13': 'Os potenciais impactos ambientais referem-se ao consumo energético em operação, emissões no transporte e descarte de resíduos eletroeletrônicos, mitigados pela exigência de eficiência energética e logística reversa.',
    '14': [
      'Esta equipe de planejamento declara viável esta contratação.',
      campos.justificativaViabilidade?.trim() || 'A contratação atende à necessidade institucional com viabilidade técnica, econômica e ambiental demonstrada.',
    ].join('\n'),
    '15': [
      `Requisitante: ${usuario.nome ?? ''} — ${usuario.cargo ?? ''}`,
      'Assinatura: ______________________________________________',
      '',
      'Integrante Técnico: ______________________________________',
      'Assinatura: ______________________________________________',
      '',
      'Autoridade Competente: ___________________________________',
      'Assinatura: ______________________________________________',
    ].join('\n'),
  };

  const secoes = SECOES_ETP.map((sec) => {
    const base = {
      id: sec.id,
      titulo: sec.titulo,
      obrigatoria: sec.obrigatoria,
      texto: textosPorSecao[sec.id],
    };
    if (sec.id === '5') {
      base.tabela = {
        colunas: ['Item', 'Quantidade'],
        linhas: itens.map((i) => ({ item: i.nome, quantidade: i.quantidade })),
      };
    }
    if (sec.id === '7') {
      base.tabela = {
        colunas: ['Item', 'Descrição', 'Quantidade', 'Valor unitário', 'Valor total'],
        linhas: linhasValor,
      };
    }
    return base;
  });

  return {
    numero,
    ano,
    titulo: `Estudo Técnico Preliminar nº ${numero}/${ano}`,
    cabecalho: {
      instituicao: 'UNIVERSIDADE FEDERAL DO CEARÁ',
      unidade: 'CAMPUS QUIXADÁ',
    },
    secoes,
    totalPrevisto,
    totalPorExtenso,
    pendencias,
  };
}
