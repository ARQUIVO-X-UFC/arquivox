/**
 * Normaliza um texto: NFD sem acentos, minúsculas, dividido em tokens alfanuméricos.
 * @param {string} texto
 * @returns {string[]}
 */
export function normalizarTexto(texto) {
  return (texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function contemSubsequencia(tokens, alvo) {
  if (alvo.length === 0 || alvo.length > tokens.length) return false;
  for (let i = 0; i <= tokens.length - alvo.length; i++) {
    let igual = true;
    for (let j = 0; j < alvo.length; j++) {
      if (tokens[i + j] !== alvo[j]) {
        igual = false;
        break;
      }
    }
    if (igual) return true;
  }
  return false;
}

/**
 * Encontra o produto do catálogo que melhor corresponde ao CATMAT ou ao texto informado.
 * @param {string} texto
 * @param {Array<{ id:string, nome:string, catmat?:string, palavrasChave:string[] }>} produtos
 * @param {string} [catmat]
 * @returns {{ produtoId:string, pontuacao:number }|null}
 */
export function encontrarProduto(texto, produtos, catmat) {
  const catmatLimpo = String(catmat ?? '').replace(/\D/g, '');
  if (catmatLimpo) {
    const porCatmat = produtos.find((p) => p.catmat && p.catmat === catmatLimpo);
    if (porCatmat) {
      return { produtoId: porCatmat.id, pontuacao: 100 };
    }
  }

  const tokens = normalizarTexto(texto);
  let melhor = null;
  let melhorPontuacao = 0;

  for (const produto of produtos) {
    let pontuacao = 0;
    for (const kw of produto.palavrasChave ?? []) {
      const kwTokens = normalizarTexto(kw);
      if (contemSubsequencia(tokens, kwTokens)) {
        pontuacao++;
      }
    }
    if (pontuacao > melhorPontuacao) {
      melhorPontuacao = pontuacao;
      melhor = produto;
    }
  }

  return melhor ? { produtoId: melhor.id, pontuacao: melhorPontuacao } : null;
}

function ngramas(str, tamanho = 3) {
  const lista = [];
  for (let i = 0; i <= str.length - tamanho; i++) {
    lista.push(str.slice(i, i + tamanho));
  }
  return lista;
}

function similaridadeDice(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const bgA = ngramas(a, 3);
  const bgB = ngramas(b, 3);
  if (bgA.length === 0 || bgB.length === 0) return 0;

  const contagem = new Map();
  for (const g of bgA) {
    contagem.set(g, (contagem.get(g) ?? 0) + 1);
  }
  let intersecao = 0;
  for (const g of bgB) {
    const q = contagem.get(g) ?? 0;
    if (q > 0) {
      intersecao++;
      contagem.set(g, q - 1);
    }
  }
  return (2 * intersecao) / (bgA.length + bgB.length);
}

/**
 * Sugere até n produtos mais próximos do texto por similaridade de Dice.
 * @param {string} texto
 * @param {Array<{ id:string, nome:string }>} produtos
 * @param {number} [n=3]
 * @returns {string[]}
 */
export function sugerirProdutos(texto, produtos, n = 3) {
  const base = normalizarTexto(texto).join(' ');
  const ranqueado = produtos
    .map((p, idx) => ({
      id: p.id,
      idx,
      score: similaridadeDice(base, normalizarTexto(p.nome).join(' ')),
    }))
    .filter((r) => r.score > 0);
  ranqueado.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  return ranqueado.slice(0, n).map((r) => r.id);
}
