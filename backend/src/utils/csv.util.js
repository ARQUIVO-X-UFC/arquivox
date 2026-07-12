import { parse } from "csv-parse/sync"
import { stringify } from "csv-stringify/sync"
export function gerarTemplateCSV() {
  const records = [
    ["nome", "quantidade", "caracteristica"],
    ["Vassoura Piaçava", "10", "Cabo de madeira 1,20m"],
    ["Notebook 15 pol", "2", "Processador i7, 16GB RAM"],
  ]
  return stringify(records)
}
export function parsearCSV(buffer) {
  const records = parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    delimiter: [",", ";"],
  })
  const itens = []
  for (let i = 0; i < records.length; i++) {
    const row = records[i]
    if (!row.nome) {
      throw new Error(`Linha ${i + 1}: nome é obrigatório`)
    }
    if (!row.quantidade) {
      throw new Error(`Linha ${i + 1}: quantidade é obrigatória`)
    }
    const qtd = Number(row.quantidade)
    if (isNaN(qtd) || qtd <= 0) {
      throw new Error(
        `Linha ${i + 1}: quantidade deve ser um número maior que zero`,
      )
    }
    itens.push({
      nome: row.nome.trim(),
      quantidade: qtd,
      caracteristica: row.caracteristica ? row.caracteristica.trim() : "",
    })
  }
  return itens
}
export function gerarCSVResultado(itens) {
  const cabecalho = [
    "nome",
    "quantidade",
    "caracteristica",
    "categoria_codigo",
    "categoria_nome",
    "preco_estimado",
    "link_referencia",
  ]
  const records = [cabecalho]
  for (const item of itens) {
    records.push([
      item.nome,
      item.quantidade,
      item.caracteristica || "",
      item.categoria_codigo || "",
      item.categoria_nome || "NÃO CATEGORIZADO",
      item.preco_estimado ? item.preco_estimado.toString() : "",
      item.link_referencia || "",
    ])
  }
  return stringify(records)
}
