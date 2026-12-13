---
id: TASKS-001
implementa: SPEC-001 via PLAN-001
versao: 1.0.0
data: 2026-12-13
---

# TASKS-001 — Tarefas de implementação

## Como usar este arquivo

- Execute as tarefas **na ordem**. Uma tarefa só começa quando todas as de "Depende de" estão `[x]`.
- `[P]` = pode ser feita em paralelo com as outras `[P]` da mesma fase.
- Cada tarefa tem **Pronto quando**: só marque `[x]` depois de rodar a verificação e ela passar.
- Ao concluir cada tarefa, troque `- [ ]` por `- [x]` na linha do título. Essa é a **única** edição permitida neste arquivo, além da seção "Dúvidas" (NFR-07).
- Os testes em `apresentacao/tests/` já existem e são o contrato. **Não os altere.** Se um teste parecer errado, registre em "Dúvidas" e siga a spec.
- Todos os comandos rodam dentro de `apresentacao/`, salvo indicação.

---

## Fase 0 — Preparação

### - [x] T-001 Verificar o ambiente
- **Requisitos:** DEP-01, DEP-02
- **Passos:** `node -v` (≥ 20) e `npm view react version`.
- **Pronto quando:** os dois comandos funcionam. Se algum falhar, PARE e reporte (não tente contornar).

### - [x] T-002 Criar o projeto em `apresentacao/`
- **Depende de:** T-001
- **Requisitos:** NFR-01, NFR-07, NFR-08, NFR-09; plan.md §2, §3.1
- **Arquivos:** `package.json` (scripts exatos de plan.md §2.1), `vite.config.js`, `eslint.config.js`, `index.html` (`lang="pt-BR"`), `vercel.json`, `src/main.jsx`, `src/App.jsx`, `public/modelos/*`.
- **Regras:** NÃO rode `npm create vite` (a pasta já tem `tests/` e configs). NÃO altere `vitest.config.js` nem `playwright.config.js`. Cheque `peerDependencies` de cada pacote antes de instalar (DEP-03). Rode `npx playwright install chromium` (DEP-04).
- **Pronto quando:** `npm run lint` termina sem erro de configuração e `npx vitest run` falha **apenas** por módulos inexistentes em `src/`.

---

## Fase 1 — Domínio (TDD: os testes já existem)

### - [x] T-003 [P] `format.js` e `datas.js`
- **Depende de:** T-002 · **Requisitos:** NFR-11, glossário "Data de referência"
- **Pronto quando:** `npx vitest run tests/unit/utilitarios.test.js -t "TST-FMT"` passa.

### - [x] T-004 [P] `extenso.js`
- **Depende de:** T-002 · **Requisitos:** REQ-ETP-07; plan.md §4.1
- **Pronto quando:** `npx vitest run tests/unit/utilitarios.test.js -t "TST-EXT"` passa.

### - [x] T-005 [P] `criterios.js`
- **Depende de:** T-002 · **Requisitos:** REQ-CRI-01..06
- **Pronto quando:** `npx vitest run tests/unit/criterios.test.js` passa.

### - [x] T-006 [P] `ctp.js`
- **Depende de:** T-002 · **Requisitos:** REQ-CTP-01..06
- **Pronto quando:** `npx vitest run tests/unit/ctp.test.js` passa.

### - [x] T-007 `scoring.js`
- **Depende de:** T-005, T-006 · **Requisitos:** REQ-IS-01..03, REQ-IS-05, REQ-RNK-01..04
- **Pronto quando:** `npx vitest run tests/unit/scoring.test.js` passa (inclui a ordem do notebook para w = 0,6 / 0,4 / 1 / 0).

### - [x] T-008 [P] `emissoes.js`
- **Depende de:** T-002 · **Requisitos:** REQ-DSH-06
- **Pronto quando:** `npx vitest run tests/unit/utilitarios.test.js -t "TST-EMI"` passa.

### - [x] T-009 [P] `csv.js`
- **Depende de:** T-002 · **Requisitos:** REQ-LEV-03, REQ-LEV-05; spec.md §5.2.1
- **Pronto quando:** `npx vitest run tests/unit/csv-catalogo.test.js -t "TST-CSV"` passa.

### - [x] T-010 [P] `catalogo.js`
- **Depende de:** T-002 · **Requisitos:** REQ-PRO-03, REQ-PRO-04; plan.md §4.1
- **Pronto quando:** `npx vitest run tests/unit/csv-catalogo.test.js -t "TST-CAT"` passa.

