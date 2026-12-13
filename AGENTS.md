# AGENTS.md — Regras para agentes de IA neste repositório

Estas regras valem para todo agente que trabalhar na **SPEC-001 (demonstração do Eixo 3 do PLS UFC)**. Elas usam linguagem normativa: **DEVE** = obrigatório, **NÃO DEVE** = proibido, **PODE** = permitido. Não existe "deveria".

## 1. Antes de escrever qualquer código

1. Você DEVE ler, nesta ordem e por inteiro: `specs/001-demo-pls-eixo3/README.md`, `spec.md`, `plan.md`, `tasks.md`, `test-plan.md`.
2. Você DEVE ler os testes em `apresentacao/tests/` antes de implementar o módulo que eles testam. Eles são o contrato executável da spec.
3. Precedência em conflito: `spec.md` > testes > `plan.md` > `tasks.md` > este arquivo > seu próprio julgamento.

## 2. Limites de escopo (NFR-07)

- Você DEVE trabalhar somente dentro de `apresentacao/`.
- Você NÃO DEVE criar, alterar ou apagar nada em `backend/`, `frontend/`, `.github/`, na raiz do repositório ou em `specs/`, **exceto** marcar `[x]` e preencher a seção "Dúvidas" de `specs/001-demo-pls-eixo3/tasks.md`.
- Você NÃO DEVE alterar `apresentacao/tests/**`, `apresentacao/vitest.config.js` nem `apresentacao/playwright.config.js`. Você PODE **acrescentar** os arquivos de teste novos pedidos em T-014, T-015 e T-016.
- Você NÃO DEVE implementar nada listado em spec.md §3.2 (fora do escopo), mesmo que pareça útil.

## 3. Como trabalhar

1. Execute as tarefas de `tasks.md` na ordem, respeitando "Depende de". Use o workflow `/implementar-tarefa`.
2. Para cada tarefa: implemente → rode a verificação de "Pronto quando" → só então marque `[x]`.
3. Se um teste falhar, corrija o **código**, nunca o teste. Se você acreditar que o teste está errado, registre em "Dúvidas" e pare aquela tarefa.
4. Nos pontos de controle C1 e C2, você NÃO DEVE avançar enquanto algum teste falhar.
5. Ao fim de cada fase, rode o workflow `/verificar`.

## 4. Ambiguidade e decisões

- Se a spec não responder a uma pergunta, você DEVE registrar `[NEEDS CLARIFICATION: <pergunta>]` em "Dúvidas" de `tasks.md`, adotar a opção que muda menos código e não contradiz nenhum DEVE, e continuar.
- Você NÃO DEVE inventar requisitos, telas, campos ou textos de interface que a spec não peça. Texto de interface não especificado DEVE seguir o tom das mensagens da spec: português do Brasil, frases curtas, "o que houve + o que fazer".
- Você NÃO DEVE renomear identificadores da spec (`REQ-*`, `data-testid`, nomes de funções, chaves do seed).

## 5. Proibições técnicas

- `Math.random`, `window.confirm`, `window.alert`, `window.prompt`, `React.lazy`, `import()` dinâmico (inclusive em JSDoc).
- Qualquer requisição de rede: CDN, fontes remotas, analytics, APIs.
- Links para sites reais e marcas ou modelos reais com selos (DEC-03).
- Textos visíveis que indiquem "demonstração", "mock" ou "dados fictícios" (DEC-04).
- Simular assinatura no ETP (REQ-ETP-09).
- TypeScript, outro gerenciador de pacotes além do npm, ou pacotes listados como proibidos em plan.md §2.

## 6. Dependências externas (P1.4)

| Situação | O que fazer |
| --- | --- |
| `node` < 20 ou ausente | PARE e reporte. Não instale nada no sistema. |
| `npm install` falha por rede | Tente 1 vez mais. Persistindo, PARE e reporte. |
| Pacote sem versão estável compatível com React 19 | Use a versão estável mais recente que aceite React 19. Se nenhuma, PARE e reporte. |
| Navegador do Playwright ausente | `npx playwright install chromium`. Falhando, PARE e reporte. |

## 7. Quando parar e declarar pronto

Você só PODE dizer que terminou quando as 9 verificações de `spec.md` §12 forem verdadeiras e `apresentacao/RELATORIO.md` existir com o resultado de cada uma. Uma tarefa incompleta NÃO DEVE ser marcada `[x]`. Se parar antes, diga exatamente qual tarefa ficou pendente e por quê.

## 8. Commits

Se for fazer commits: um por tarefa, mensagem `T-NNN: <resumo em português>`, sem incluir `node_modules/`, `dist/`, `coverage/`, `test-results/` ou `playwright-report/` (adicione-os a `apresentacao/.gitignore`).
