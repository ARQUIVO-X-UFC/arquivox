---
id: SPEC-001
titulo: Arquivo X — Demonstração do Eixo 3 do PLS UFC (Campus Quixadá)
schema: spec-driven (Specify → Plan → Tasks → Implement), revisado com o framework EPIC
versao: 1.0.0
status: aprovada para implementação
data: 2026-12-13
artefatos_irmaos: [plan.md, tasks.md, test-plan.md, epic-review.md]
---

# SPEC-001 — Arquivo X: demonstração do Eixo 3 do PLS UFC

> **Ordem de leitura para o agente:** `AGENTS.md` (raiz) → este arquivo → `plan.md` → `tasks.md` → `test-plan.md`.
> Este arquivo diz **o que** o sistema faz. `plan.md` diz **como** construir. `tasks.md` diz **em que ordem**.
> Em conflito entre artefatos, vale esta precedência: `spec.md` > `plan.md` > `tasks.md`. Os testes em
> `apresentacao/tests/` são a forma executável desta spec e têm a mesma autoridade dela.

## 0. Convenções deste documento

### 0.1 Linguagem normativa

| Termo | Significado | Equivalente RFC 2119 |
| --- | --- | --- |
| **DEVE** | Obrigatório. A entrega é reprovada se não cumprir. | MUST / SHALL |
| **NÃO DEVE** | Proibido. A entrega é reprovada se fizer. | MUST NOT |
| **PODE** | Permitido, sem obrigação. Usar só se não conflitar com nenhum DEVE. | MAY |

Esta spec **não usa** "deveria", "idealmente" ou "se possível". Se um trecho parecer opcional e não usar PODE, trate-o como DEVE.

### 0.2 Identificadores

| Prefixo | Artefato | Exemplo |
| --- | --- | --- |
| `REQ-<ÁREA>-NN` | Requisito funcional | `REQ-RNK-03` |
| `NFR-NN` | Requisito não funcional | `NFR-01` |
| `AC-<ÁREA>-NN` | Critério de aceite (Dado/Quando/Então) | `AC-RNK-02` |
| `TST-<ÁREA>-NN` | Teste automatizado (em `apresentacao/tests/`) | `TST-CTP-02` |
| `T-NNN` | Tarefa de implementação (`tasks.md`) | `T-012` |
| `ASM-NN` / `DEP-NN` / `RSK-NN` / `DEC-NN` | Suposição / dependência / risco / decisão registrada | `ASM-03` |
| `SEED-<X>-NN` | Registro obrigatório dos dados de demonstração | `SEED-NB-01` |

Os IDs são estáveis: NÃO DEVEM ser renumerados. Requisito removido vira "(removido)", sem reaproveitar o número.

## 1. Enquadramento do produto

O Arquivo X é um **assistente de levantamento de mercado** para servidores requisitantes de TI da UFC Campus Quixadá. Ele recebe uma lista de itens, encontra ofertas, classifica cada oferta por **custo total da posse** e por **impacto ambiental** (Eixo 3 do Plano de Logística Sustentável UFC 2025-2027) e gera o **Estudo Técnico Preliminar (ETP)** em PDF.

- Este sistema **não é** uma loja, **não é** uma pesquisa de preços oficial para licitação e **não envia** nada ao SEI.
- Esta entrega é uma **demonstração**: todos os dados são mockados no navegador, mas o comportamento DEVE ser indistinguível de um sistema real em operação (latência, processamento assíncrono, persistência).
- A interface **NÃO DEVE** exibir avisos de "demonstração", "mock" ou "dados fictícios" (DEC-04).

**Problema que resolve:** o PLS UFC registra que as contratações não consideram o ciclo de vida do produto e não promovem a redução de impactos ambientais. O Objetivo 3.1 do PLS pede a seleção de produtos de menor impacto. O Indicador 3.01.11 mede listas padronizadas de itens sustentáveis no PCA (linha de base 2 em 2024; metas acumuladas 4, 6 e 7 em 2025, 2026 e 2027).

## 2. Glossário

Termos com significado fixo nesta spec, no plano, nas tarefas, no código e na interface. O agente DEVE usar exatamente estes nomes (I2.1).

| Termo (interface) | Identificador no código | Definição |
| --- | --- | --- |
| Levantamento | `levantamento` | Conjunto de itens que o requisitante quer comprar, criado por CSV ou digitação. |
| Item | `item` | Uma linha do levantamento: nome, quantidade, característica. |
| Produto | `produto` | Entrada do catálogo mockado. Nesta demo, **produto = categoria** (DEC-02). |
| Oferta | `oferta` | Um modelo de um produto vendido por um fornecedor, com preço e atributos. |
| Fornecedor | `fornecedor` | Empresa fictícia que vende ofertas; tem cidade e distância até o campus. |
| Critério de oferta | `notas.B1`… | Critério que varia entre ofertas: B1, B2, B3, A7, A1. Entra no ranking. |
| Critério de categoria | `ficha.criterios.A2`… | Critério igual para todas as ofertas de um produto: A2–A6, B4, B5. Vai para a ficha e o ETP. |
| Ficha da categoria | `ficha` | Registro dos critérios de categoria de um produto, com status Sugestão → Validada → Publicada. |
| Lista sustentável | `ficha` com `status = 'publicada'` | Ficha publicada; conta no Indicador 3.01.11. |
| IS — Índice de Sustentabilidade | `is.valor` | Nota de 0 a 100 da oferta, ponderada pelos critérios de oferta. |
| Selo | `selo` | Letra A/B/C/D derivada do IS. |
| CTP — Custo Total da Posse | `ctp.total` | CA + CO + CM + CD, por unidade, em reais. |
| Peso de custo (w) | `w` | Número em [0, 1] que pondera custo contra sustentabilidade. Padrão 0,6. |
| Nota de custo | `notaCusto` | 100 × CTP mínimo do item ÷ CTP da oferta. |
| Nota final | `notaFinal` | w × notaCusto + (1 − w) × IS. Ordena o ranking. |
| Escolha | `item.escolha` | Oferta selecionada pelo requisitante para um item, com justificativa opcional. |
| Não informado | `null` | Ausência de dado verificável para um critério. Nunca é "zero". |
| Data de referência | `dataReferencia()` | "Hoje" do sistema: `VITE_DATA_REFERENCIA` se definida, senão a data local. |

## 3. Escopo

### 3.1 Dentro do escopo

Login de um único usuário; levantamentos por CSV e por digitação; processamento simulado; critérios, CTP, IS e ranking; escolha de ofertas; ficha da categoria; dashboard do Eixo 3; editor e PDF do ETP; telas de Fornecedores e Configurações.

### 3.2 Fora do escopo (exclusões explícitas)

O agente NÃO DEVE implementar nenhum destes itens, mesmo que pareça útil:

1. Qualquer alteração em `backend/`, `frontend/` ou `.github/` (ver NFR-07).
2. Chamadas a Supabase, n8n ou qualquer API externa.
3. Cadastro, edição ou recuperação de senha de usuários.
4. Perfis ou permissões diferentes (só existe o requisitante).
5. Critérios dos Eixos 1, 2, 4, 5 e 6 do PLS, incluindo ME/EPP e cooperativas (Eixo 5).
6. Categorias fora de TI e eletrônicos; outros campi.
7. Assinatura eletrônica, envio ao SEI, integração com PCA real.
8. Links para sites reais de lojas ou fabricantes.
9. Avisos visuais de ambiente de demonstração.

