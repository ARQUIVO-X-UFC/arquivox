---
id: PLAN-001
implementa: SPEC-001
versao: 1.0.0
data: 2026-12-13
---

# PLAN-001 — Plano técnico da demonstração

> Este plano diz **como** construir o que `spec.md` exige. Ele não cria requisitos novos: toda decisão aqui
> aponta para um `REQ`/`NFR`. Se algo aqui contradisser `spec.md`, vale `spec.md`.

## 1. Contexto técnico

| Item | Valor |
| --- | --- |
| Repositório | `ARQUIVO-X-UFC/arquivox` (já tem `backend/` Express+Supabase e `frontend/` React 19+Vite) |
| Pasta da entrega | `apresentacao/` (nova, independente; NFR-07) |
| Runtime | Node.js ≥ 20 (DEP-01) |
| Linguagem | JavaScript ES2022 com módulos ES, JSX, tipos em JSDoc (sem TypeScript, para manter o padrão do `frontend/`) |
| Testes já escritos | `apresentacao/tests/unit/*.test.js` (Vitest), `apresentacao/tests/e2e/*.spec.js` (Playwright), configs na raiz de `apresentacao/` |
| Reuso do `frontend/` | Apenas como referência visual (cores, fontes, logotipo "AX"). Nenhum `import` de `../frontend` (NFR-07). |

## 2. Dependências

Política (DEP-03): instalar a **versão estável mais recente** de cada pacote cujo `peerDependencies` aceite React 19. Registrar as versões resolvidas no `package-lock.json`. NÃO DEVE usar versões beta/rc.

| Pacote | Tipo | Uso | Requisito |
| --- | --- | --- | --- |
| `react`, `react-dom` (19.x) | prod | UI | — |
| `react-router` (7.x) | prod | `BrowserRouter`, rotas, guarda | REQ-AUT-03, NFR-09 |
| `recharts` | prod | Gráficos do painel | REQ-DSH-02 |
| `@react-pdf/renderer` | prod | PDF do ETP | REQ-ETP-* |
| `react-icons` | prod | Ícones no bundle | NFR-01 |
| `@fontsource/inter`, `@fontsource/merriweather` | prod | Fontes locais | NFR-01 |
| `vite`, `@vitejs/plugin-react` | dev | Build | NFR-09 |
| `vitest`, `@vitest/coverage-v8` | dev | Testes unitários | NFR-08 |
| `@playwright/test`, `@axe-core/playwright` | dev | E2E e acessibilidade | NFR-10 |
| `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` | dev | Lint (mesma base do `frontend/eslint.config.js`) | NFR-08 |

Proibidos em `apresentacao/`: `axios` (não há rede), `papaparse` (o parser é próprio, `csv.js`), `fuse.js` (o casamento é determinístico, `catalogo.js`), qualquer SDK de analytics, CDN ou fonte remota.

### 2.1 `package.json` — scripts exatos

```json
{
  "name": "arquivox-apresentacao",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "test": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "check": "npm run lint && npm run test:coverage && npm run build && npm run test:e2e"
  }
}
```

## 3. Arquitetura

Quatro camadas, com dependência só para baixo:

| Camada | Pasta | Pode importar | NÃO DEVE importar |
| --- | --- | --- | --- |
| Domínio (funções puras) | `src/domain/` | outros módulos de `src/domain/` | React, DOM, `localStorage`, `src/mock`, `src/ui` |
| Mock (backend simulado) | `src/mock/` | `src/domain/` | React, `src/ui` |
| Estado e API do cliente | `src/state/`, `src/lib/api.js` | `src/mock/`, `src/domain/` | `src/pages` |
| Interface | `src/pages/`, `src/components/`, `src/pdf/` | tudo acima | `src/mock/` diretamente (usar `src/lib/api.js`) |

### 3.1 Estrutura de pastas (obrigatória)

