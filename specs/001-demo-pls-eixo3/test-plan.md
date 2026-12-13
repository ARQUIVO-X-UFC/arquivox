---
id: TESTPLAN-001
verifica: SPEC-001
versao: 1.0.0
data: 2026-12-13
---

# TESTPLAN-001 — Plano de testes e critérios de aceite

## 1. Estratégia

| Nível | Ferramenta | Onde | Quem escreve | O que prova |
| --- | --- | --- | --- | --- |
| Unitário — domínio | Vitest | `tests/unit/{criterios,ctp,scoring,utilitarios,csv-catalogo,metricas-etp}.test.js` | **Já entregue** (contrato) | Fórmulas, regras e mensagens exatas |
| Unitário — seed | Vitest | `tests/unit/seed.test.js` | **Já entregue** (contrato) | Os dados sustentam o roteiro da apresentação |
| Unitário — mock | Vitest | `tests/unit/{db,api,processor}.test.js` | Agente (T-014..T-016) | Persistência, endpoints, processamento |
| Ponta a ponta | Playwright | `tests/e2e/0{1..6}-*.spec.js` | **Já entregue** (contrato) | Fluxos do usuário e `data-testid` |
| Acessibilidade | axe-core via Playwright | `tests/e2e/06-qualidade.spec.js` | **Já entregue** | WCAG 2.1 AA sem violações graves |
| Manual | Roteiro §5 | `RELATORIO.md` | Agente executa e registra | O que automação não cobre bem (visual, PDF, teclado) |

Abordagem: **TDD**. Os testes entregues falham no início (os módulos não existem) e o agente implementa até passarem. O agente NÃO DEVE editar os testes entregues, as fixtures nem `vitest.config.js`/`playwright.config.js`.

Valores de referência foram verificados contra uma implementação independente antes da entrega: 146 testes unitários (incluindo o seed) passaram juntos, com cobertura de 99,6% das instruções do domínio.

## 2. Como rodar

```bash
cd apresentacao
npm test                 # unitários
npm run test:coverage    # unitários + limites de cobertura (src/domain: 90% linhas/funções/instruções, 85% ramos)
npm run test:e2e         # build + preview + Playwright (Chromium)
npm run check            # tudo, na ordem da definição de pronto
```

## 3. Inventário de testes automatizados

| Teste | Arquivo | Verifica |
| --- | --- | --- |
| TST-CRI-01..05 | criterios.test.js | REQ-CRI-01..06 |
| TST-CTP-01..03 | ctp.test.js | REQ-CTP-01..06 |
| TST-IS-01..04 | scoring.test.js | REQ-IS-01..03, REQ-IS-05 |
| TST-RNK-01..02 | scoring.test.js | REQ-RNK-01, 02, 04; AC-RNK-01/02 (domínio) |
| TST-FMT-01..02 | utilitarios.test.js | NFR-11; correção do bug de `parsePreco` do frontend |
| TST-EXT-01 | utilitarios.test.js | REQ-ETP-07 |
| TST-EMI-01 | utilitarios.test.js | REQ-DSH-06 |
| TST-CSV-01..02 | csv-catalogo.test.js | REQ-LEV-03, REQ-LEV-05, spec §5.2.1 |
| TST-CAT-01 | csv-catalogo.test.js | REQ-PRO-03, REQ-PRO-04 |
| TST-DSH-01..02 | metricas-etp.test.js | REQ-DSH-01, REQ-DSH-02 |
| TST-ETP-01..02 | metricas-etp.test.js | REQ-ETP-01..03, 05, 07, 09, 10 |
| TST-SEED-01..05 | seed.test.js | spec §8 |
| TST-E2E-01 | 01-login.spec.js | AC-AUT-01..04 |
| TST-E2E-02 | 02-levantamento.spec.js | AC-LEV-02, AC-LEV-05, AC-PRO-01..04 |
| TST-E2E-03 | 03-ranking.spec.js | AC-RNK-01, 02, 04; AC-CRI-07; AC-ESC-02 |
| TST-E2E-04 | 04-ficha-painel.spec.js | AC-FIC-01, AC-FIC-02, AC-DSH-01, AC-DSH-03 |
| TST-E2E-05 | 05-etp.spec.js | AC-ETP-01, 03, 04 |
| TST-E2E-06 | 06-qualidade.spec.js | NFR-01, NFR-10, REQ-CFG-03 |

