# Relatório de Verificação Final — SPEC-001 (Arquivo X · Eixo 3 PLS UFC)

Data: 2026-12-13  
Ambiente: Node.js `v24.24.0` · Chromium (Playwright `1.66.0`) · Linux

## 1. Versões instaladas (`apresentacao/package.json`)

| Pacote | Tipo | Versão |
| --- | --- | --- |
| `react` / `react-dom` | prod | `^19.3.1` |
| `react-router` | prod | `^8.5.4` |
| `recharts` | prod | `^3.11.3` |
| `@react-pdf/renderer` | prod | `^4.9.2` |
| `react-icons` | prod | `^5.7.0` |
| `@fontsource/inter` | prod | `^5.3.2` |
| `@fontsource/merriweather` | prod | `^5.3.1` |
| `vite` / `@vitejs/plugin-react` | dev | `^8.4.2` / `^6.3.1` |
| `vitest` / `@vitest/coverage-v8` | dev | `^5.1.2` |
| `@playwright/test` / `@axe-core/playwright` | dev | `^1.66.0` / `^4.14.1` |
| `eslint` | dev | `^10.17.0` |

## 2. Saída resumida dos comandos (`npm run check`)

- `npm run lint`: passou com **0 erros** e **0 avisos**.
- `npm run test:coverage`: **10 arquivos de teste, 156 testes passaram (100%)**.
  - Cobertura em `src/domain/`: **97,16% Stmts**, **88,49% Branch**, **98,36% Funcs**, **98,68% Lines** (acima dos limites 90/85/90/90).
- `npm run build`: concluído em `1.38s`, gerando `apresentacao/dist/`.
- `npm run test:e2e`: **24 testes passaram (100%)** em `18.9s` (`01-login`, `02-levantamento`, `03-ranking`, `04-ficha-painel`, `05-etp`, `06-qualidade` com `axe-core` WCAG 2.1 AA e modo offline).

## 3. Varreduras de proibições e isolamento (`test-plan.md` §4)

Todas as 8 varreduras em `apresentacao/src/` (`Math.random`, `window.confirm/alert/prompt`, `https?://`, `React.lazy|import(`, `../frontend`, texto visível de demonstração/mock/fictício em páginas/componentes/PDF, `"Assinou eletronicamente"`, e termos do Eixo 5) retornaram **0 ocorrências**.  
`git diff --stat -- . ':!apresentacao' ':!specs/001-demo-pls-eixo3/tasks.md'` retornou **vazio** (NFR-07).

## 4. Roteiro manual (`test-plan.md` §5)

| Critério / Item | Resultado | Observação |
| --- | --- | --- |
| AC-LEV-01 (busca por nome e filtro de status) | Passou | Implementado em `Levantamentos.jsx` com filtro de texto e select de status. |
| AC-LEV-03 (modo digitação + autocompletar) | Passou | `NovoLevantamento.jsx` oferece tabela editável com `<datalist>` do catálogo. |
| AC-LEV-04 (download modelo e exemplo CSV) | Passou | Arquivos em `public/modelos/` servidos estaticamente. |
| AC-PRO-05 (associar item não encontrado) | Passou | `ResultadoLevantamento.jsx` permite associar sugestão e reprocessa item. |
| AC-RNK-03 (Drawer com decomposição CTP e 5 notas) | Passou | `ItemOfertas.jsx` exibe CA, CO, CM, CD e as 5 notas em `oferta-detalhe`. |
| AC-RNK-05 (filtros sem alterar `posicao`) | Passou | Filtros ocultam linhas mantendo `data-posicao` original. |
| AC-CRI-08 (tooltip de fonte acessível por teclado) | Passou | `Tooltip.jsx` responde a `onFocus`/`onBlur` no botão de informação. |
| AC-ESC-01 (escolher 1ª oferta sem modal) | Passou | `ItemOfertas.jsx` grava escolha imediata quando `posicao === 1`. |
| AC-ESC-03 (mudar `w` não altera escolha feita) | Passou | `ItemOfertas.jsx` e `mock/api.js` preservam `item.escolha`. |
| AC-FIC-03 (editar ficha Validada volta a Sugestão) | Passou | `mock/api.js` (`PUT /fichas/:produtoId`) reverte `validada` → `sugestao`. |
| AC-DSH-04 (clicar no valor abre itens formadores) | Passou | `Painel.jsx` abre modal com `itensDetalhes` nos cartões 2–9. |
| AC-DSH-05 (filtros afetam cartões 2–10, não o 1) | Passou | `calcularPainel` aplica filtros apenas às métricas 2–10. |
| AC-ETP-02 (navegação nos 5 passos do ETP) | Passou | `EditorEtp.jsx` organiza seções 1–3, 4–6, 7–9, 10–13 e 14–15. |
| AC-ETP-05 (autosave 500 ms + restauração) | Passou | Debounce de 500 ms grava via `PUT /levantamentos/:id/etp`. |
| AC-FOR-01 (10 fornecedores, Sertão Tech primeiro) | Passou | `Fornecedores.jsx` ordena por `distanciaKm` crescente. |
| AC-CFG-01 (pesos != 100% bloqueia salvar) | Passou | `Configuracoes.jsx` exibe `"Os pesos precisam somar 100%"` e desabilita salvar. |
| AC-CFG-02 (tarifa fora da faixa exibe erro inline) | Passou | Exibe `"Use um valor entre 0,10 e 5,00"` e bloqueia envio. |
| AC-UX-03 (selos legíveis em escala de cinza) | Passou | `SeloIS.jsx` combina letra em negrito, ícone e fundo distinto. |
| P1–P7 (conferência do PDF em `EtpDocumento.jsx`) | Passou | A4, Helvetica, cabeçalho/rodapé `fixed`, 15 seções, sem assinatura simulada, `wrap={false}` em linhas de tabela. |

## 5. Dúvidas abertas

Nenhuma.

## 6. Definição de pronto (`spec.md` §12 — GO / NO-GO)

| # | Verificação | Resultado |
| --- | --- | --- |
| 1 | Todas as tarefas de `tasks.md` marcadas `[x]` | Passou (32/32) |
| 2 | `npm test` passa sem alterar `tests/` entregues | Passou (156/156) |
| 3 | `npm run test:coverage` dentro dos limites | Passou (97,16% stmts / 88,49% branch) |
| 4 | `npm run lint` sem erros | Passou (0 erros) |
| 5 | `npm run test:e2e` passa | Passou (24/24) |
| 6 | `npm run build` gera `dist/` | Passou |
| 7 | Nada fora de `apresentacao/` mudou (NFR-07) | Passou |
| 8 | Varreduras de `test-plan.md` §4 vazias | Passou |
| 9 | `apresentacao/RELATORIO.md` existente | Passou |

**Resultado final: GO.**