## 4. Persona e histórias de usuário

**Persona única — Ana Beatriz Moura**, técnica em TI do Campus Quixadá, responsável por planejar compras de equipamentos. Conhece a Lei 14.133 por alto, não é especialista em sustentabilidade e precisa justificar escolhas no ETP.

| ID | História | Requisitos |
| --- | --- | --- |
| US-01 | Como requisitante, quero enviar minha lista de itens em CSV para não digitar tudo de novo. | REQ-LEV-03..07 |
| US-02 | Como requisitante, quero ver cada item ser pesquisado para saber que o sistema está trabalhando. | REQ-PRO-01..07 |
| US-03 | Como requisitante, quero comparar ofertas por custo total e impacto ambiental para escolher a mais vantajosa, não só a mais barata. | REQ-CRI, REQ-CTP, REQ-IS, REQ-RNK |
| US-04 | Como requisitante, quero ajustar quanto pesa o custo contra a sustentabilidade para refletir a prioridade da compra. | REQ-RNK-03 |
| US-05 | Como requisitante, quero registrar e justificar a oferta escolhida para que a justificativa vá para o ETP. | REQ-ESC-01..05 |
| US-06 | Como requisitante, quero validar a ficha da categoria para publicá-la como lista sustentável. | REQ-FIC-01..05 |
| US-07 | Como requisitante, quero ver se o campus está cumprindo a meta do Eixo 3. | REQ-DSH-01..06 |
| US-08 | Como requisitante, quero gerar o ETP em PDF já preenchido para só revisar e completar. | REQ-ETP-01..12 |

## 5. Requisitos funcionais

Cada requisito declara uma única obrigação (E2.1). Coluna **AC/TST** aponta onde ele é verificado.

### 5.1 Autenticação (AUT)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-AUT-01 | O sistema DEVE autenticar somente o usuário do seed (`SEED.usuario`) comparando e-mail (sem diferenciar maiúsculas) e senha. | AC-AUT-01 |
| REQ-AUT-02 | Credenciais inválidas DEVEM exibir exatamente "E-mail ou senha incorretos." em `login-erro`, sem mudar de rota. | AC-AUT-02 |
| REQ-AUT-03 | Toda rota exceto `/login` DEVE redirecionar para `/login` quando não houver sessão. | AC-AUT-03 |
| REQ-AUT-04 | A sessão DEVE persistir ao recarregar a página. | AC-AUT-04 |
| REQ-AUT-05 | O botão "Sair" DEVE encerrar a sessão e levar a `/login`. | AC-AUT-04 |
| REQ-AUT-06 | O sistema NÃO DEVE oferecer tela ou link de cadastro de usuário. | inspeção |

### 5.2 Levantamentos (LEV)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-LEV-01 | `/levantamentos` DEVE listar os levantamentos do mais recente para o mais antigo, com nome, data de criação, status, progresso "X de N" e IS médio das escolhas. | AC-AUT-01 |
| REQ-LEV-02 | A lista DEVE ter busca por nome e filtro por status (Processando, Concluído, ETP gerado). | AC-LEV-01 |
| REQ-LEV-03 | `/levantamentos/novo` DEVE aceitar um arquivo `.csv` de até 1 MB, interpretado por `parseLevantamentoCSV`. | TST-CSV-01, AC-LEV-02 |
| REQ-LEV-04 | Antes do envio, o sistema DEVE mostrar a pré-visualização das linhas válidas (`csv-preview-linha`). | AC-PRO-01 |
| REQ-LEV-05 | Cada erro de validação DEVE aparecer como um `csv-erro` com a mensagem exata da seção 5.2.1, e o botão `csv-enviar` DEVE ficar desabilitado enquanto houver erro. | TST-CSV-02, AC-LEV-02 |
| REQ-LEV-06 | O sistema DEVE permitir criar o levantamento digitando itens numa tabela editável (nome, quantidade, característica), com autocompletar a partir dos nomes do catálogo e as mesmas validações do CSV. | AC-LEV-03 |
| REQ-LEV-07 | O nome do levantamento DEVE ter de 3 a 80 caracteres; o valor inicial DEVE ser o nome do arquivo sem extensão, com `_` trocado por espaço. | AC-LEV-03 |
| REQ-LEV-08 | A tela DEVE oferecer "Baixar modelo CSV" (só o cabeçalho e 2 linhas de exemplo) e "Baixar CSV de exemplo" (o arquivo `levantamento_lab_engenharia_software.csv`). | AC-LEV-04 |
| REQ-LEV-09 | Excluir um levantamento DEVE removê-lo da lista na hora e mostrar um toast com "Desfazer" por 8 segundos; o sistema NÃO DEVE usar `window.confirm`. | AC-LEV-05 |

#### 5.2.1 Regras do CSV

| Regra | Comportamento | Mensagem exata |
| --- | --- | --- |
| Separador | Somente `;`. | — |
| Codificação | UTF-8, com ou sem BOM; quebras `\n` ou `\r\n`. | — |
| Cabeçalho | Linha 1 = `nome;quantidade;caracteristica`, sem diferenciar maiúsculas, com espaços aparados. | `Cabeçalho inválido: esperado nome;quantidade;caracteristica` (linha 1) |
| Linhas em branco | Ignoradas, mas contam na numeração. | — |
| Numeração | `linha` = número da linha no arquivo (cabeçalho = 1). | — |
| `nome` | Obrigatório, aparado, até 120 caracteres. | `Linha N: nome é obrigatório` · `Linha N: nome deve ter no máximo 120 caracteres` |
| `quantidade` | Inteiro de 1 a 100.000, só dígitos. | `Linha N: quantidade deve ser um número inteiro maior que zero` |
| `caracteristica` | Opcional; vazio vira `''`. | — |
| Arquivo sem itens | Nenhuma linha de dados. | `O arquivo não contém itens.` (linha 0) |
| Limite | Mais de 200 linhas de dados (`LIMITE_ITENS`). | `O arquivo excede o limite de 200 itens.` (linha 0); nenhum item é devolvido |

