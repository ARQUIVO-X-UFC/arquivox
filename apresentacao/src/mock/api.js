import { SEED } from './seed/index.js';
import { carregarEstado, salvarEstado, resetarEstado } from './db.js';
import { mulberry32 } from './prng.js';
import { avaliarOfertas, validarPesos } from '../domain/scoring.js';
import { dataReferencia } from '../domain/datas.js';
import { progressoIndicador, percentualItensComOpcaoSustentavel, diferencaCtp } from '../domain/metricas.js';
import { co2eFrete } from '../domain/emissoes.js';

const rngLatencia = mulberry32(2026);

function esperarLatencia() {
  const envLat = import.meta.env?.VITE_API_LATENCY_MS;
  const ms = envLat !== undefined && envLat !== '' ? Number(envLat) : 300 + Math.floor(rngLatencia() * 601);
  if (!Number.isFinite(ms) || ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function erro(status, mensagem) {
  return Promise.reject({ status, mensagem });
}

function fornecedorPorId(id, estado) {
  const extras = estado?.fornecedoresExtras ?? [];
  return [...SEED.fornecedores, ...extras].find((f) => f.id === id);
}

function produtoPorId(id) {
  return SEED.produtos.find((p) => p.id === id);
}

function avaliarOfertasDoProduto(produtoId, configuracoes, wOverride) {
  const prod = produtoPorId(produtoId);
  if (!prod) return [];
  const w = wOverride ?? configuracoes.wPadrao;
  const vidaUtilAnos = configuracoes.vidaUtil?.[produtoId] ?? prod.vidaUtilAnos;
  const ofertas = SEED.ofertas
    .filter((o) => o.produtoId === produtoId)
    .map((o) => {
      const forn = fornecedorPorId(o.fornecedorId);
      return {
        ...o,
        distanciaKm: forn?.distanciaKm ?? null,
        fornecedorNome: forn?.nome ?? '',
        fornecedorCidade: forn?.cidade ?? '',
        fornecedorUf: forn?.uf ?? '',
      };
    });
  return avaliarOfertas(ofertas, {
    vidaUtilAnos,
    w,
    pesos: configuracoes.pesos,
    parametros: configuracoes.parametrosCtp,
  });
}

function enriquecerLevantamento(lev, configuracoes, wOverride) {
  return {
    ...lev,
    itens: lev.itens.map((item) => {
      const prod = item.produtoId ? produtoPorId(item.produtoId) : null;
      return {
        ...item,
        catmat: item.catmat || prod?.catmat || '',
        ofertasAvaliadas: item.produtoId
          ? avaliarOfertasDoProduto(item.produtoId, configuracoes, wOverride)
          : [],
      };
    }),
  };
}

function calcularPainel(estado, query) {
  const fichasPublicadas = estado.fichas
    .filter((f) => f.status === 'publicada' && f.publicadaEm)
    .map((f) => ({ ano: Number(f.publicadaEm.slice(0, 4)), produtoId: f.produtoId }));

  const indicador = [2025, 2026, 2027].map((ano) =>
    progressoIndicador({ ano, fichasPublicadas }),
  );

  const anoFiltro = query.get('ano') ? Number(query.get('ano')) : null;
  const levFiltro = query.get('levantamentoId') || null;

  let levsFiltrados = estado.levantamentos.filter((l) => l.status !== 'processando');
  if (anoFiltro) {
    levsFiltrados = levsFiltrados.filter((l) => new Date(l.criadoEm).getFullYear() === anoFiltro);
  }
  if (levFiltro) {
    levsFiltrados = levsFiltrados.filter((l) => l.id === levFiltro);
  }

  const levsEnriquecidos = levsFiltrados.map((l) => enriquecerLevantamento(l, estado.configuracoes));
  const todosItens = levsEnriquecidos.flatMap((l) => l.itens);
  const itensComEscolha = todosItens.filter((i) => i.escolha && i.ofertasAvaliadas.length > 0);

  // Cartão 2: Itens com opção sustentável
  const pctSust = percentualItensComOpcaoSustentavel(todosItens);

  // Cartão 3: Escolhas com selo A ou B
  let seloABCount = 0;
  const detalhesSeloAB = [];
  for (const item of itensComEscolha) {
    const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
    if (escOf && escOf.is.valor >= 60) {
      seloABCount++;
      detalhesSeloAB.push({ item: item.nome, selo: escOf.selo, is: escOf.is.valor });
    }
  }
  const pctSeloAB = itensComEscolha.length > 0 ? seloABCount / itensComEscolha.length : null;

  // Cartão 4: IS médio das escolhas (ponderado pela quantidade) e série mensal
  let somaIsQtd = 0;
  let somaQtd = 0;
  const porMes = new Map();
  for (const lev of levsEnriquecidos) {
    const mes = lev.criadoEm.slice(0, 7);
    for (const item of lev.itens) {
      if (!item.escolha) continue;
      const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
      if (!escOf) continue;
      somaIsQtd += escOf.is.valor * item.quantidade;
      somaQtd += item.quantidade;
      const cur = porMes.get(mes) ?? { soma: 0, qtd: 0 };
      cur.soma += escOf.is.valor * item.quantidade;
      cur.qtd += item.quantidade;
      porMes.set(mes, cur);
    }
  }
  const isMedio = somaQtd > 0 ? somaIsQtd / somaQtd : null;
  const serieMensalIs = [...porMes.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mes, { soma, qtd }]) => ({ mes, isMedio: Math.round((soma / qtd) * 10) / 10 }));

  // Cartão 5: Diferença de CTP
  const entradasCtp = [];
  const porProdutoCtp = new Map();
  for (const item of itensComEscolha) {
    const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
    const menorPrecoOf = [...item.ofertasAvaliadas].sort((a, b) => a.preco - b.preco)[0];
    if (escOf && menorPrecoOf) {
      entradasCtp.push({
        quantidade: item.quantidade,
        ctpMenorPreco: menorPrecoOf.ctp.total,
        ctpEscolhida: escOf.ctp.total,
      });
      const diffItem = (menorPrecoOf.ctp.total - escOf.ctp.total) * item.quantidade;
      const prod = produtoPorId(item.produtoId);
      const nomeProd = prod?.nome ?? item.nome;
      porProdutoCtp.set(nomeProd, (porProdutoCtp.get(nomeProd) ?? 0) + diffItem);
    }
  }
  const diffCtpTotal = diferencaCtp(entradasCtp);
  const diffCtpPorProduto = [...porProdutoCtp.entries()].map(([produto, valor]) => ({
    produto,
    valor: Math.round(valor * 100) / 100,
  }));

  // Cartão 6: CO2e de frete evitado
  let co2eEvitado = 0;
  const fator = estado.configuracoes.fatorEmissao;
  const detalhesCo2e = [];
  for (const item of itensComEscolha) {
    const prod = produtoPorId(item.produtoId);
    const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
    const menorPrecoOf = [...item.ofertasAvaliadas].sort((a, b) => a.preco - b.preco)[0];
    if (prod && escOf && menorPrecoOf) {
      const cMin = co2eFrete({ distanciaKm: menorPrecoOf.distanciaKm, pesoKg: prod.pesoKg, quantidade: item.quantidade }, fator) ?? 0;
      const cEsc = co2eFrete({ distanciaKm: escOf.distanciaKm, pesoKg: prod.pesoKg, quantidade: item.quantidade }, fator) ?? 0;
      const diff = cMin - cEsc;
      co2eEvitado += diff;
      detalhesCo2e.push({ item: item.nome, evitadoKg: Math.round(diff * 100) / 100 });
    }
  }

  // Cartão 7: Logística reversa
  let qtdReversa = 0;
  const detalhesReversa = [];
  for (const item of itensComEscolha) {
    const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
    if (escOf?.logisticaReversa === true) {
      qtdReversa += item.quantidade;
    }
    detalhesReversa.push({ item: item.nome, quantidade: item.quantidade, logisticaReversa: escOf?.logisticaReversa ?? null });
  }
  const pctReversa = somaQtd > 0 ? qtdReversa / somaQtd : null;

  // Cartão 8: Origem da produção
  const origemContagem = { CE: 0, NE: 0, BR: 0, EXT: 0, 'Não informado': 0 };
  for (const item of itensComEscolha) {
    const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
    const orig = escOf?.origem;
    if (orig && Object.prototype.hasOwnProperty.call(origemContagem, orig)) {
      origemContagem[orig] += item.quantidade;
    } else {
      origemContagem['Não informado'] += item.quantidade;
    }
  }

  // Cartão 9: Resíduo perigoso previsto (fichas com A6 = 'C')
  const produtosPerigosos = new Set(estado.fichas.filter((f) => f.criterios.A6 === 'C').map((f) => f.produtoId));
  const residuosPerigosos = [];
  for (const item of itensComEscolha) {
    if (produtosPerigosos.has(item.produtoId)) {
      const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
      residuosPerigosos.push({
        item: item.nome,
        quantidade: item.quantidade,
        logisticaReversa: escOf?.logisticaReversa ?? null,
      });
    }
  }

  // Cartão 10: Fornecedores por IS
  const fornecedoresTabela = SEED.fornecedores.map((f) => {
    const ofs = [];
    for (const p of SEED.produtos) {
      const av = avaliarOfertasDoProduto(p.id, estado.configuracoes).filter((o) => o.fornecedorId === f.id);
      ofs.push(...av);
    }
    const isMedioForn = ofs.length > 0 ? ofs.reduce((acc, o) => acc + o.is.valor, 0) / ofs.length : 0;
    const escolhasForn = itensComEscolha.filter((item) => {
      const escOf = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
      return escOf?.fornecedorId === f.id;
    }).length;
    return {
      id: f.id,
      nome: f.nome,
      cidade: f.cidade,
      uf: f.uf,
      distanciaKm: f.distanciaKm,
      isMedio: Math.round(isMedioForn * 10) / 10,
      escolhas: escolhasForn,
    };
  });

  const origensLevantamentos = levsFiltrados.map((l) => ({ id: l.id, nome: l.nome }));

  return {
    indicador,
    metricas: [
      {
        id: 'indicador-3-01-11',
        titulo: 'Indicador 3.01.11',
        valor: indicador,
        formula: 'Linha de base (2 em 2024) + fichas publicadas até o ano.',
        origens: origensLevantamentos,
      },
      {
        id: 'opcoes-sustentaveis',
        titulo: 'Itens com opção sustentável',
        valor: pctSust,
        formula: 'Itens com ao menos uma oferta de IS ≥ 60 ÷ total de itens com ofertas.',
        origens: origensLevantamentos,
        itensDetalhes: todosItens.map((i) => ({ item: i.nome, temOpcao: i.ofertasAvaliadas.some((o) => o.is.valor >= 60) })),
      },
      {
        id: 'escolhas-selo-ab',
        titulo: 'Escolhas com selo A ou B',
        valor: pctSeloAB,
        formula: 'Escolhas com IS ≥ 60 ÷ total de escolhas.',
        origens: origensLevantamentos,
        itensDetalhes: detalhesSeloAB,
      },
      {
        id: 'is-medio-escolhas',
        titulo: 'IS médio das escolhas',
        valor: isMedio,
        serie: serieMensalIs,
        formula: 'Média do IS das ofertas escolhidas ponderada pela quantidade, agrupada por mês.',
        origens: origensLevantamentos,
        itensDetalhes: itensComEscolha.map((i) => ({ item: i.nome, quantidade: i.quantidade })),
      },
      {
        id: 'diferenca-ctp',
        titulo: 'Diferença de CTP',
        valor: Math.round(diffCtpTotal * 100) / 100,
        porProduto: diffCtpPorProduto,
        formula: 'Σ (CTP da oferta de menor preço − CTP da oferta escolhida) × quantidade.',
        origens: origensLevantamentos,
        itensDetalhes: diffCtpPorProduto,
      },
      {
        id: 'co2e-evitado',
        titulo: 'CO2e de frete evitado',
        valor: Math.round(co2eEvitado * 100) / 100,
        formula: 'Estimativa: Σ CO2e(menor preço) − CO2e(escolhida), usando distância × toneladas × fator.',
        origens: origensLevantamentos,
        itensDetalhes: detalhesCo2e,
      },
      {
        id: 'logistica-reversa',
        titulo: 'Logística reversa',
        valor: pctReversa,
        formula: 'Unidades escolhidas com A7 = sim ÷ total de unidades escolhidas.',
        origens: origensLevantamentos,
        itensDetalhes: detalhesReversa,
      },
      {
        id: 'origem-producao',
        titulo: 'Origem da produção',
        valor: Object.entries(origemContagem).map(([origem, quantidade]) => ({ origem, quantidade })),
        formula: 'Unidades escolhidas agrupadas por critério A1 (CE, NE, BR, EXT, Não informado).',
        origens: origensLevantamentos,
        itensDetalhes: itensComEscolha.map((i) => ({ item: i.nome, quantidade: i.quantidade })),
      },
      {
        id: 'residuo-perigoso',
        titulo: 'Resíduo perigoso previsto',
        valor: residuosPerigosos,
        formula: 'Unidades escolhidas em produtos com ficha A6 = C e status de A7.',
        origens: origensLevantamentos,
        itensDetalhes: residuosPerigosos,
      },
      {
        id: 'fornecedores-is',
        titulo: 'Fornecedores por IS',
        valor: fornecedoresTabela,
        formula: 'IS médio das ofertas do catálogo e total de escolhas por fornecedor.',
        origens: origensLevantamentos,
      },
    ],
  };
}