## 4. Varreduras obrigatórias (T-031)

Rodar dentro de `apresentacao/`. Saída esperada: **nenhuma linha**, salvo o primeiro comando de isolamento.

```bash
grep -rn "Math.random" src/                                  # NFR-03
grep -rnE "window\.(confirm|alert|prompt)" src/              # REQ-LEV-09, heurística 3
grep -rnE "https?://" src/ --include=*.js --include=*.jsx    # NFR-01, SEED-OFR 7
grep -rnE "React\.lazy|import\(" src/                        # NFR-01
grep -rnE "from ['\"]\.\./\.\./frontend|from ['\"]\.\./frontend" src/   # NFR-07
grep -rniE "demonstra[çc][ãa]o|mock|fict[íi]ci" src/pages src/components src/pdf   # DEC-04 (texto visível)
grep -rn "Assinou eletronicamente" src/                      # REQ-ETP-09
grep -rniE "ME/EPP|microempresa|cooperativa" src/pages src/components src/pdf      # REQ-CRI-09
```

Isolamento (na raiz do repositório): `git status --porcelain -- . ':!apresentacao' ':!specs/001-demo-pls-eixo3/tasks.md'` DEVE sair vazio (NFR-07).

> Observação: a varredura de `import(` também pega tipos JSDoc no formato `import('...')`; NÃO use essa sintaxe, declare os tipos no próprio arquivo ou com `@typedef`. A varredura de "mock" vale só para texto visível. Nomes de pasta e de variáveis em `src/mock/` são permitidos; se a palavra aparecer em `src/pages`, `src/components` ou `src/pdf`, confira se é texto exibido.

## 5. Roteiro manual

Execute com `npm run build && npm run preview` (sem as variáveis de E2E, para ver a latência real), janela 1366×768. Registre cada linha em `RELATORIO.md` como **Passou** ou **Falhou + observação**.

### 5.1 Critérios de aceite manuais

AC-LEV-01, AC-LEV-03, AC-LEV-04, AC-PRO-05, AC-RNK-03, AC-RNK-05, AC-CRI-08, AC-ESC-01, AC-ESC-03, AC-FIC-03, AC-DSH-04, AC-DSH-05, AC-ETP-02, AC-ETP-05, AC-FOR-01, AC-CFG-01, AC-CFG-02, AC-UX-03 (texto em spec.md §6).

### 5.2 Heurísticas e acessibilidade

| # | Verificação | Passa se |
| --- | --- | --- |
| H1 | Enviar o CSV e observar | barra de progresso e itens mudando um a um, sem tela congelada |
| H3 | Botão voltar do navegador em cada tela | volta à tela anterior do app |
| H5 | Passar o mouse em botão desabilitado | aparece o motivo |
| H9 | Provocar cada erro do CSV | mensagem diz o que houve e o que fazer |
| A1 | Fazer o fluxo completo só com teclado | todos os controles alcançáveis, foco visível |
| A2 | Zoom 200% | nada some nem se sobrepõe |
| A3 | Painel em escala de cinza (DevTools → Rendering → Emulate vision deficiencies → Achromatopsia) | selos e gráficos legíveis pela letra/rótulo |

### 5.3 Conferência do PDF

| # | Verificação |
| --- | --- |
| P1 | Cabeçalho e rodapé "página X de Y" em todas as páginas |
| P2 | Acentos, "ç", "º" e "§" corretos |
| P3 | 15 seções na ordem, com numeração hierárquica |
| P4 | Seção 6 com as 3 melhores ofertas por item e o Quadro 4 marcado |
| P5 | Seção 7 com tabela, total e total por extenso coerentes |
| P6 | Seção 15 com linhas de assinatura em branco e sem "Assinou eletronicamente" |
| P7 | Nenhuma tabela cortada no meio de uma linha |

### 5.4 Ensaio da apresentação (8 minutos)