### 5.3 Processamento (PRO)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-PRO-01 | Ao enviar, o sistema DEVE criar o levantamento com status `processando` e todos os itens `pendente`, e navegar para `/levantamentos/:id`. | AC-PRO-01 |
| REQ-PRO-02 | O processador DEVE concluir um item por vez, na ordem de `linha`. O intervalo entre itens DEVE ser `VITE_PROCESS_DELAY_MS` quando definido; senão, um valor de 800 a 2.500 ms gerado por PRNG `mulberry32` com semente = hash FNV-1a de 32 bits do id do levantamento. | AC-PRO-01, NFR-03 |
| REQ-PRO-03 | Item com produto encontrado por `encontrarProduto` DEVE terminar `concluido`, com `produtoId` e as ofertas avaliadas por `avaliarOfertas`. | AC-PRO-02 |
| REQ-PRO-04 | Item sem produto DEVE terminar `nao-encontrado`, com até 3 sugestões de `sugerirProdutos` visíveis em `item-sugestoes`. | AC-PRO-03 |
| REQ-PRO-05 | O requisitante DEVE poder associar um item `nao-encontrado` a um produto sugerido; o item volta a `pendente` e é reprocessado. | AC-PRO-05 |
| REQ-PRO-06 | A tela DEVE mostrar `progresso-processamento` com o texto exato "X de N itens processados" e o tempo decorrido em mm:ss. Itens `nao-encontrado` contam como processados. | AC-PRO-02 |
| REQ-PRO-07 | O processamento DEVE continuar ao trocar de tela e DEVE retomar do ponto onde parou após recarregar a página. | AC-PRO-04 |
| REQ-PRO-08 | Sem itens `pendente`, o levantamento DEVE passar a `concluido` e exibir o toast "Levantamento concluído". | AC-PRO-02 |

### 5.4 Critérios de oferta (CRI)

| ID | Critério | Regra (implementada em `src/domain/criterios.js`) | TST |
| --- | --- | --- | --- |
| REQ-CRI-01 | B1 Distância | `notaDistancia(km)`: ≤ 50 → 100; ≤ 250 → 75; ≤ 1.000 → 50; ≤ 2.000 → 25; > 2.000 → 0. Limites superiores inclusivos. `null` → `null`. Negativo ou não finito → `RangeError`. | TST-CRI-01 |
| REQ-CRI-02 | B2 Selos | `notaSelos({epeat, energyStar})`: EPEAT gold 60, silver 45, bronze 30, ausente 0; ENERGY STAR +40; máximo 100. Objeto `null` → `null`. | TST-CRI-02 |
| REQ-CRI-03 | B3 Eficiência | `notaEficiencia(kwh, kwhMinCategoria)` = 100 × mín ÷ kwh, limitado a 100. `kwh` `null` → `null`. `kwhMinimo(ofertas)` ignora nulos. | TST-CRI-03 |
| REQ-CRI-04 | A7 Logística reversa | `true` → 100; `false` → 0; `null` → `null`. | TST-CRI-04 |
| REQ-CRI-05 | A1 Origem | `CE` → 100; `NE` → 67; `BR` → 33; `EXT` → 0; outro valor → `null`. | TST-CRI-04 |
| REQ-CRI-06 | Conjunto | `notasDaOferta(oferta, kwhMin)` DEVE devolver `{B1, B2, B3, A7, A1}`. | TST-CRI-05 |
| REQ-CRI-07 | Dado ausente | Critério `null` DEVE aparecer como "Não informado", com ícone de alerta e `data-informado="false"`. | AC-CRI-07 |
| REQ-CRI-08 | Fonte | Todo critério informado DEVE mostrar, em tooltip acessível por teclado, a fonte (`oferta.fontes[criterio]`) e a data de consulta. | AC-CRI-08 |
| REQ-CRI-09 | Exclusão | A interface NÃO DEVE exibir critérios do Eixo 5 (porte da empresa, cooperativa, ME/EPP). | inspeção |

### 5.5 Custo total da posse (CTP)

Metodologia do capítulo 6 do PLS UFC: CTP = CA + CO + CM + CD, por unidade.

| ID | Requisito | TST |
| --- | --- | --- |
| REQ-CTP-01 | `calcularCTP(oferta, parametros)` DEVE devolver `{ca, co, cm, cd, total, naoInformados}`, cada valor arredondado a centavos. | TST-CTP-02 |
| REQ-CTP-02 | CA = preço unitário. Preço ≤ 0 DEVE lançar `RangeError`. | TST-CTP-03 |
| REQ-CTP-03 | CO = kWh/ano × tarifa × vida útil (anos). Sem kWh: CO = 0 e `'CO'` em `naoInformados`. | TST-CTP-02/03 |
| REQ-CTP-04 | CM = preço × taxa anual × máx(0, vida útil − garantia). | TST-CTP-02/03 |
| REQ-CTP-05 | CD = 0 se logística reversa = `true`; senão, custo de descarte de REEE. Logística reversa `null` cobra o descarte e inclui `'CD'` em `naoInformados`. | TST-CTP-03 |
| REQ-CTP-06 | `PARAMETROS_CTP_PADRAO` DEVE ser `{tarifaKwh: 0.85, taxaManutencaoAnual: 0.04, custoDescarteREEE: 120}`, congelado. | TST-CTP-01 |
| REQ-CTP-07 | Configurações DEVE permitir editar os parâmetros nas faixas: tarifa 0,10–5,00 R$/kWh; taxa 0–20%; descarte R$ 0–2.000. Fora da faixa, o campo DEVE mostrar erro inline e o valor NÃO DEVE ser salvo. | AC-CFG-02 |

### 5.6 Índice de Sustentabilidade (IS)

| ID | Requisito | TST |
| --- | --- | --- |
| REQ-IS-01 | `calcularIS(notas, pesos)` = Σ peso × nota; critério `null` vale `NOTA_NEUTRA` (50) e entra em `naoInformados` na ordem B1, B2, B3, A7, A1. | TST-IS-02 |
| REQ-IS-02 | `PESOS_IS_PADRAO` DEVE ser `{B1: 0.25, B2: 0.20, B3: 0.20, A7: 0.20, A1: 0.15}`. | TST-IS-01 |
| REQ-IS-03 | `seloIS(v)`: A se v ≥ 80; B se v ≥ 60; C se v ≥ 40; D nos demais. | TST-IS-03 |
| REQ-IS-04 | O selo DEVE ser exibido com letra, cor e ícone juntos; NÃO DEVE depender só da cor. | AC-UX-03 |
| REQ-IS-05 | Configurações DEVE permitir editar os pesos em %, aceitando salvar só quando `validarPesos` for verdadeiro (soma 100%, nenhum negativo, as 5 chaves presentes). | TST-IS-04, AC-CFG-01 |

### 5.7 Ranking (RNK)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-RNK-01 | `notaCusto(ctp, ctpMin)` = 100 × ctpMin ÷ ctp, onde ctpMin é o menor CTP entre as ofertas do item. | TST-RNK-01 |
| REQ-RNK-02 | `notaFinal({notaCusto, is}, w)` = w × notaCusto + (1 − w) × is. w fora de [0, 1] → `RangeError`. | TST-RNK-01 |
| REQ-RNK-03 | As telas de resultado e de item DEVEM ter o controle `peso-custo` (input range, 0 a 1, passo 0,1, padrão `W_PADRAO` = 0,6), rotulado "Prioridade: custo ⟷ sustentabilidade". Mudar o valor DEVE reordenar o ranking em até 100 ms. O valor DEVE ser compartilhado entre as telas durante a sessão. | AC-RNK-01/02 |
| REQ-RNK-04 | Empates na nota final DEVEM ser resolvidos por menor CTP, depois menor distância, depois `id` em ordem alfabética. | TST-RNK-02 |
| REQ-RNK-05 | `/levantamentos/:id` DEVE mostrar uma linha por item com: nome, quantidade, status, melhor oferta, preço, CTP, IS com selo, nº de ofertas e a oferta escolhida. | AC-PRO-02 |
| REQ-RNK-06 | `/levantamentos/:id/itens/:itemId` DEVE comparar até 6 ofertas numa tabela (fornecedor, preço, CTP, IS, selo, nota final). Clicar no nome do fornecedor DEVE abrir o Drawer `oferta-detalhe` com a decomposição do CTP (CA, CO, CM, CD) e o valor, a nota e a fonte de cada critério (`criterio-valor`). | AC-RNK-03 |
| REQ-RNK-07 | A tela de item DEVE ter filtros: só com selo, só com logística reversa, distância máxima (km) e IS mínimo. Filtros NÃO DEVEM alterar `posicao`, só ocultar linhas. | AC-RNK-05 |