### - [x] T-011 [P] `metricas.js`
- **Depende de:** T-002 · **Requisitos:** REQ-DSH-01, REQ-DSH-02
- **Pronto quando:** `npx vitest run tests/unit/metricas-etp.test.js -t "TST-DSH"` passa.

### - [x] T-012 `etp.js`
- **Depende de:** T-004 · **Requisitos:** REQ-ETP-01..03, REQ-ETP-05, REQ-ETP-07, REQ-ETP-09, REQ-ETP-10; plan.md §7
- **Pronto quando:** `npx vitest run tests/unit/metricas-etp.test.js -t "TST-ETP"` passa.

### Ponto de controle C1
`npx vitest run --exclude tests/unit/seed.test.js` passa 100%. Não avance sem isso.

---

## Fase 2 — Backend simulado

### - [x] T-013 Seed
- **Depende de:** C1 · **Requisitos:** spec.md §8 inteira (SEED-*), DEC-03
- **Arquivos:** `src/mock/prng.js`, `src/mock/seed/*.js`
- **Regras:** ofertas do notebook copiadas da fixture (sem `distanciaKm`, que vem do fornecedor); demais ofertas construídas para cumprir §8.5. Rode o teste após cada produto adicionado.
- **Pronto quando:** `npx vitest run tests/unit/seed.test.js` passa.

### - [x] T-014 Persistência `db.js`
- **Depende de:** T-013 · **Requisitos:** NFR-04, EDG-05; plan.md §6.1
- **Pronto quando:** existe teste próprio `tests/unit/db.test.js` (criado pelo agente, com `localStorage` falso) cobrindo: estado inicial = seed; JSON inválido → seed + flag de aviso; `setItem` que lança → estado continua em memória. O teste passa.

### - [x] T-015 `mock/api.js` e `lib/api.js`
- **Depende de:** T-014 · **Requisitos:** plan.md §5 (todas as rotas), REQ-ESC-02, REQ-ESC-04, REQ-FIC-03/04, REQ-ETP-11, REQ-CFG-03
- **Pronto quando:** existe `tests/unit/api.test.js` (criado pelo agente, `VITE_API_LATENCY_MS=0`) cobrindo login válido/inválido, 401 sem sessão, criar levantamento, escolha com e sem justificativa (422), transições de ficha (409), numeração do ETP e restaurar demo. O teste passa.

### - [x] T-016 Processador
- **Depende de:** T-015 · **Requisitos:** REQ-PRO-01..08, NFR-03, RSK-03; plan.md §6.2
- **Pronto quando:** existe `tests/unit/processor.test.js` (timers falsos do Vitest) cobrindo: ordem por linha, `nao-encontrado` com sugestões, retomada após "recarregar" (nova instância lendo o mesmo storage) e trava entre duas instâncias. O teste passa.

### Ponto de controle C2
`npm run test:coverage` passa, inclusive os limites de cobertura.

---

## Fase 3 — Base da interface

### - [x] T-017 Tokens e componentes de UI
- **Depende de:** C2 · **Requisitos:** NFR-06, NFR-10, NFR-12, REQ-IS-04; plan.md §8
- **Arquivos:** `src/styles/*`, `src/components/ui/*`
- **Pronto quando:** `SeloIS` renderiza letra + ícone + cor; `Toast` usa `role="status"`; `Modal` prende o foco e fecha com Esc; `npm run lint` sem erros.

### - [x] T-018 Layout, rotas, sessão e login
- **Depende de:** T-017 · **Requisitos:** REQ-AUT-01..06, EDG-08/09; spec.md §10
- **Pronto quando:** `npx playwright test tests/e2e/01-login.spec.js` passa.

---

## Fase 4 — Levantamentos

### - [x] T-019 Lista de levantamentos
- **Depende de:** T-018 · **Requisitos:** REQ-LEV-01, REQ-LEV-02, REQ-LEV-09
- **Pronto quando:** AC-LEV-01 verificado manualmente e o teste "AC-LEV-05" de `02-levantamento.spec.js` passa.

### - [x] T-020 Novo levantamento
- **Depende de:** T-019 · **Requisitos:** REQ-LEV-03..08, EDG-01
- **Pronto quando:** o teste "AC-LEV-02" passa; AC-LEV-03 e AC-LEV-04 verificados manualmente.