```text
apresentacao/
  AGENTS.md                      (opcional; regras de diretório podem complementar o AGENTS.md da raiz)
  index.html
  package.json  package-lock.json
  vite.config.js  vitest.config.js  playwright.config.js  eslint.config.js
  vercel.json                    rewrites: [{ "source": "/(.*)", "destination": "/index.html" }]
  public/
    modelos/levantamento_modelo.csv
    modelos/levantamento_lab_engenharia_software.csv   (cópia exata de tests/fixtures/)
  src/
    main.jsx  App.jsx  rotas.jsx
    domain/
      criterios.js  ctp.js  scoring.js  emissoes.js  format.js  extenso.js
      csv.js  catalogo.js  metricas.js  etp.js  datas.js
    mock/
      api.js            roteador de endpoints (§5)
      db.js             leitura/escrita do estado em localStorage (§6)
      processor.js      processamento simulado (§6.2)
      prng.js           mulberry32 + fnv1a
      seed/index.js  seed/fornecedores.js  seed/produtos.js  seed/ofertas.js
      seed/fichas.js  seed/levantamentos.js
    lib/api.js          cliente: api.get/post/put/delete → Promise<{ data }>
    state/
      SessaoContext.jsx  PreferenciasContext.jsx (w da sessão)  useLevantamento.js  useToast.jsx
    components/ui/
      Button.jsx  Badge.jsx  SeloIS.jsx  Toast.jsx  Modal.jsx  Drawer.jsx  Tooltip.jsx
      Stepper.jsx  EmptyState.jsx  Skeleton.jsx  ProgressBar.jsx  RangeInput.jsx  NaoInformado.jsx
    components/layout/  Sidebar.jsx  Layout.jsx  RotaProtegida.jsx
    pages/
      Login.jsx  Levantamentos.jsx  NovoLevantamento.jsx  ResultadoLevantamento.jsx
      ItemOfertas.jsx  FichaCategoria.jsx  Painel.jsx  Fornecedores.jsx
      Configuracoes.jsx  EditorEtp.jsx  NaoEncontrada.jsx
    pdf/EtpDocumento.jsx
    styles/tokens.css  styles/global.css
  tests/                         (JÁ EXISTE — não alterar; ver AGENTS.md)
```

### 3.2 Roteamento

`BrowserRouter`; todas as rotas de `spec.md` §10.1 exceto `/login` ficam dentro de `<RotaProtegida>`, que redireciona para `/login` sem sessão (REQ-AUT-03). `/` redireciona para `/levantamentos`. Importações de páginas são estáticas (NFR-01).

## 4. Assinaturas do domínio (contrato com os testes)

Os nomes, parâmetros e retornos abaixo são exatamente os que `tests/unit/` importa. Toda função é pura (não altera argumentos, não lê relógio nem `localStorage`).