### 5.8 Escolha da oferta (ESC)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-ESC-01 | O requisitante DEVE poder escolher uma oferta por item (`oferta-escolher`); a linha escolhida recebe `data-escolhida="true"`. | AC-ESC-01 |
| REQ-ESC-02 | Escolher uma oferta que não está em `posicao` 1 (com o w atual) DEVE exigir justificativa de 10 a 500 caracteres num modal; `justificativa-confirmar` fica desabilitado até o mínimo. | AC-ESC-02 |
| REQ-ESC-03 | O botão `escolher-melhores` DEVE escolher a oferta de posição 1 de cada item `concluido` sem escolha, sem justificativa. | AC-ETP-01 |
| REQ-ESC-04 | Uma escolha DEVE guardar o w, a nota final e a posição do momento; mudar w depois NÃO DEVE alterar escolhas feitas. | AC-ESC-03 |
| REQ-ESC-05 | `gerar-etp` DEVE ficar habilitado só quando todo item `concluido` tem escolha. Itens `nao-encontrado` ficam fora do ETP e são listados num aviso no editor. | AC-ETP-01 |

### 5.9 Ficha da categoria (FIC)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-FIC-01 | `/categorias/:produtoId` DEVE mostrar a ficha com A2 (A renovável · B não renovável), A3 (A reutilizável · B descartável), A4 (A > 10 anos · B 5–10 · C < 5), A5 (A sem · B baixa · C recorrente), A6 (A reciclável · B não reciclável · C perigoso), B4 (A comprovado · B não comprovado), B5 (A conforme RoHS · B não comprovado). | AC-FIC-01 |
| REQ-FIC-02 | O status DEVE seguir Sugestão → Validada → Publicada, exibido em `ficha-status` com esses textos exatos. Enquanto Sugestão, a ficha DEVE mostrar o selo "Sugestão — revise antes de validar". | AC-FIC-01 |
| REQ-FIC-03 | Editar um campo de uma ficha Validada DEVE voltá-la a Sugestão. Ficha Publicada NÃO DEVE ser editável. | AC-FIC-03 |
| REQ-FIC-04 | `ficha-publicar` DEVE ficar habilitado só com a ficha Validada. Publicar DEVE gravar `publicadaEm = dataReferencia()`. | AC-FIC-02 |
| REQ-FIC-05 | A tela de item DEVE ter link para a ficha do produto do item. | AC-FIC-01 |

### 5.10 Dashboard (DSH)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-DSH-01 | `/painel` DEVE mostrar o Indicador 3.01.11 para 2025, 2026 e 2027, com `progressoIndicador`, valores em `indicador-realizado` e `indicador-meta` (atributo `data-ano`). | TST-DSH-01, AC-DSH-01 |
| REQ-DSH-02 | O painel DEVE ter exatamente 10 `metrica-cartao`, na ordem da tabela 5.10.1. | AC-DSH-03 |
| REQ-DSH-03 | Cada cartão DEVE ter `metrica-como-calculado`, que abre a fórmula e a lista de levantamentos de origem. | AC-DSH-03 |
| REQ-DSH-04 | Clicar no valor de um cartão (exceto 1 e 10) DEVE abrir a lista dos itens que formam o valor. | AC-DSH-04 |
| REQ-DSH-05 | O painel DEVE filtrar por período (ano) e por levantamento; o Indicador 3.01.11 ignora os filtros. | AC-DSH-05 |
| REQ-DSH-06 | O CO2e DEVE usar `co2eFrete` com o fator de Configurações (padrão `FATOR_EMISSAO_PADRAO` = 0,1 kg CO2e por t·km), rotulado "estimativa". | TST-EMI-01 |

#### 5.10.1 Métricas

| # | Cartão | Cálculo | Visual |
| --- | --- | --- | --- |
| 1 | Indicador 3.01.11 | `progressoIndicador` por ano | Barras com marcador de meta |
| 2 | Itens com opção sustentável | `percentualItensComOpcaoSustentavel` | % |
| 3 | Escolhas com selo A ou B | escolhas com IS ≥ 60 ÷ escolhas | % |
| 4 | IS médio das escolhas | média ponderada pela quantidade, por mês | Linha |
| 5 | Diferença de CTP | `diferencaCtp`; positivo = economia | R$ + barras por produto |
| 6 | CO2e de frete evitado | Σ co2e(oferta de menor preço) − co2e(escolhida) | kg |
| 7 | Logística reversa | unidades escolhidas com A7 = true ÷ unidades | % |
| 8 | Origem da produção | unidades por A1 (CE, NE, BR, EXT, não informado) | Barras |
| 9 | Resíduo perigoso previsto | unidades de produtos com ficha A6 = C, com A7 da escolha | Tabela |
| 10 | Fornecedores por IS | IS médio das ofertas e nº de escolhas por fornecedor | Tabela ordenável |