### - [x] T-021 Resultado do levantamento
- **Depende de:** T-020 · **Requisitos:** REQ-PRO-01..08, REQ-RNK-05, REQ-ESC-03, REQ-ESC-05, EDG-07
- **Pronto quando:** `npx playwright test tests/e2e/02-levantamento.spec.js` passa inteiro; AC-PRO-05 verificado manualmente.

---

## Fase 5 — Ofertas, escolha e ficha

### - [x] T-022 Tela do item e ranking
- **Depende de:** T-021 · **Requisitos:** REQ-RNK-03, REQ-RNK-06, REQ-RNK-07, REQ-CRI-07, REQ-CRI-08, REQ-FIC-05
- **Pronto quando:** os testes AC-RNK-01, AC-RNK-02, AC-RNK-04 e AC-CRI-07 de `03-ranking.spec.js` passam; AC-RNK-03, AC-RNK-05 e AC-CRI-08 verificados manualmente.

### - [x] T-023 Escolha e justificativa
- **Depende de:** T-022 · **Requisitos:** REQ-ESC-01, REQ-ESC-02, REQ-ESC-04
- **Pronto quando:** `npx playwright test tests/e2e/03-ranking.spec.js` passa inteiro; AC-ESC-01 e AC-ESC-03 verificados manualmente.

### - [x] T-024 Ficha da categoria
- **Depende de:** T-022 · **Requisitos:** REQ-FIC-01..05
- **Pronto quando:** AC-FIC-01 e AC-FIC-03 verificados manualmente (o E2E completo roda em T-025).

---

## Fase 6 — Painel

### - [x] T-025 Painel do Eixo 3
- **Depende de:** T-023, T-024 · **Requisitos:** REQ-DSH-01..06, EDG-11; spec.md §5.10.1
- **Pronto quando:** `npx playwright test tests/e2e/04-ficha-painel.spec.js` passa; AC-DSH-04 e AC-DSH-05 verificados manualmente.

---

## Fase 7 — ETP

### - [x] T-026 Editor do ETP
- **Depende de:** T-023 · **Requisitos:** REQ-ETP-04..06, REQ-ETP-08, REQ-ETP-11; plan.md §7.1
- **Pronto quando:** AC-ETP-02, AC-ETP-03 e AC-ETP-05 verificados manualmente.

### - [x] T-027 Documento PDF, download e impressão
- **Depende de:** T-026 · **Requisitos:** REQ-ETP-07, REQ-ETP-09, REQ-ETP-10, REQ-ETP-12, RSK-01; plan.md §7.3
- **Pronto quando:** `npx playwright test tests/e2e/05-etp.spec.js` passa e o PDF baixado foi aberto e conferido contra a lista de test-plan.md §5.3.

---

## Fase 8 — Telas de apoio

### - [x] T-028 [P] Fornecedores
- **Depende de:** T-021 · **Requisitos:** REQ-FOR-01
- **Pronto quando:** AC-FOR-01 verificado manualmente.

### - [x] T-029 [P] Configurações
- **Depende de:** T-021 · **Requisitos:** REQ-IS-05, REQ-CTP-07, REQ-CFG-01..03
- **Pronto quando:** AC-CFG-01 e AC-CFG-02 verificados manualmente.

---

## Fase 9 — Qualidade e entrega

### - [x] T-030 Acessibilidade e funcionamento offline
- **Depende de:** T-025, T-027, T-028, T-029 · **Requisitos:** NFR-01, NFR-10, NFR-12
- **Pronto quando:** `npx playwright test tests/e2e/06-qualidade.spec.js` passa.

### - [x] T-031 Varreduras de proibições e isolamento
- **Depende de:** T-030 · **Requisitos:** NFR-03, NFR-07, REQ-LEV-09, spec.md §3.2
- **Pronto quando:** todos os comandos de test-plan.md §4 têm a saída esperada.

### - [x] T-032 Verificação final e relatório
- **Depende de:** T-031 · **Requisitos:** spec.md §12
- **Passos:** `npm run check`; roteiro manual de test-plan.md §5; criar `apresentacao/RELATORIO.md` com: versões instaladas, saída resumida de cada comando, tabela AC manual → resultado (passou/falhou + observação), dúvidas abertas.
- **Pronto quando:** as 9 linhas de spec.md §12 são verdadeiras.

---

## Dúvidas

Registre aqui, no formato `- [NEEDS CLARIFICATION: <pergunta>] — decisão provisória: <o que foi feito> — tarefa: T-NNN`.

(vazio)