```js
// criterios.js — REQ-CRI-01..06
export function notaDistancia(km)                          // number|null → 0|25|50|75|100|null; RangeError se <0 ou não finito
export function notaSelos(selos)                           // {epeat:'gold'|'silver'|'bronze'|null, energyStar:boolean}|null → number|null
export function notaEficiencia(kwhAno, kwhMinCategoria)    // → number|null (≤ 100)
export function notaLogisticaReversa(valor)                // boolean|null → 100|0|null
export function notaOrigem(origem)                         // 'CE'|'NE'|'BR'|'EXT' → 100|67|33|0; outro → null
export function kwhMinimo(ofertas)                         // menor kwhAno não nulo, ou null
export function notasDaOferta(oferta, kwhMinCategoria)     // → { B1, B2, B3, A7, A1 }

// ctp.js — REQ-CTP-01..06
export const PARAMETROS_CTP_PADRAO                         // Object.freeze({ tarifaKwh: 0.85, taxaManutencaoAnual: 0.04, custoDescarteREEE: 120 })
export function calcularCTP(entrada, parametros = PARAMETROS_CTP_PADRAO)
// entrada: { preco, kwhAno, vidaUtilAnos, garantiaAnos, logisticaReversa }
// → { ca, co, cm, cd, total, naoInformados: Array<'CO'|'CD'> }  (cada número arredondado a centavos: Math.round(x*100)/100)

// scoring.js — REQ-IS-*, REQ-RNK-*
export const PESOS_IS_PADRAO                               // Object.freeze({ B1: .25, B2: .20, B3: .20, A7: .20, A1: .15 })
export const W_PADRAO = 0.6
export const NOTA_NEUTRA = 50
export function calcularIS(notas, pesos = PESOS_IS_PADRAO) // → { valor, naoInformados: string[] }
export function seloIS(valor)                              // → 'A'|'B'|'C'|'D'
export function notaCusto(ctp, ctpMin)                     // → number
export function notaFinal({ notaCusto, is }, w)            // → number; RangeError se w ∉ [0,1]
export function validarPesos(pesos)                        // → boolean
export function avaliarOfertas(ofertas, { vidaUtilAnos, w = W_PADRAO, pesos = PESOS_IS_PADRAO, parametros = PARAMETROS_CTP_PADRAO })
// ofertas: Oferta & { distanciaKm }  → novo array ordenado; cada item = { ...oferta, ctp, notas, is, selo, notaCusto, notaFinal, posicao }

// emissoes.js — REQ-DSH-06
export const FATOR_EMISSAO_PADRAO = 0.1
export function co2eFrete({ distanciaKm, pesoKg, quantidade }, fator = FATOR_EMISSAO_PADRAO) // kg | null

// format.js — NFR-11 (substituir U+00A0 e U+202F por espaço comum)
export function formatarMoeda(valor)                       // 'R$ 4.696,95'
export function formatarNumero(valor, casas = 1)           // '83,7'
export function formatarPercentual(fracao)                 // '62,5%'
export function parsePreco(entrada)                        // string|number → number|null

// extenso.js — REQ-ETP-07
export function valorPorExtenso(valor)                     // 0 ≤ valor ≤ 999.999.999,99; senão RangeError

// csv.js — REQ-LEV-03..05
export const LIMITE_ITENS = 200
export function parseLevantamentoCSV(texto)               // → { itens: Array<{linha,nome,quantidade,caracteristica}>, erros: Array<{linha,mensagem}> }

// catalogo.js — REQ-PRO-03/04
export function normalizarTexto(texto)                     // NFD, sem acentos, minúsculas, split em /[^a-z0-9]+/, sem vazios
export function encontrarProduto(texto, produtos)          // → { produtoId, pontuacao } | null
export function sugerirProdutos(texto, produtos, n = 3)    // → string[] (ids)

// metricas.js — REQ-DSH-*
export const METAS_3_01_11                                 // { linhaBase: 2, anoBase: 2024, metas: { 2025: 4, 2026: 6, 2027: 7 } }
export function progressoIndicador({ ano, fichasPublicadas }) // → { ano, realizado, meta, atingida }
export function percentualItensComOpcaoSustentavel(itens)  // fração 0..1 | null
export function diferencaCtp(escolhas)                     // Σ (ctpMenorPreco − ctpEscolhida) × quantidade

// etp.js — REQ-ETP-*
export const SECOES_ETP                                    // 15 × { id: '1'..'15', titulo, obrigatoria }
export function nomeArquivoEtp(numero, ano)                // 'ETP_1_2026_UFC_Quixada.pdf'
export function montarConteudoEtp(entrada)                 // ver §7

// datas.js — glossário "Data de referência"
export function dataReferencia()                           // Date; usa import.meta.env.VITE_DATA_REFERENCIA (YYYY-MM-DD) quando definida
```

### 4.1 Algoritmos que os testes não fixam por completo