### 5.11 ETP (ETP)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-ETP-01 | `montarConteudoEtp(entrada)` DEVE ser função pura e montar o conteúdo a partir do levantamento, das escolhas e dos campos do usuário. | TST-ETP-02 |
| REQ-ETP-02 | O ETP DEVE ter as 15 seções de `SECOES_ETP`, com os títulos exatos de TST-ETP-01, mapeadas aos 13 incisos do art. 18, §1º, da Lei 14.133/2021 (`plan.md` §7). | TST-ETP-01 |
| REQ-ETP-03 | As seções 2, 5, 7, 9 e 14 DEVEM ser marcadas obrigatórias (art. 18, §2º). | TST-ETP-01 |
| REQ-ETP-04 | O editor `/levantamentos/:id/etp` DEVE ter 5 passos (`etp-passo-1`..`5`): 1 = seções 1–3; 2 = 4–6; 3 = 7–9; 4 = 10–13; 5 = 14–15. | AC-ETP-02 |
| REQ-ETP-05 | Campos de preenchimento obrigatório: `numeroProcesso` (seção 1), `justificativaNecessidade` (2), `memoriaCalculo` (5), `decisaoParcelamento` (9, valores `parcelar` ou `nao-parcelar`). Pendências DEVEM aparecer, uma por elemento `etp-pendencias`, em ordem de seção, com os textos exatos "Seção 1: Número do processo", "Seção 2: Justificativa da necessidade", "Seção 5: Memória de cálculo" e "Seção 9: Decisão sobre o parcelamento"; com pendências, `etp-baixar-pdf` DEVE ficar desabilitado. | TST-ETP-02, AC-ETP-03 |
| REQ-ETP-06 | O editor DEVE salvar sozinho, com debounce de 500 ms, e restaurar o conteúdo ao reabrir. | AC-ETP-05 |
| REQ-ETP-07 | A seção 7 DEVE ter a tabela item · descrição · quantidade · valor unitário · valor total, o total previsto e o total por extenso (`valorPorExtenso`). | TST-ETP-02, TST-EXT-01 |
| REQ-ETP-08 | A seção 6 DEVE ter, por item, as 3 melhores ofertas (preço, CTP, IS, distância) e o Quadro 4 do PLS marcado com a ficha do produto. | AC-ETP-04 |
| REQ-ETP-09 | O PDF NÃO DEVE conter a expressão "Assinou eletronicamente" nem simular assinatura; a seção 15 traz nome, cargo e linha de assinatura em branco. | TST-ETP-02 |
| REQ-ETP-10 | O download DEVE usar o nome `nomeArquivoEtp(numero, ano)` = `ETP_<numero>_<ano>_UFC_Quixada.pdf`. | TST-ETP-01, AC-ETP-04 |
| REQ-ETP-11 | `numero` DEVE ser o maior número de ETP do mesmo ano + 1 (começa em 1); `ano` = ano de `dataReferencia()`. | AC-ETP-04 |
| REQ-ETP-12 | Após o primeiro download, o levantamento DEVE passar a `etp-gerado` ("ETP gerado" na lista). `etp-imprimir` DEVE abrir o PDF na caixa de impressão do navegador. | AC-ETP-04 |

### 5.12 Fornecedores e Configurações (FOR, CFG)

| ID | Requisito | AC/TST |
| --- | --- | --- |
| REQ-FOR-01 | `/fornecedores` DEVE listar os 10 fornecedores com nome, cidade/UF, distância (km), faixa B1, nº de ofertas e IS médio, ordenados por distância. | AC-FOR-01 |
| REQ-CFG-01 | `/configuracoes` DEVE permitir editar pesos do IS e w padrão. | AC-CFG-01 |
| REQ-CFG-02 | `/configuracoes` DEVE permitir editar os parâmetros do CTP, a vida útil por produto (1–15 anos) e o fator de emissão (0–1). | AC-CFG-02 |
| REQ-CFG-03 | `config-restaurar` DEVE abrir modal; `modal-confirmar` DEVE apagar todo o estado, recarregar o seed e encerrar a sessão. | TST-E2E-06 |

## 6. Critérios de aceite

Formato: **Dado** contexto, **Quando** ação, **Então** resultado observável. "Automatizado" aponta o teste; "Manual" segue o roteiro de `test-plan.md` §5.

| ID | Dado | Quando | Então | Verificação |
| --- | --- | --- | --- | --- |
| AC-AUT-01 | estado inicial do seed | entro com `requisitante@quixada.ufc.br` / `demo2026` | vou para `/levantamentos`, vejo 3 levantamentos e `usuario-nome` = "Ana Beatriz Moura" | TST-E2E-01 |
| AC-AUT-02 | tela de login | uso senha errada | vejo "E-mail ou senha incorretos." e continuo em `/login` | TST-E2E-01 |
| AC-AUT-03 | sem sessão | abro `/painel` | sou levado a `/login` | TST-E2E-01 |
| AC-AUT-04 | logado | recarrego; depois clico Sair | continuo logado; depois vou a `/login` | TST-E2E-01 |
| AC-LEV-01 | 4 levantamentos | busco "Redes" | vejo só "Laboratório de Redes 2025" | Manual |
| AC-LEV-02 | tela de novo levantamento | envio `csv_invalido.csv` | vejo 4 `csv-erro`, o primeiro "Linha 3: nome é obrigatório", e `csv-enviar` desabilitado | TST-E2E-02 |
| AC-LEV-03 | modo digitação | digito "note" no nome | o autocompletar sugere "Notebook corporativo" | Manual |
| AC-LEV-04 | tela de novo levantamento | clico "Baixar CSV de exemplo" | baixo um arquivo idêntico à fixture | Manual |
| AC-LEV-05 | 3 levantamentos | excluo o primeiro e clico Desfazer | a lista volta a ter 3 | TST-E2E-02 |
| AC-PRO-01 | CSV de exemplo carregado | vejo a prévia e envio | a prévia tem 8 linhas; vou para `/levantamentos/:id` | TST-E2E-02 |
| AC-PRO-02 | levantamento enviado | espero | `status-levantamento` chega a `concluido`, `progresso-processamento` = "8 de 8 itens processados" e o Notebook fica `concluido` | TST-E2E-02 |
| AC-PRO-03 | processamento concluído | olho a Cafeteira | ela está `nao-encontrado`, com `item-sugestoes` visível | TST-E2E-02 |
| AC-PRO-04 | processamento em andamento | recarrego a página | o processamento termina normalmente | TST-E2E-02 |
| AC-PRO-05 | Cafeteira não encontrada | associo a uma sugestão | o item volta a `pendente` e termina `concluido` | Manual |
| AC-RNK-01 | item Notebook aberto, w = 0,6 | olho a 1ª oferta | é "Alencar Distribuidora de TI", CTP "R$ 4.696,95", selo A | TST-E2E-03, TST-RNK-02 |
| AC-RNK-02 | item Notebook aberto | mudo `peso-custo` para 0,4 | a 1ª oferta passa a ser "Sertão Tech Informática" | TST-E2E-03, TST-RNK-02 |
| AC-RNK-03 | item Notebook aberto | abro uma oferta | vejo CA, CO, CM, CD e as 5 notas | Manual |
| AC-RNK-04 | item Notebook aberto, w = 0,6 | procuro MegaHub (menor preço) | ela está na posição 4 | TST-E2E-03 |
| AC-RNK-05 | item Notebook aberto | ligo "só com logística reversa" | Fortal Byte e MegaHub somem; as posições das demais não mudam | Manual |
| AC-CRI-07 | oferta Fortal Byte aberta | olho o critério B2 | `data-informado="false"` e texto "Não informado" | TST-E2E-03 |
| AC-CRI-08 | oferta Alencar aberta | foco o valor de B2 com Tab | o tooltip mostra a fonte e a data | Manual |
| AC-ESC-01 | item Notebook aberto | escolho a 1ª oferta | ela fica `data-escolhida="true"`, sem modal | Manual |
| AC-ESC-02 | item Notebook aberto | escolho Sertão Tech (posição 2) | o modal exige justificativa; após 10+ caracteres e confirmar, ela fica escolhida | TST-E2E-03 |
| AC-ESC-03 | Alencar escolhida com w = 0,6 | mudo w para 0,4 | a escolha continua Alencar | Manual |
| AC-FIC-01 | ficha do notebook | abro `/categorias/notebook-corporativo` | status "Sugestão", selo de revisão, 7 critérios | TST-E2E-04 |
| AC-FIC-02 | ficha em Sugestão | valido e publico | status "Publicada"; indicador 2026 vai de 5 para 6 | TST-E2E-04 |
| AC-FIC-03 | ficha Validada | altero A4 | status volta a "Sugestão" | Manual |
| AC-DSH-01 | seed, data de referência 2026-12-15 | abro o painel | indicador 2025 = 4/4, 2026 = 5/6, 2027 = 5/7 | TST-E2E-04 |
| AC-DSH-03 | painel aberto | conto os cartões | 10 cartões, cada um com "Como é calculado" | TST-E2E-04 |
| AC-DSH-04 | painel aberto | clico no valor do cartão 7 | vejo os itens que formam o valor | Manual |
| AC-DSH-05 | painel aberto | filtro um levantamento | cartões 2–10 mudam; o cartão 1 não | Manual |
| AC-ETP-01 | levantamento do laboratório concluído | clico `escolher-melhores` | `gerar-etp` fica habilitado | TST-E2E-05 |
| AC-ETP-02 | editor aberto | navego pelos 5 passos | cada passo mostra as seções do mapeamento | Manual |
| AC-ETP-03 | editor recém-aberto | olho as pendências | `etp-baixar-pdf` desabilitado e pendências das seções 1, 2, 5 e 9 | TST-E2E-05 |
| AC-ETP-04 | pendências resolvidas | baixo o PDF | arquivo `ETP_<n>_2026_UFC_Quixada.pdf`, começa com `%PDF-`, > 5 KB; lista mostra "ETP gerado" | TST-E2E-05 |
| AC-ETP-05 | campo preenchido | recarrego o editor | o texto continua lá | Manual |
| AC-FOR-01 | qualquer estado | abro `/fornecedores` | 10 linhas, Sertão Tech primeiro | Manual |
| AC-CFG-01 | Configurações | ponho B1 = 30% sem ajustar os outros | "Salvar" fica desabilitado e vejo "Os pesos precisam somar 100%" | Manual |
| AC-CFG-02 | Configurações | ponho tarifa 9,00 | erro inline "Use um valor entre 0,10 e 5,00" e nada é salvo | Manual |
| AC-UX-03 | qualquer selo | vejo em escala de cinza | consigo ler a letra do selo | Manual |

