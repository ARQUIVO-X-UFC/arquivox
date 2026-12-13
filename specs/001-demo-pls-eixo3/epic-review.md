---
id: EPIC-REVIEW-001
revisa: [spec.md, plan.md, tasks.md, test-plan.md, AGENTS.md, apresentacao/tests]
rubrica: 0 = pouca ou nenhuma evidência · 1 = parcial · 2 = majoritariamente consistente · 3 = consistente em todos os artefatos
data: 2026-12-13
---

# Revisão da SPEC-001 com o framework EPIC

Autoavaliação do pacote contra as 4 categorias, 10 dimensões e 40 práticas do EPIC (Claudino et al., arXiv:2610.07534). Pontuação global: **29/30**, acima do limiar do terço superior do estudo (≥ 23).

## Por dimensão

| Dimensão | Nota | Evidência principal | Lacuna restante |
| --- | --- | --- | --- |
| E1 Não ambígua | 3 | Glossário com nome de código (spec §2); tabela DEVE/NÃO DEVE/PODE (§0.1); números e faixas explícitos (CSV, critérios, CTP) | — |
| E2 Singular | 3 | Um requisito por linha com ID; casos de borda EDG-* isolados; ASM/DEP/RSK/DEC em tabelas separadas | — |
| E3 Verificável | 3 | 40 critérios Dado/Quando/Então; testes executáveis com valores exatos; definição de pronto go/no-go (§12) | — |
| P1 Controle de dependências | 3 | DEP-01..04 com verificação e ação em falha; dependências por tarefa; RSK com mitigação | — |
| P2 Completude | 3 | Escopo dentro/fora; EDG-01..11; NFR-01..12; seed com invariantes testadas | — |
| I1 Conformidade | 3 | Frontmatter com `schema`; IDs estáveis com prefixos; estrutura Specify → Plan → Tasks | — |
| I2 Consistência | 3 | Mesmos nomes em spec, plano, testes e seed (`notaFinal`, `of-nb-01`, `data-testid`); matriz de rastreabilidade | — |
| I3 Compreensibilidade | 3 | README com ordem de leitura; enquadramento "não é loja nem pesquisa oficial" (§1); persona e histórias | — |
| C1 Disciplina de escopo | 3 | spec.md só descreve comportamento; tecnologia em plan.md; ordem em tasks.md | — |
| C2 Info. de planejamento | 2 | Tipos JSDoc, contrato de API, assinaturas exatas, tarefas com dependências | Textos-base jurídicos do ETP resumidos em uma linha por seção (ASM-07); o agente redige e humanos revisam |

## Por prática

| Código | Prática | Atende | Onde |
| --- | --- | --- | --- |
| E1.1 | Busca explícita de esclarecimentos | Sim | spec §11.5; tasks "Dúvidas"; AGENTS §4 |
| E1.2 | Requisitos quantificados | Sim | REQ-CRI-01..05, REQ-CTP-06/07, NFR-02, NFR-06 |
| E1.3 | Vocabulário delimitado | Sim | spec §2 |
| E1.4 | Consistência normativa | Sim | spec §0.1; AGENTS cabeçalho |
| E1.5 | Limites de escopo e verificação | Sim | spec §3.2; coluna AC/TST em cada requisito |
| E2.1 | Declarações funcionais atômicas | Sim | spec §5 (uma obrigação por REQ) |
| E2.2 | Fatos singulares de arquitetura | Sim | plan §3 (camadas, uma regra por linha) |
| E2.3 | Riscos, suposições e bordas isolados | Sim | spec §9, §11 |
| E2.4 | Definições e cenários singulares | Sim | spec §2, §6 |
| E2.5 | Propriedades de segurança/privacidade singulares | Sim | DEC-03, DEC-06, NFR-01, CNPJ com DV inválido |
| E3.1 | Critérios e resultados mensuráveis | Sim | spec §6; fixtures com valores exatos |
| E3.2 | Cenários e métodos de validação | Sim | test-plan §1–§3 |
| E3.3 | Cobertura abrangente | Sim | test-plan §6 (cada REQ tem AC/teste) |
| E3.4 | Conclusão e prontidão | Sim | spec §12; workflow `/verificar` (GO/NO-GO) |
| P1.1 | Suposições e dependências declaradas | Sim | ASM-01..07, DEP-01..04 |
| P1.2 | Restrições e limites explícitos | Sim | NFR-07; AGENTS §2, §5 |
| P1.3 | Dependências por requisito/tarefa | Sim | tasks "Depende de" |
| P1.4 | Verificação de dependências e falhas | Sim | DEP com "Se falhar"; AGENTS §6 |
| P2.1 | Cobertura funcional | Sim | US-01..08 → REQ |
| P2.2 | Comportamento excepcional | Sim | EDG-01..11; erros por endpoint (plan §5) |
| P2.3 | Restrições técnicas e de qualidade | Sim | NFR-01..12 |
| P2.4 | Planejamento de dependências e entrega | Sim | Fases, pontos de controle C1/C2 |
| P2.5 | Gestão da completude | Sim | Itens em aberto = nenhum bloqueante; processo de dúvidas |
| I1.1 | Estrutura documental padronizada | Sim | Mesma estrutura de frontmatter em todos |
| I1.2 | IDs únicos e estáveis | Sim | spec §0.2 |
| I1.3 | Template declarado e aplicado | Sim | `schema` no frontmatter; checagens mecanizadas nos testes |
| I2.1 | Terminologia padronizada | Sim | Glossário usado em código e UI |
| I2.2 | Notação uniforme | Sim | DEVE/NÃO DEVE; Dado/Quando/Então |
| I2.3 | Alinhamento entre artefatos | Sim | Assinaturas de plan §4 = imports dos testes |
| I2.4 | Estrutura consistente | Sim | Tabelas com as mesmas colunas por tipo |
| I3.1 | Organização por propósito | Sim | Seções numeradas por assunto |
| I3.2 | Contexto e navegação | Sim | README; cabeçalho de leitura em cada arquivo |
| I3.3 | Suporte à compreensão | Sim | Exemplo do notebook; "não é uma loja" |
| C1.1 | Especificação comportamental | Sim | Histórias US-* |
| C1.2 | Produto separado de projeto | Sim | spec × plan × tasks |
| C1.3 | Transição rastreável | Sim | Matriz REQ → AC → TST → T |
| C2.1 | Contexto técnico | Sim | plan §1–§2 |
| C2.2 | Organização de tarefas | Sim | tasks.md |
| C2.3 | Rastreabilidade requisito → tarefa | Sim | test-plan §6 |
| C2.4 | Modelos de dados e evolução | Parcial | Tipos e esquema versionado (plan §6.1); evolução para produção só informativa (plan §10) |

## Verificação prévia dos testes

Antes da entrega, os testes unitários foram rodados contra uma implementação de referência independente (descartada; não faz parte do pacote): **146 testes passaram**, com 99,6% de cobertura das instruções do domínio. Um seed propositalmente fraco falhou em 2 invariantes do TST-SEED-03, o que confirma que o teste barra dados que não sustentam a apresentação. Os testes E2E não puderam ser executados sem a interface; eles fixam o contrato de `data-testid` de spec.md §10.2.