1. Login → lista com 3 levantamentos.
2. Novo levantamento com o CSV de exemplo → processamento ao vivo → Cafeteira não encontrada.
3. Item Notebook: MegaHub (mais barata) em 4º; Alencar em 1º com CTP R$ 4.696,95.
4. Controle para 0,4 → Sertão Tech (Quixadá) passa a 1º.
5. Ficha do notebook: validar e publicar.
6. Painel: Indicador 3.01.11 de 2026 vai de 5 para 6 e atinge a meta.
7. Escolher melhores → Gerar ETP → completar pendências → baixar PDF.

Passa se o roteiro roda sem erro e em até 8 minutos.

## 6. Matriz de rastreabilidade

| Requisito | Critério de aceite | Teste | Tarefa |
| --- | --- | --- | --- |
| REQ-AUT-01..05 | AC-AUT-01..04 | TST-E2E-01 | T-018 |
| REQ-AUT-06 | — | inspeção (§4) | T-018 |
| REQ-LEV-01, 02 | AC-AUT-01, AC-LEV-01 | TST-E2E-01, manual | T-019 |
| REQ-LEV-03..05 | AC-LEV-02, AC-PRO-01 | TST-CSV-01..02, TST-E2E-02 | T-009, T-020 |
| REQ-LEV-06..08 | AC-LEV-03, AC-LEV-04 | manual | T-020 |
| REQ-LEV-09 | AC-LEV-05 | TST-E2E-02, §4 | T-019 |
| REQ-PRO-01..08 | AC-PRO-01..05 | TST-CAT-01, processor.test, TST-E2E-02 | T-010, T-016, T-021 |
| REQ-CRI-01..06 | — | TST-CRI-01..05 | T-005 |
| REQ-CRI-07, 08 | AC-CRI-07, AC-CRI-08 | TST-E2E-03, manual | T-022 |
| REQ-CRI-09 | — | §4 | T-031 |
| REQ-CTP-01..06 | AC-RNK-01 | TST-CTP-01..03 | T-006 |
| REQ-CTP-07 | AC-CFG-02 | manual | T-029 |
| REQ-IS-01..03, 05 | AC-CFG-01 | TST-IS-01..04 | T-007, T-029 |
| REQ-IS-04 | AC-UX-03 | manual | T-017 |
| REQ-RNK-01..04 | AC-RNK-01, 02, 04 | TST-RNK-01..02, TST-E2E-03 | T-007, T-022 |
| REQ-RNK-05..07 | AC-PRO-02, AC-RNK-03, AC-RNK-05 | TST-E2E-02, manual | T-021, T-022 |
| REQ-ESC-01..05 | AC-ESC-01..03, AC-ETP-01 | api.test, TST-E2E-03, TST-E2E-05 | T-015, T-023, T-021 |
| REQ-FIC-01..05 | AC-FIC-01..03 | api.test, TST-E2E-04 | T-015, T-024 |
| REQ-DSH-01..06 | AC-DSH-01..05 | TST-DSH-01..02, TST-EMI-01, TST-E2E-04 | T-011, T-025 |
| REQ-ETP-01..03, 07, 09, 10 | AC-ETP-04 | TST-ETP-01..02, TST-EXT-01 | T-012 |
| REQ-ETP-04..06, 08, 11, 12 | AC-ETP-01..05 | api.test, TST-E2E-05, manual | T-026, T-027 |
| REQ-FOR-01 | AC-FOR-01 | manual | T-028 |
| REQ-CFG-01..03 | AC-CFG-01..02 | TST-E2E-06, manual | T-029 |
| NFR-01 | — | TST-E2E-06, §4 | T-030 |
| NFR-03 | — | §4, processor.test | T-016, T-031 |
| NFR-04 | — | db.test | T-014 |
| NFR-07 | — | §4 | T-031 |
| NFR-08 | — | `npm run check` | T-032 |
| NFR-10, 12 | AC-UX-03 | TST-E2E-06, §5.2 | T-017, T-030 |
| NFR-11 | — | TST-FMT-01 | T-003 |
| spec §8 (seed) | AC-RNK-01/02, AC-DSH-01 | TST-SEED-01..05 | T-013 |