- **`encontrarProduto`** — tokeniza o texto com `normalizarTexto`. Para cada produto, conta quantas `palavrasChave` (também normalizadas, possivelmente com mais de um token, ex.: "access point") aparecem como **sequência contígua** de tokens. Vence a maior contagem > 0; empate → primeiro produto na ordem do catálogo. Sem contagem > 0 → `null`. `pontuacao` = contagem.
- **`sugerirProdutos`** — similaridade de Dice por bigramas de caracteres entre o texto normalizado (tokens unidos por espaço) e o `nome` normalizado de cada produto; ordena por similaridade decrescente, empate pela ordem do catálogo; devolve os `n` primeiros ids.
- **`valorPorExtenso`** — grupos de milhões, milhares e unidades. Entre um grupo e o seguinte não nulo, usar " e " quando o grupo seguinte for < 100 ou múltiplo de 100; senão, espaço. "mil" sem "um"; "um milhão"/"x milhões"; "de reais" quando o inteiro ≥ 1 milhão e os 6 dígitos finais forem zero; "real"/"reais", "centavo"/"centavos"; inteiro 0 sem centavos → "zero reais". 100 = "cem"; 101–199 = "cento e …".

## 5. Contrato do `mockApi`

`src/lib/api.js` expõe `get(path)`, `post(path, body)`, `put(path, body)`, `del(path)`, que devolvem `Promise<{ data }>` ou rejeitam com `{ status, mensagem }`. Cada chamada espera `VITE_API_LATENCY_MS` (padrão: 300–900 ms via PRNG com semente fixa 2026). Todas as rotas, exceto `POST /sessao`, exigem sessão (senão `401`).

| Método e caminho | Corpo | Resposta `data` | Erros |
| --- | --- | --- | --- |
| `POST /sessao` | `{ email, senha }` | `{ usuario }` | 401 "E-mail ou senha incorretos." |
| `DELETE /sessao` | — | `{}` | — |
| `GET /sessao` | — | `{ usuario }` | 401 |
| `GET /levantamentos` | — | `Levantamento[]` resumidos, mais recente primeiro | — |
| `POST /levantamentos` | `{ nome, itens: [{linha,nome,quantidade,caracteristica}] }` | `Levantamento` | 400 com a mensagem de validação |
| `GET /levantamentos/:id` | — | `Levantamento` completo, itens com `ofertasAvaliadas` (w e pesos da sessão) | 404 |
| `DELETE /levantamentos/:id` | — | `{ desfazerToken }` | 404 |
| `POST /levantamentos/restaurar` | `{ desfazerToken }` | `Levantamento` | 410 "Tempo para desfazer esgotado." |
| `PUT /levantamentos/:id/itens/:itemId/produto` | `{ produtoId }` | `Item` (volta a `pendente`) | 404, 409 se o item não está `nao-encontrado` |
| `PUT /levantamentos/:id/itens/:itemId/escolha` | `{ ofertaId, justificativa, w }` | `Item` | 422 "Justificativa obrigatória (10 a 500 caracteres)." |
| `POST /levantamentos/:id/escolher-melhores` | `{ w }` | `Levantamento` | — |
| `GET /levantamentos/:id/etp` | — | `EtpRascunho` (cria se não existe, com `numero` por REQ-ETP-11) | 409 se faltar escolha |
| `PUT /levantamentos/:id/etp` | `{ campos }` | `EtpRascunho` | — |
| `POST /levantamentos/:id/etp/gerado` | — | `Levantamento` (status `etp-gerado`) | — |
| `GET /produtos` · `GET /fornecedores` | — | listas do seed | — |
| `GET /fichas/:produtoId` | — | `Ficha` | 404 |
| `PUT /fichas/:produtoId` | `{ criterios }` | `Ficha` (volta a `sugestao` se estava `validada`) | 409 se `publicada` |
| `POST /fichas/:produtoId/validar` · `/publicar` | — | `Ficha` | 409 se a transição não é permitida |
| `GET /painel?ano=&levantamentoId=` | — | `{ indicador: [3 × progressoIndicador], metricas: [10 cartões] }` | — |
| `GET /configuracoes` · `PUT /configuracoes` | `Configuracoes` | `Configuracoes` | 422 com a mensagem do campo |
| `POST /demo/restaurar` | — | `{}` (apaga tudo, recarrega seed, encerra sessão) | — |

