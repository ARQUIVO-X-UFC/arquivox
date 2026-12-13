---
description: Roda a verificação completa da SPEC-001 e reporta pass/fail por item da definição de pronto
---

# /verificar

Rode dentro de `apresentacao/` e monte uma tabela **Verificação · Comando · Resultado (Passou/Falhou) · Observação**:

1. Tarefas: conte `- [x]` e `- [ ]` em `specs/001-demo-pls-eixo3/tasks.md`.
2. `npm test`
3. `npm run test:coverage`
4. `npm run lint`
5. `npm run test:e2e` (pule se as fases 3 a 9 ainda não começaram; marque "Não aplicável ainda")
6. `npm run build`
7. Na raiz do repositório: `git status --porcelain -- . ':!apresentacao' ':!specs/001-demo-pls-eixo3/tasks.md'` (deve sair vazio)
8. As varreduras de `test-plan.md` §4 (cada uma deve sair vazia)
9. Existência de `apresentacao/RELATORIO.md` com o roteiro manual (só na fase 9)

Não corrija nada durante este workflow: apenas reporte. Termine dizendo **GO** se todas as linhas aplicáveis passaram, ou **NO-GO** com a lista do que falhou e a tarefa responsável.