## 7. Requisitos não funcionais

| ID | Requisito | Medida / verificação |
| --- | --- | --- |
| NFR-01 | Depois de carregada, a aplicação DEVE funcionar sem internet. Fontes e ícones DEVEM vir do bundle (`@fontsource/*`, `react-icons`). As rotas NÃO DEVEM usar `React.lazy` nem `import()` dinâmico. | TST-E2E-06 |
| NFR-02 | Trocar de tela DEVE levar menos de 1 s, sem contar a latência simulada; gerar um PDF de até 20 itens DEVE levar menos de 3 s. | Manual |
| NFR-03 | Com o mesmo seed e o mesmo CSV, os resultados DEVEM ser idênticos; só os tempos variam. `Math.random` NÃO DEVE ser usado em `src/`. | `grep -r "Math.random" src` vazio |
| NFR-04 | O estado DEVE ficar em `localStorage`, chave `arquivox-demo:v1`, com `schemaVersion: 1`. JSON inválido ou versão diferente DEVE recarregar o seed e mostrar o toast "Os dados de demonstração foram restaurados." | Manual |
| NFR-05 | Chrome e Edge atuais DEVEM funcionar sem erro no console; Firefox atual sem quebra de layout. | Manual |
| NFR-06 | Em 1366×768 e 1920×1080, nenhuma tela DEVE ter rolagem horizontal; texto de corpo ≥ 16 px. | Manual |
| NFR-07 | O agente NÃO DEVE criar, alterar ou apagar arquivos fora de `apresentacao/`, exceto marcar tarefas em `specs/001-demo-pls-eixo3/tasks.md`. | `git diff --stat -- . ':!apresentacao' ':!specs/001-demo-pls-eixo3/tasks.md'` vazio |
| NFR-08 | `npm run lint` DEVE terminar com 0 erros; `npm test` DEVE passar 100%; cobertura de `src/domain` ≥ 90% linhas, ≥ 85% ramos. | `npm run check` |
| NFR-09 | `npm run build` DEVE gerar site estático em `apresentacao/dist/`, servido na raiz do domínio, com `BrowserRouter` e `apresentacao/vercel.json` reescrevendo toda rota para `/index.html`. | Manual |
| NFR-10 | As telas principais NÃO DEVEM ter violações axe de impacto `serious` ou `critical` (WCAG 2.1 AA). | TST-E2E-06 |
| NFR-11 | Todo texto da interface DEVE estar em português do Brasil; números, moeda e datas DEVEM usar `src/domain/format.js`. | TST-FMT-01 |
| NFR-12 | Texto sobre fundo claro DEVE ter contraste ≥ 4,5:1 (tokens de `plan.md` §8). | TST-E2E-06 |

## 8. Dados de demonstração (seed)

O seed DEVE ficar em `apresentacao/src/mock/seed/` e ser exportado como `SEED` por `index.js`. As invariantes desta seção são verificadas por `tests/unit/seed.test.js` (TST-SEED-01..05).

### 8.1 Usuário (SEED-USR-01)

`{ email: 'requisitante@quixada.ufc.br', senha: 'demo2026', nome: 'Ana Beatriz Moura', cargo: 'Técnica em Tecnologia da Informação', siape: '3141592', setor: 'Coordenação de Tecnologia da Informação — Campus Quixadá' }`

### 8.2 Fornecedores (SEED-FOR-01..10)

Todos fictícios. O CNPJ DEVE ter formato `NN.NNN.NNN/NNNN-NN` e dígito verificador **inválido** (nunca coincide com empresa real). A distância é a rodoviária aproximada até o campus.

| ID | Nome | Cidade/UF | Distância (km) | Perfil |
| --- | --- | --- | --- | --- |
| `forn-sertao` | Sertão Tech Informática | Quixadá/CE | 5 | Revenda local; preço um pouco acima; selos e logística reversa |
| `forn-monoliticos` | Monolíticos Suprimentos de TI | Quixadá/CE | 8 | Periféricos e suprimentos |
| `forn-quixeramobim` | Central Digital Quixeramobim | Quixeramobim/CE | 45 | Revenda regional |
| `forn-alencar` | Alencar Distribuidora de TI | Fortaleza/CE | 165 | Distribuidor corporativo; selos e logística reversa |
| `forn-fortalbyte` | Fortal Byte Comércio | Fortaleza/CE | 165 | Varejo; dados incompletos |
| `forn-cariri` | Cariri Soluções em Informática | Juazeiro do Norte/CE | 380 | Revenda regional |
| `forn-potiguar` | Potiguar Data | Natal/RN | 450 | Integrador de redes |
| `forn-capibaribe` | Capibaribe Tecnologia | Recife/PE | 700 | Distribuidor regional |
| `forn-megahub` | MegaHub Marketplace | São Paulo/SP | 2.900 | Menor preço; sem selos; garantia mínima; importados |
| `forn-paulista` | Paulista Corporativo | Barueri/SP | 2.950 | Fabricante-revenda com selos e logística reversa |

### 8.3 Produtos (SEED-PRD-01..10)

