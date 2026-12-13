# SPEC-001 — Pacote de especificação (Spec-Driven Development)

Pacote para um agente de IA (Google Antigravity) implementar sozinho a demonstração do Arquivo X focada no Eixo 3 do PLS UFC 2025-2027, escopo UFC Campus Quixadá.

## Arquivos e ordem de leitura

| # | Arquivo | Pergunta que responde | Leitor principal |
| --- | --- | --- | --- |
| 1 | `/AGENTS.md` | Quais regras o agente segue? | Agente (carregado automaticamente) |
| 2 | `spec.md` | **O que** o sistema faz e como se prova que faz? | Agente e humanos |
| 3 | `plan.md` | **Como** construir: stack, arquitetura, tipos, contratos | Agente |
| 4 | `tasks.md` | **Em que ordem**, e quando cada passo está pronto | Agente |
| 5 | `test-plan.md` | Como verificar tudo, incluindo o roteiro manual | Agente e humanos |
| 6 | `epic-review.md` | A spec cumpre as 40 práticas do framework EPIC? | Humanos (revisão) |
| — | `/apresentacao/tests/**` | Contrato executável (Vitest + Playwright) | Agente |
| — | `/.agents/workflows/*.md` | Comandos `/implementar-tarefa` e `/verificar` | Agente |

## Como iniciar no Antigravity

1. Copie o conteúdo deste pacote para a raiz do repositório `arquivox` (as pastas já estão no lugar certo).
2. Abra a pasta do repositório no Antigravity. O `AGENTS.md` da raiz é carregado como regra do workspace.
3. Na conversa com o agente, envie:

```text
Leia AGENTS.md e todos os arquivos de specs/001-demo-pls-eixo3/ antes de começar.
Depois execute /implementar-tarefa repetidamente até concluir T-032.
Ao fim de cada fase, execute /verificar e me mostre a tabela.
Pare e me pergunte somente nas situações de "PARE e reporte" do AGENTS.md.
```

## Mapa do produto

Levantamento (CSV ou digitação) → processamento item a item → ranking por custo total (CTP) e Índice de Sustentabilidade (IS) com peso ajustável → escolha da oferta (com justificativa quando não é a 1ª) → ficha da categoria (Quadro 4 do PLS) → painel do Eixo 3 (Indicador 3.01.11) → ETP em PDF.

## Fontes do domínio

- Plano de Logística Sustentável UFC 2025-2027: Eixo 3 (Objetivo 3.1, Indicador 3.01.11) e capítulo 6 (metodologia de custos indiretos, Quadro 4).
- Lei 14.133/2021, art. 18, §1º e §2º (elementos do ETP).
- ETP nº 1/2026 do IFCE (referência de layout).
- Claudino et al., "O Framework EPIC para Desenvolvimento Orientado a Especificações", arXiv:2610.07534 (práticas usadas para escrever e revisar esta spec).
