---
description: Implementa a próxima tarefa pendente de specs/001-demo-pls-eixo3/tasks.md seguindo a spec e os testes
---

# /implementar-tarefa

1. Abra `specs/001-demo-pls-eixo3/tasks.md` e encontre a primeira tarefa `- [ ]` cujas dependências estão todas `[x]`. Se o usuário informou um `T-NNN`, use essa tarefa (desde que as dependências estejam prontas; se não estiverem, diga quais faltam e pare).
2. Releia, em `spec.md`, cada requisito listado em "Requisitos" da tarefa, e em `plan.md` as seções citadas.
3. Se a tarefa tiver teste já entregue, abra o arquivo de teste e liste os casos que precisam passar.
4. Implemente o mínimo necessário para cumprir os requisitos, dentro de `apresentacao/`.
5. Rode exatamente o comando de "Pronto quando".
6. Se falhar: corrija o código e rode de novo. NÃO altere testes entregues. Depois de 3 tentativas sem sucesso, registre em "Dúvidas" o erro e a hipótese, e pare.
7. Se passar: rode `npm run lint` dentro de `apresentacao/` e corrija o que aparecer.
8. Marque a tarefa como `- [x]` em `tasks.md`.
9. Responda ao usuário com: tarefa concluída, arquivos criados/alterados, comando de verificação e resultado, dúvidas registradas (se houver) e qual é a próxima tarefa.