Marcas e modelos DEVEM ser fictícios (ex.: "Vertex", "Nordtech", "Kairo"): o agente NÃO DEVE atribuir selos a modelos reais de marcas reais (DEC-03). Os produtos DEVEM estar nesta ordem.

| ID | Nome exibido | Palavras-chave (casamento) | Faixa de preço (R$) | Vida útil (anos) | Peso (kg) |
| --- | --- | --- | --- | --- | --- |
| `notebook-corporativo` | Notebook corporativo | notebook, laptop | 3.800–5.500 | 5 | 1,6 |
| `desktop-corporativo` | Desktop corporativo | desktop, computador, cpu | 3.500–5.000 | 5 | 6,0 |
| `monitor-24` | Monitor 24 polegadas | monitor | 650–1.200 | 6 | 4,5 |
| `multifuncional-laser` | Multifuncional laser monocromática | multifuncional, impressora | 1.800–3.500 | 5 | 15,0 |
| `nobreak-1500` | Nobreak 1,5 kVA | nobreak, no break, ups | 900–1.700 | 5 | 11,0 |
| `switch-24p` | Switch 24 portas gerenciável | switch | 1.500–3.500 | 7 | 3,0 |
| `access-point-wifi6` | Access point Wi-Fi 6 | access point, ponto de acesso, wi fi, wifi | 800–1.800 | 5 | 0,7 |
| `projetor-3lcd` | Projetor 3LCD | projetor, datashow, data show | 3.000–5.000 | 5 | 3,0 |
| `kit-teclado-mouse` | Kit teclado e mouse | teclado, mouse | 90–200 | 3 | 0,8 |
| `webcam-fullhd` | Webcam Full HD | webcam, camera | 200–450 | 4 | 0,2 |

As faixas são aproximações e PODEM ser recalibradas por humanos no Painel de Preços; o agente NÃO DEVE alterá-las.

### 8.4 Ofertas do notebook (SEED-NB-01..04) — valores exatos

Fixture canônica em `tests/fixtures/notebook.js`. O seed DEVE reproduzi-la campo a campo, nesta ordem.