## 6. Estado e processamento

### 6.1 Esquema persistido (`localStorage['arquivox-demo:v1']`)

```js
/**
 * @typedef {{ id:string, nome:string, cidade:string, uf:string, distanciaKm:number, cnpj:string }} Fornecedor
 * @typedef {{ id:string, nome:string, especificacao:string, palavrasChave:string[], faixaPreco:[number,number],
 *             vidaUtilAnos:number, pesoKg:number }} Produto
 * @typedef {{ epeat:'gold'|'silver'|'bronze'|null, energyStar:boolean }} Selos
 * @typedef {{ id:string, produtoId:string, fornecedorId:string, modelo:string, preco:number, kwhAno:number|null,
 *             garantiaAnos:number, logisticaReversa:boolean|null, selos:Selos|null, origem:'CE'|'NE'|'BR'|'EXT'|null,
 *             fontes:{ B2?:string, B3?:string, A7?:string, A1?:string } }} Oferta
 * @typedef {'A'|'B'|'C'} Opcao
 * @typedef {{ produtoId:string, status:'sugestao'|'validada'|'publicada', publicadaEm:string|null,
 *             criterios:{ A2:Opcao, A3:Opcao, A4:Opcao, A5:Opcao, A6:Opcao, B4:Opcao, B5:Opcao } }} Ficha
 * @typedef {{ ofertaId:string, justificativa:string|null, w:number, notaFinal:number, posicao:number, escolhidaEm:string }} Escolha
 * @typedef {{ id:string, linha:number, nome:string, quantidade:number, caracteristica:string,
 *             status:'pendente'|'concluido'|'nao-encontrado', produtoId:string|null, sugestoes:string[],
 *             escolha:Escolha|null }} Item
 * @typedef {{ numero:number, ano:number, campos:{ numeroProcesso:string, justificativaNecessidade:string,
 *             memoriaCalculo:string, decisaoParcelamento:'parcelar'|'nao-parcelar'|null, [k:string]:any },
 *             atualizadoEm:string }} EtpRascunho
 * @typedef {{ id:string, nome:string, criadoEm:string, status:'processando'|'concluido'|'etp-gerado',
 *             itens:Item[], etp:EtpRascunho|null, iniciadoEm:string, concluidoEm:string|null }} Levantamento
 * @typedef {{ pesos:typeof PESOS_IS_PADRAO, wPadrao:number, parametrosCtp:typeof PARAMETROS_CTP_PADRAO,
 *             vidaUtil:Record<string,number>, fatorEmissao:number }} Configuracoes
 * @typedef {{ schemaVersion:1, sessao:{ email:string }|null, levantamentos:Levantamento[], fichas:Ficha[],
 *             configuracoes:Configuracoes, lixeira:Array<{ token:string, levantamento:Levantamento, expiraEm:number }> }} EstadoDemo
 */
```

Fornecedores, produtos e ofertas **não** são persistidos: vêm sempre do seed (somente leitura). As ofertas avaliadas também não: são recalculadas a cada leitura com w, pesos e parâmetros atuais (REQ-ESC-04 preserva só a escolha).

### 6.2 Processador (`src/mock/processor.js`)

1. Ao iniciar o app e após cada `POST /levantamentos`, o processador procura levantamentos `processando`.
2. Tenta obter a trava `arquivox-demo:lock` (`{ aba: <uuid da aba>, expiraEm }`); renova a cada 2 s; trava vencida (> 5 s) pode ser tomada (RSK-03).
3. Pega o primeiro item `pendente` por `linha`, espera o intervalo (REQ-PRO-02), aplica `encontrarProduto` com os produtos do seed e grava `concluido` + `produtoId`, ou `nao-encontrado` + `sugestoes`.
4. Emite um evento (`EventTarget` em memória + evento `storage` entre abas) para as telas atualizarem.
5. Sem pendentes: status `concluido`, `concluidoEm`, toast REQ-PRO-08.