function listarUsuarios(estado) {
  return [SEED.usuario, ...(estado.usuarios ?? [])];
}

function usuarioSemSenha(usuario) {
  const { senha: _s, ...publico } = usuario;
  void _s;
  return publico;
}

/**
 * Executa uma requisição simulada contra o estado persistido em localStorage.
 * @param {'GET'|'POST'|'PUT'|'DELETE'} method
 * @param {string} path
 * @param {any} [body]
 * @param {Storage} [storage]
 * @returns {Promise<{ data: any }>}
 */
export async function request(method, path, body, storage) {
  await esperarLatencia();

  const [pathname, search = ''] = path.split('?');
  const query = new URLSearchParams(search);
  const { estado } = carregarEstado(storage);

  // Cadastro de usuário (rota pública)
  if (method === 'POST' && pathname === '/usuarios') {
    const nome = String(body?.nome ?? '').trim();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const siape = String(body?.siape ?? '').trim();
    const cargo = String(body?.cargo ?? '').trim();
    const setor = String(body?.setor ?? '').trim();
    const senha = String(body?.senha ?? '');

    if (nome.length < 3 || nome.length > 100) {
      return erro(422, 'Informe seu nome completo (3 a 100 caracteres).');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return erro(422, 'Informe um e-mail institucional válido.');
    }
    if (!/^\d{5,10}$/.test(siape)) {
      return erro(422, 'Informe uma matrícula SIAPE válida (5 a 10 dígitos).');
    }
    if (cargo.length < 2 || cargo.length > 100) {
      return erro(422, 'Informe o cargo.');
    }
    if (setor.length < 2 || setor.length > 120) {
      return erro(422, 'Informe o setor ou coordenação.');
    }
    if (senha.length < 6 || senha.length > 64) {
      return erro(422, 'A senha deve ter entre 6 e 64 caracteres.');
    }

    const existentes = listarUsuarios(estado);
    if (existentes.some((u) => u.email.toLowerCase() === email)) {
      return erro(409, 'Já existe uma conta cadastrada com este e-mail.');
    }
    if (existentes.some((u) => String(u.siape) === siape)) {
      return erro(409, 'Já existe uma conta cadastrada com esta matrícula SIAPE.');
    }

    const novoUsuario = { email, senha, nome, cargo, siape, setor };
    estado.usuarios = [...(estado.usuarios ?? []), novoUsuario];
    salvarEstado(estado, storage);
    return { data: { usuario: usuarioSemSenha(novoUsuario) } };
  }

  // Autenticação
  if (method === 'POST' && pathname === '/sessao') {
    const email = String(body?.email ?? '').trim().toLowerCase();
    const senha = String(body?.senha ?? '');
    const encontrado = listarUsuarios(estado).find(
      (u) => u.email.toLowerCase() === email && u.senha === senha,
    );
    if (!encontrado) {
      return erro(401, 'E-mail ou senha incorretos.');
    }
    estado.sessao = { email: encontrado.email };
    salvarEstado(estado, storage);
    return { data: { usuario: usuarioSemSenha(encontrado) } };
  }

  if (method === 'DELETE' && pathname === '/sessao') {
    estado.sessao = null;
    salvarEstado(estado, storage);
    return { data: {} };
  }

  if (!estado.sessao) {
    return erro(401, 'Sessão não autenticada.');
  }

  if (method === 'GET' && pathname === '/sessao') {
    const encontrado = listarUsuarios(estado).find(
      (u) => u.email.toLowerCase() === String(estado.sessao.email ?? '').toLowerCase(),
    );
    if (!encontrado) {
      return erro(401, 'Sessão não autenticada.');
    }
    return { data: { usuario: usuarioSemSenha(encontrado) } };
  }

  // Levantamentos
  if (method === 'GET' && pathname === '/levantamentos') {
    const lista = [...estado.levantamentos]
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
      .map((l) => enriquecerLevantamento(l, estado.configuracoes));
    return { data: lista };
  }

  if (method === 'POST' && pathname === '/levantamentos') {
    const nome = String(body?.nome ?? '').trim();
    if (nome.length < 3 || nome.length > 80) {
      return erro(400, 'Nome do levantamento deve ter entre 3 e 80 caracteres.');
    }
    const itensEntrada = body?.itens;
    if (!Array.isArray(itensEntrada) || itensEntrada.length === 0 || itensEntrada.length > 200) {
      return erro(400, 'O levantamento deve conter entre 1 e 200 itens.');
    }

    const agora = new Date().toISOString();
    const id = `lev-${Date.now().toString(36)}-${estado.levantamentos.length + 1}`;
    const itens = itensEntrada.map((it, idx) => ({
      id: `${id}-item-${idx + 1}`,
      linha: it.linha ?? idx + 2,
      nome: String(it.nome ?? '').trim(),
      quantidade: Number(it.quantidade),
      caracteristica: String(it.caracteristica ?? '').trim(),
      catmat: String(it.catmat ?? '').trim(),
      status: 'pendente',
      produtoId: null,
      sugestoes: [],
      escolha: null,
    }));

    const novo = {
      id,
      nome,
      criadoEm: agora,
      iniciadoEm: agora,
      concluidoEm: null,
      status: 'processando',
      itens,
      etp: null,
    };

    estado.levantamentos.push(novo);
    salvarEstado(estado, storage);
    return { data: enriquecerLevantamento(novo, estado.configuracoes) };
  }

  if (method === 'POST' && pathname === '/levantamentos/restaurar') {
    const token = body?.desfazerToken;
    const agora = Date.now();
    const idx = estado.lixeira.findIndex((x) => x.token === token);
    if (idx === -1) {
      return erro(410, 'Tempo para desfazer esgotado.');
    }
    const registro = estado.lixeira[idx];
    estado.lixeira.splice(idx, 1);
    if (agora > registro.expiraEm) {
      salvarEstado(estado, storage);
      return erro(410, 'Tempo para desfazer esgotado.');
    }
    estado.levantamentos.push(registro.levantamento);
    salvarEstado(estado, storage);
    return { data: enriquecerLevantamento(registro.levantamento, estado.configuracoes) };
  }

  const matchLev = pathname.match(/^\/levantamentos\/([^/]+)$/);
  if (matchLev) {
    const levId = matchLev[1];
    const idx = estado.levantamentos.findIndex((l) => l.id === levId);
    if (idx === -1) return erro(404, 'Levantamento não encontrado.');

    if (method === 'GET') {
      const wQuery = query.get('w');
      const wOverride = wQuery !== null && wQuery !== '' ? Number(wQuery) : undefined;
      return { data: enriquecerLevantamento(estado.levantamentos[idx], estado.configuracoes, wOverride) };
    }
    if (method === 'DELETE') {
      const [removido] = estado.levantamentos.splice(idx, 1);
      const token = `del-${Date.now().toString(36)}-${levId}`;
      estado.lixeira.push({
        token,
        levantamento: removido,
        expiraEm: Date.now() + 8000,
      });
      salvarEstado(estado, storage);
      return { data: { desfazerToken: token } };
    }
  }

  const matchAssoc = pathname.match(/^\/levantamentos\/([^/]+)\/itens\/([^/]+)\/produto$/);
  if (method === 'PUT' && matchAssoc) {
    const [, levId, itemId] = matchAssoc;
    const lev = estado.levantamentos.find((l) => l.id === levId);
    if (!lev) return erro(404, 'Levantamento não encontrado.');
    const item = lev.itens.find((i) => i.id === itemId);
    if (!item) return erro(404, 'Item não encontrado.');
    if (item.status !== 'nao-encontrado') {
      return erro(409, 'Apenas itens não encontrados podem ser associados manualmente.');
    }
    const prod = produtoPorId(body?.produtoId);
    if (!prod) return erro(404, 'Produto não encontrado no catálogo.');
    item.produtoId = prod.id;
    item.status = 'pendente';
    item.sugestoes = [];
    item.escolha = null;
    lev.status = 'processando';
    lev.concluidoEm = null;
    salvarEstado(estado, storage);
    return { data: item };
  }

  const matchEscolha = pathname.match(/^\/levantamentos\/([^/]+)\/itens\/([^/]+)\/escolha$/);
  if (method === 'PUT' && matchEscolha) {
    const [, levId, itemId] = matchEscolha;
    const lev = estado.levantamentos.find((l) => l.id === levId);
    if (!lev) return erro(404, 'Levantamento não encontrado.');
    const item = lev.itens.find((i) => i.id === itemId);
    if (!item) return erro(404, 'Item não encontrado.');

    const w = body?.w ?? estado.configuracoes.wPadrao;
    const ofertasAv = avaliarOfertasDoProduto(item.produtoId, estado.configuracoes, w);
    const oferta = ofertasAv.find((o) => o.id === body?.ofertaId);
    if (!oferta) return erro(404, 'Oferta não encontrada.');

    const just = String(body?.justificativa ?? '').trim();
    if (oferta.posicao !== 1 && (just.length < 10 || just.length > 500)) {
      return erro(422, 'Justificativa obrigatória (10 a 500 caracteres).');
    }

    item.escolha = {
      ofertaId: oferta.id,
      justificativa: oferta.posicao === 1 ? (just || null) : just,
      w,
      notaFinal: oferta.notaFinal,
      posicao: oferta.posicao,
      escolhidaEm: new Date().toISOString(),
    };
    salvarEstado(estado, storage);
    return { data: { ...item, ofertasAvaliadas: ofertasAv } };
  }

  const matchMelhores = pathname.match(/^\/levantamentos\/([^/]+)\/escolher-melhores$/);
  if (method === 'POST' && matchMelhores) {
    const lev = estado.levantamentos.find((l) => l.id === matchMelhores[1]);
    if (!lev) return erro(404, 'Levantamento não encontrado.');
    const w = body?.w ?? estado.configuracoes.wPadrao;
    for (const item of lev.itens) {
      if (item.status === 'concluido' && !item.escolha && item.produtoId) {
        const av = avaliarOfertasDoProduto(item.produtoId, estado.configuracoes, w);
        if (av.length > 0) {
          const melhor = av[0];
          item.escolha = {
            ofertaId: melhor.id,
            justificativa: null,
            w,
            notaFinal: melhor.notaFinal,
            posicao: melhor.posicao,
            escolhidaEm: new Date().toISOString(),
          };
        }
      }
    }
    salvarEstado(estado, storage);
    return { data: enriquecerLevantamento(lev, estado.configuracoes, w) };
  }

  const matchEtp = pathname.match(/^\/levantamentos\/([^/]+)\/etp$/);
  if (matchEtp) {
    const lev = estado.levantamentos.find((l) => l.id === matchEtp[1]);
    if (!lev) return erro(404, 'Levantamento não encontrado.');

    if (method === 'GET') {
      const concluidos = lev.itens.filter((i) => i.status === 'concluido');
      if (concluidos.length === 0 || concluidos.some((i) => !i.escolha)) {
        return erro(409, 'Todos os itens concluídos precisam ter uma oferta escolhida.');
      }
      if (!lev.etp) {
        const ano = dataReferencia().getFullYear();
        const maiorNum = estado.levantamentos
          .filter((l) => l.etp && l.etp.ano === ano)
          .reduce((max, l) => Math.max(max, l.etp.numero), 0);
        lev.etp = {
          numero: maiorNum + 1,
          ano,
          campos: {
            numeroProcesso: '',
            justificativaNecessidade: '',
            memoriaCalculo: '',
            decisaoParcelamento: null,
          },
          atualizadoEm: new Date().toISOString(),
        };
        salvarEstado(estado, storage);
      }
      return { data: lev.etp };
    }

    if (method === 'PUT') {
      if (!lev.etp) return erro(404, 'Rascunho do ETP não iniciado.');
      lev.etp.campos = { ...lev.etp.campos, ...(body?.campos ?? {}) };
      lev.etp.atualizadoEm = new Date().toISOString();
      salvarEstado(estado, storage);
      return { data: lev.etp };
    }
  }

  const matchEtpGerado = pathname.match(/^\/levantamentos\/([^/]+)\/etp\/gerado$/);
  if (method === 'POST' && matchEtpGerado) {
    const lev = estado.levantamentos.find((l) => l.id === matchEtpGerado[1]);
    if (!lev) return erro(404, 'Levantamento não encontrado.');
    lev.status = 'etp-gerado';
    salvarEstado(estado, storage);
    return { data: enriquecerLevantamento(lev, estado.configuracoes) };
  }

  // Catálogo e Fornecedores
  if (method === 'GET' && pathname === '/produtos') {
    return { data: SEED.produtos };
  }
  if (method === 'GET' && pathname === '/fornecedores') {
    const todos = [...SEED.fornecedores, ...(estado.fornecedoresExtras ?? [])];
    return {
      data: todos.map((f) => ({
        ...f,
        numOfertas: SEED.ofertas.filter((o) => o.fornecedorId === f.id).length,
      })),
    };
  }
  if (method === 'POST' && pathname === '/fornecedores') {
    const nome = String(body?.nome ?? '').trim();
    const cidade = String(body?.cidade ?? '').trim();
    const uf = String(body?.uf ?? '').trim().toUpperCase();
    const distanciaKm = Number(body?.distanciaKm);
    const cnpj = String(body?.cnpj ?? '').trim();
    if (nome.length < 3 || !cidade || !/^[A-Z]{2}$/.test(uf) || !Number.isFinite(distanciaKm) || distanciaKm < 0 || !cnpj) {
      return erro(422, 'Preencha nome, cidade, UF (2 letras), distância válida e CNPJ.');
    }
    const novo = {
      id: `forn-custom-${Date.now().toString(36)}`,
      nome,
      cidade,
      uf,
      distanciaKm,
      cnpj,
    };
    estado.fornecedoresExtras = [...(estado.fornecedoresExtras ?? []), novo];
    salvarEstado(estado, storage);
    return { data: { ...novo, numOfertas: 0 } };
  }

  // Fichas
  const matchFicha = pathname.match(/^\/fichas\/([^/]+)$/);
  if (matchFicha) {
    const ficha = estado.fichas.find((f) => f.produtoId === matchFicha[1]);
    if (!ficha) return erro(404, 'Ficha não encontrada.');
    if (method === 'GET') return { data: ficha };
    if (method === 'PUT') {
      if (ficha.status === 'publicada') {
        return erro(409, 'Ficha publicada não pode ser editada.');
      }
      ficha.criterios = { ...ficha.criterios, ...(body?.criterios ?? {}) };
      if (ficha.status === 'validada') {
        ficha.status = 'sugestao';
      }
      salvarEstado(estado, storage);
      return { data: ficha };
    }
  }

  const matchFichaAcao = pathname.match(/^\/fichas\/([^/]+)\/(validar|publicar)$/);
  if (method === 'POST' && matchFichaAcao) {
    const [, produtoId, acao] = matchFichaAcao;
    const ficha = estado.fichas.find((f) => f.produtoId === produtoId);
    if (!ficha) return erro(404, 'Ficha não encontrada.');
    if (acao === 'validar') {
      if (ficha.status !== 'sugestao') {
        return erro(409, 'Apenas fichas em Sugestão podem ser validadas.');
      }
      ficha.status = 'validada';
    } else {
      if (ficha.status !== 'validada') {
        return erro(409, 'Apenas fichas validadas podem ser publicadas.');
      }
      ficha.status = 'publicada';
      ficha.publicadaEm = dataReferencia().toISOString().slice(0, 10);
    }
    salvarEstado(estado, storage);
    return { data: ficha };
  }

  // Painel
  if (method === 'GET' && pathname === '/painel') {
    return { data: calcularPainel(estado, query) };
  }

  // Configurações
  if (method === 'GET' && pathname === '/configuracoes') {
    return { data: estado.configuracoes };
  }
  if (method === 'PUT' && pathname === '/configuracoes') {
    const cfg = body ?? {};
    if (cfg.pesos && !validarPesos(cfg.pesos)) {
      return erro(422, 'Os pesos precisam somar 100%.');
    }
    if (cfg.wPadrao !== undefined && (cfg.wPadrao < 0 || cfg.wPadrao > 1 || !Number.isFinite(cfg.wPadrao))) {
      return erro(422, 'Peso padrão deve estar entre 0 e 1.');
    }
    if (cfg.parametrosCtp) {
      const { tarifaKwh, taxaManutencaoAnual, custoDescarteREEE } = cfg.parametrosCtp;
      if (tarifaKwh < 0.1 || tarifaKwh > 5.0) {
        return erro(422, 'Use um valor entre 0,10 e 5,00 para a tarifa de energia.');
      }
      if (taxaManutencaoAnual < 0 || taxaManutencaoAnual > 0.2) {
        return erro(422, 'Use um valor entre 0% e 20% para a taxa de manutenção.');
      }
      if (custoDescarteREEE < 0 || custoDescarteREEE > 2000) {
        return erro(422, 'Use um valor entre R$ 0 e R$ 2.000 para o descarte de REEE.');
      }
    }
    if (cfg.fatorEmissao !== undefined && (cfg.fatorEmissao < 0 || cfg.fatorEmissao > 1)) {
      return erro(422, 'Fator de emissão deve estar entre 0 e 1.');
    }
    if (cfg.vidaUtil) {
      for (const v of Object.values(cfg.vidaUtil)) {
        if (v < 1 || v > 15) {
          return erro(422, 'Vida útil deve estar entre 1 e 15 anos.');
        }
      }
    }
    estado.configuracoes = {
      ...estado.configuracoes,
      ...cfg,
      parametrosCtp: { ...estado.configuracoes.parametrosCtp, ...(cfg.parametrosCtp ?? {}) },
      vidaUtil: { ...estado.configuracoes.vidaUtil, ...(cfg.vidaUtil ?? {}) },
    };
    salvarEstado(estado, storage);
    return { data: estado.configuracoes };
  }

  // Restaurar demonstração
  if (method === 'POST' && pathname === '/demo/restaurar') {
    resetarEstado(storage);
    return { data: {} };
  }

  return erro(404, `Rota não encontrada: ${method} ${pathname}`);
}