| ID | Fornecedor | Modelo | Preço | kWh/ano | Garantia | Log. reversa | Selos | Origem | CTP esperado | IS | Nota final (w = 0,6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `of-nb-01` | forn-alencar | Vertex Pro 14 | 4.290 | 15 | 3 | sim | EPEAT gold + ENERGY STAR | BR | 4.696,95 | 83,7 (A) | 93,48 |
| `of-nb-02` | forn-megahub | Kairo Book 14 | 3.890 | 32 | 1 | não | nenhum | EXT | 4.768,40 | 9,4 (D) | 62,85 |
| `of-nb-03` | forn-sertao | Vertex Pro 14 | 4.490 | 15 | 3 | sim | EPEAT gold + ENERGY STAR | BR | 4.912,95 | 89,95 (A) | 93,34 |
| `of-nb-04` | forn-fortalbyte | Nordtech Note 14 | 4.150 | não informado | 1 | não informado | não informado | BR | 4.934,00 | 53,7 (C) | 78,60 |

Ordem esperada: w = 0,6 → 01, 03, 04, 02. w = 0,4 → 03, 01, 04, 02. É o momento central da apresentação: a oferta mais barata (02) fica em último; com prioridade em sustentabilidade, o fornecedor de Quixadá vence.

### 8.5 Demais ofertas (SEED-OFR)

Para os outros 9 produtos o agente DEVE criar as ofertas respeitando **todas** as invariantes abaixo (verificadas por TST-SEED-03):

1. Cada produto tem 4 a 6 ofertas, com preço dentro da faixa do produto.
2. Em pelo menos 4 produtos (contando o notebook), a oferta de menor preço não é a de menor CTP.
3. Em pelo menos 2 produtos, um fornecedor a até 50 km vence com w = 0,6.
4. Em pelo menos 2 produtos, o vencedor muda entre w = 0,6 e w = 1.
5. Todo produto tem ao menos 1 oferta com algum critério não informado (`null`).
6. Todo critério informado tem `fontes[criterio]` não vazio (ex.: `"ENERGY STAR — Vertex Pro 14, consultado em 02/12/2026"`).
7. Nenhum campo de oferta contém `http://` ou `https://`.
8. `kit-teclado-mouse` e `webcam-fullhd` têm `kwhAno: null` em todas as ofertas (consumo desprezível).
9. As ofertas ficam ordenadas por `id` dentro de cada produto; ids no padrão `of-<sigla>-NN`.

### 8.6 Fichas (SEED-FIC-01..10)

Uma ficha por produto (10). `monitor-24` publicada em 2025-06-10; `projetor-3lcd` publicada em 2025-09-01; `switch-24p` publicada em 2026-03-02; as demais em `sugestao` com `publicadaEm: null`. `nobreak-1500` DEVE ter `A6 = 'C'` (bateria chumbo-ácido). Com isso: realizado 2025 = 4 (meta 4), 2026 = 5 (meta 6). Publicar a ficha do notebook na apresentação leva 2026 a 6 e atinge a meta.

### 8.7 Levantamentos históricos (SEED-LEV-01..03)

| Ordem | Nome | Status | Itens | ETP | Criado em |
| --- | --- | --- | --- | --- | --- |
| 1 | Laboratório de Redes 2025 | etp-gerado | 4 a 6, todos com escolha | nº 7/2025 | 2025-08-14 |
| 2 | Renovação da secretaria acadêmica | concluido | 3 a 5, todos com escolha | — | 2026-04-22 |
| 3 | Salas de aula Bloco 2 | concluido | 3 a 5, todos com escolha | — | 2026-09-30 |

Pelo menos 1 escolha histórica DEVE ter justificativa (não foi a 1ª oferta), para o painel mostrar escolhas não óbvias.

## 9. Casos de borda e comportamento excepcional

| ID | Situação | Comportamento exigido |
| --- | --- | --- |
| EDG-01 | Arquivo não `.csv` ou > 1 MB | `csv-erro` "Envie um arquivo .csv de até 1 MB."; nada é lido. |
| EDG-02 | Item duplicado no CSV | Aceito; cada linha vira um item. |
| EDG-03 | Todas as ofertas sem kWh | B3 = `null` em todas; CO = 0 em todas. |
| EDG-04 | Produto com 1 oferta só | notaCusto = 100; ranking com 1 linha. |
| EDG-05 | `localStorage` cheio ou bloqueado | Toast "Não foi possível salvar. As alterações valem só até fechar a aba."; app continua em memória. |
| EDG-06 | Recarregar no meio de um download do ETP | O status só muda após o download concluir; ao voltar, o status não muda. |
| EDG-07 | Levantamento só com itens `nao-encontrado` | Status `concluido`; `gerar-etp` desabilitado com dica "Nenhum item tem ofertas.". |
| EDG-08 | Rota inexistente | Tela 404 com link para `/levantamentos`. |
| EDG-09 | Id de levantamento/item inexistente na URL | Mesma tela 404. |
| EDG-10 | Pesos alterados com levantamento aberto | O ranking recalcula; escolhas feitas não mudam (REQ-ESC-04). |
| EDG-11 | Data de referência fora de 2025–2027 | Painel mostra os 3 anos normalmente; o destaque "ano corrente" fica no ano mais próximo dentro da faixa. |

## 10. Contrato de interface

### 10.1 Rotas

`/login`, `/levantamentos`, `/levantamentos/novo`, `/levantamentos/:id`, `/levantamentos/:id/itens/:itemId`, `/levantamentos/:id/etp`, `/categorias/:produtoId`, `/painel`, `/fornecedores`, `/configuracoes`, `*` (404).

### 10.2 `data-testid` obrigatórios

Os testes E2E dependem destes atributos. O agente NÃO DEVE renomeá-los.

| Área | `data-testid` (atributos extras) |
| --- | --- |
| Login | `login-email`, `login-senha`, `login-entrar`, `login-erro` |
| Navegação | `nav-levantamentos`, `nav-novo`, `nav-painel`, `nav-fornecedores`, `nav-configuracoes`, `nav-sair`, `usuario-nome` |
| Lista | `levantamento-linha`, `levantamento-status`, `levantamento-excluir`, `toast-desfazer` |
| Novo | `csv-input` (input file), `csv-preview-linha`, `csv-erro`, `csv-enviar` |
| Resultado | `status-levantamento` (`data-status`: processando · concluido · etp-gerado), `progresso-processamento`, `item-linha` (`data-item-id`, `data-status`: pendente · concluido · nao-encontrado), `item-abrir`, `item-sugestoes`, `escolher-melhores`, `gerar-etp` |
| Item | `peso-custo` (input range), `oferta-detalhe` (Drawer aberto ao clicar no nome do fornecedor), `oferta-linha` (`data-oferta-id`, `data-posicao`, `data-escolhida`), `oferta-fornecedor`, `oferta-ctp`, `oferta-is`, `oferta-selo`, `oferta-escolher`, `criterio-valor` (`data-criterio`, `data-informado`), `justificativa-campo`, `justificativa-confirmar` |
| Ficha | `ficha-status`, `ficha-validar`, `ficha-publicar` |
| Painel | `metrica-cartao`, `metrica-como-calculado`, `indicador-realizado` (`data-ano`), `indicador-meta` (`data-ano`) |
| ETP | `etp-passo-1`..`etp-passo-5`, `etp-campo-numeroProcesso`, `etp-campo-justificativaNecessidade`, `etp-campo-memoriaCalculo`, `etp-campo-parcelamento` (select: `parcelar` · `nao-parcelar`), `etp-pendencias` (um elemento por pendência; ausente quando não há), `etp-baixar-pdf`, `etp-imprimir` |
| Configurações | `config-restaurar`, `modal-confirmar` |

## 11. Suposições, dependências, riscos e decisões

### 11.1 Suposições (valores padrão; não bloqueiam a implementação)

| ID | Suposição | Valor adotado | Quem confirma |
| --- | --- | --- | --- |
| ASM-01 | Tarifa de energia do campus | R$ 0,85/kWh | Administração do campus |
| ASM-02 | Taxa de manutenção de TI | 4% ao ano | Setor de TI |
| ASM-03 | Custo de destinação de REEE | R$ 120 por unidade | Setor de patrimônio |
| ASM-04 | Pesos do IS e w | 25/20/20/20/15 e 0,6 | SMAUFC (responsável pelo Eixo 3) |
| ASM-05 | Fator de emissão do frete | 0,1 kg CO2e/t·km | — (rotulado estimativa) |
| ASM-06 | Distâncias rodoviárias | tabela 8.2 | Recalcular com OSRM antes da apresentação |
| ASM-07 | Textos-base jurídicos do ETP | `plan.md` §7 | Setor de compras do campus |

### 11.2 Dependências

| ID | Dependência | Como verificar | Se falhar |
| --- | --- | --- | --- |
| DEP-01 | Node.js ≥ 20 e npm | `node -v` | Pare e reporte; não instale outro gerenciador. |
| DEP-02 | Registro npm acessível | `npm view react version` | Pare e reporte. |
| DEP-03 | Compatibilidade de pacotes com React 19 | `npm view <pacote> peerDependencies` antes de instalar | Use a versão estável mais recente cujo peer aceite React 19; se nenhuma, pare e reporte. |
| DEP-04 | Navegador do Playwright | `npx playwright install chromium` | Pare e reporte. |

### 11.3 Riscos

| ID | Risco | Mitigação |
| --- | --- | --- |
| RSK-01 | Fontes do PDF sem acentos | Usar Helvetica embutida do @react-pdf (cobre WinAnsi: ç, ã, º, §); testar AC-ETP-04 visualmente. |
| RSK-02 | E2E lento pela latência simulada | Variáveis de ambiente do `playwright.config.js`. |
| RSK-03 | Processamento duplicado com 2 abas abertas | Trava em `localStorage` (`arquivox-demo:lock`) com expiração de 5 s; só a aba com a trava processa. |

### 11.4 Decisões registradas

| ID | Decisão | Motivo |
| --- | --- | --- |
| DEC-01 | Critérios em 2 níveis: oferta (ranking) e categoria (ficha/ETP) | O Quadro 4 do PLS é aplicado "para cada solução pensada", não por loja. |
| DEC-02 | Produto = categoria nesta demo | Simplicidade; em produção a categoria vem do CATMAT. |
| DEC-03 | Marcas e modelos fictícios | Selos inventados em modelos reais seriam afirmações falsas sobre produtos existentes. |
| DEC-04 | Sem aviso de demonstração na interface | Decisão do usuário. |
| DEC-05 | Perfil único | Decisão do usuário. |
| DEC-06 | Sem simulação de assinatura no ETP | O documento não foi assinado. |

### 11.5 Itens em aberto

Nenhum item bloqueia a implementação. Se o agente encontrar uma ambiguidade não resolvida por esta spec, ele DEVE registrá-la em `tasks.md`, seção "Dúvidas", como `[NEEDS CLARIFICATION: <pergunta>]`, adotar a opção mais conservadora (a que muda menos código e não contradiz nenhum DEVE) e seguir.

## 12. Definição de pronto (go / no-go)

A entrega só está pronta quando **todas** as linhas abaixo forem verdadeiras. Qualquer falha = no-go.

| # | Verificação | Comando ou método |
| --- | --- | --- |
| 1 | Todas as tarefas de `tasks.md` marcadas `[x]` | inspeção |
| 2 | Testes unitários passam, sem alterar arquivos de `tests/` | `npm test` |
| 3 | Cobertura de `src/domain` dentro dos limites | `npm run test:coverage` |
| 4 | Lint sem erros | `npm run lint` |
| 5 | E2E passa | `npm run test:e2e` |
| 6 | Build gera `dist/` | `npm run build` |
| 7 | Nada fora de `apresentacao/` mudou (NFR-07) | `git diff --stat` |
| 8 | Nenhum `Math.random`, `window.confirm`, `window.alert` ou `http` em `src/` | `grep` de `test-plan.md` §4 |
| 9 | Roteiro manual de `test-plan.md` §5 executado e registrado | relatório |