PRNG: `fnv1a32(str)` para a semente e `mulberry32(seed)` para a sequência; intervalo = `800 + floor(rng() × 1701)`.

## 7. ETP

### 7.1 Mapeamento seção → art. 18, §1º, Lei 14.133/2021

| Seção | Inciso | Origem do conteúdo | Campos do usuário |
| --- | --- | --- | --- |
| 1 Informações básicas | — | nº/ano, campus, data de referência, área requisitante (setor do usuário) | `numeroProcesso`* |
| 2 Descrição da necessidade | I | texto-base com itens e quantidades | `justificativaNecessidade`* |
| 3 Previsão no PCA | II | texto-base | `itemPca` |
| 4 Requisitos da contratação | III | especificação de cada produto + requisitos de sustentabilidade derivados da ficha (selos aceitos, logística reversa, RoHS) | `requisitosAdicionais` |
| 5 Estimativa das quantidades | IV | tabela item · quantidade | `memoriaCalculo`* |
| 6 Levantamento de mercado | V | por item: 3 melhores ofertas (preço, CTP, IS, distância); Quadro 4 marcado com a ficha, para as soluções "Aquisição" e "Locação" (locação: A4 e A5 herdados, A7 = sim); justificativa da escolha | — |
| 7 Estimativa do valor | VI | tabela (TST-ETP-02), total, total por extenso | — |
| 8 Descrição da solução | VII | texto-base | `descricaoSolucao` |
| 9 Parcelamento | VIII | texto-base para cada opção | `decisaoParcelamento`* |
| 10 Resultados pretendidos | IX | diferença de CTP, CO2e evitado, % com logística reversa | — |
| 11 Providências | X | lista-base: capacitação, adequação elétrica, destinação dos equipamentos substituídos | `providencias` |
| 12 Contratações correlatas | XI | "Não há." (padrão editável) | `correlatas` |
| 13 Impactos ambientais | XII | gerado das fichas (A6, A7) e dos critérios B1, B3 das escolhas, com medida mitigadora por impacto | — |
| 14 Declaração de viabilidade | XIII | "Esta equipe de planejamento declara viável esta contratação." + justificativa-base | `justificativaViabilidade` |
| 15 Responsáveis | — | nome, cargo e linha de assinatura em branco do usuário; 2 blocos vazios (Integrante Técnico, Autoridade competente) | — |

\* campo obrigatório (REQ-ETP-05).

### 7.2 `montarConteudoEtp(entrada)`

Entrada: `{ numero, ano, usuario, levantamento, itens, escolhas: Record<itemId, { ofertaId, preco, ctp, is, fornecedor }>, campos }` (apenas itens com escolha). Saída: `{ numero, ano, titulo, cabecalho, secoes: Array<{ id, titulo, obrigatoria, texto, tabela? }>, totalPrevisto, totalPorExtenso, pendencias: string[] }`. `pendencias` = ids das seções com campo obrigatório vazio (após `trim`), em ordem numérica.

### 7.3 Layout do PDF (`src/pdf/EtpDocumento.jsx`)

A4 retrato; margens 2,5 cm; Helvetica embutida (RSK-01); corpo 11 pt, títulos de seção 12 pt negrito, título do documento 14 pt. Cabeçalho em todas as páginas: "UNIVERSIDADE FEDERAL DO CEARÁ – CAMPUS QUIXADÁ" e "Estudo Técnico Preliminar nº N/AAAA". Rodapé: "página X de Y". Numeração hierárquica (2., 2.1). Tabelas com borda de 0,5 pt e cabeçalho repetido em quebras (`fixed`). Valores com `formatarMoeda`. Nenhuma imagem remota.

## 8. Design

### 8.1 Tokens (`src/styles/tokens.css`)

| Token | Valor | Contraste sobre #ffffff |
| --- | --- | --- |
| `--cor-primaria` | #003366 | 12,6:1 |
| `--cor-texto` | #1a202c | 16,3:1 |
| `--cor-texto-secundario` | #4a5568 | 7,5:1 |
| `--cor-sucesso` | #2f855a | 4,5:1 |
| `--cor-alerta` | #975a16 | 5,5:1 |
| `--cor-erro` | #c53030 | 5,5:1 |
| `--cor-fundo` | #f8f9fa | — |
| `--cor-borda` | #e2e8f0 | — (não usar para texto) |
| Selo A / B / C / D | fundo #e6f4ea / #e8f0fe / #fef7e0 / #fdecea com texto #1a202c, letra em negrito e ícone (check, check, alerta, xis) | ≥ 14:1 |
| Espaçamento | 4, 8, 12, 16, 24, 32, 48 px | — |
| Raio | 6 px controles, 10 px cartões | — |
| Fonte | Inter (corpo, 16 px), Merriweather (títulos) | — |

### 8.2 Heurísticas de Nielsen → implementação

| Heurística | Implementação obrigatória |
| --- | --- |
| 1 Visibilidade do estado | `Skeleton` em todo carregamento > 300 ms; `ProgressBar` no processamento; toasts com `role="status"` |
| 2 Mundo real | Termos do glossário; moeda e datas pt-BR; selos A–D iguais ao Quadro 4 |
| 3 Controle e liberdade | URLs reais; "Desfazer" na exclusão; salvamento automático do ETP; restaurar demo |
| 4 Consistência | Só componentes de `components/ui`; um botão primário por tela; ações principais no canto superior direito do conteúdo |
| 5 Prevenção de erros | Validação antes do envio; botões desabilitados com motivo em `title` e texto auxiliar |
| 6 Reconhecer, não lembrar | Autocompletar; resumo do levantamento fixo no editor do ETP; fórmula no `Tooltip` |
| 7 Eficiência | Atalhos `/` (busca) e `n` (novo levantamento) fora de campos de texto; `escolher-melhores` |
| 8 Minimalismo | Tabela de resultado com até 8 colunas; detalhes da oferta em `Drawer` |
| 9 Recuperar de erros | Mensagens "o que houve + o que fazer"; sugestões no item não encontrado |
| 10 Ajuda | `metrica-como-calculado`; página "Sobre os critérios" acessível pelo rodapé da sidebar |

## 9. Testes e variáveis de ambiente

| Variável | Padrão | Usada por | Valor nos E2E |
| --- | --- | --- | --- |
| `VITE_PROCESS_DELAY_MS` | ausente (800–2.500 ms) | `processor.js` | `50` |
| `VITE_API_LATENCY_MS` | ausente (300–900 ms) | `mock/api.js` | `0` |
| `VITE_DATA_REFERENCIA` | ausente (hoje) | `datas.js` | `2026-12-15` |

Configs já entregues: `vitest.config.js` (inclui `tests/unit/**`, cobertura de `src/domain/**`) e `playwright.config.js` (build + preview na porta 4173, Chromium, 1366×768, pt-BR, America/Fortaleza). O agente NÃO DEVE alterar esses dois arquivos.

## 10. Caminho para produção (informativo, fora do escopo)

Cada dado mockado tem fonte real equivalente: B1 via CNPJ → BrasilAPI → Nominatim → OSRM; B2/B3 via ENERGY STAR (API Socrata) e registro EPEAT; A7 via lista de fabricantes associados a entidades gestoras de eletroeletrônicos (Decreto 10.240/2020); A1 via tabela curada; fichas sugeridas por LLM a partir do CATMAT, validadas por servidor. Isso NÃO DEVE ser implementado agora.
