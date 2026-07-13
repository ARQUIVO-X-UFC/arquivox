import { parse } from "csv-parse/sync"
import { stringify } from "csv-stringify/sync"
export function gerarTemplateCSV() {
  const records = [
    ["nome", "quantidade", "caracteristica"],
    ["Vassoura Piaçava", "10", "Cabo de madeira 1,20m"],
    ["Notebook 15 pol", "2", "Processador i7, 16GB RAM"],
  ]
  return stringify(records, { delimiter: ";" })
}
export function parsearCSV(buffer) {
  const records = parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    delimiter: [";"],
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
export function gerarCSVEnriquecido(itens) {
  const cabecalho = ["item_id", "nome", "quantidade", "caracteristica"]
  const records = [cabecalho]
  for (const item of itens) {
    records.push([
      item.id,
      item.nome,
      item.quantidade,
      item.caracteristica || "",
    ])
  }
  return stringify(records, { delimiter: ";" })
}
export function gerarCSVResultado(itens) {
  const parsePriceToNum = (preco) => {
    if (typeof preco === "number") return preco
    if (typeof preco === "string") {
      const numStr = preco
        .replace(/[R$\s]/g, "")
        .replace(".", "")
        .replace(",", ".")
      const val = parseFloat(numStr)
      return isNaN(val) ? 0 : val
    }
    return 0
  }
  // Descobrir o número máximo de ofertas em qualquer item
  let maxOffers = 0
  for (const row of itens) {
    const res = row.resultado || {}
    if (res.ofertas_encontradas && Array.isArray(res.ofertas_encontradas)) {
      if (res.ofertas_encontradas.length > maxOffers) {
        maxOffers = res.ofertas_encontradas.length
      }
    }
  }
  // Se não tiver nenhuma oferta, garante pelo menos 1 bloco de colunas para fallback
  if (maxOffers === 0) maxOffers = 1
  const cabecalho = [
    "nome",
    "quantidade",
    "caracteristica",
    "categoria_codigo",
    "categoria_nome",
    "preco_medio_estimado",
  ]
  for (let i = 1; i <= maxOffers; i++) {
    cabecalho.push(`fornecedor_${i}`, `preco_${i}`, `link_${i}`)
  }
  const records = [cabecalho]
  for (const row of itens) {
    const res = row.resultado || {}
    const caracteristicaStr = row.caracteristica || ""
    const catNome = res.Categoria || res.categoria_nome || "NÃO CATEGORIZADO"
    let avgPriceStr = ""
    const offerCols = [] // array para guardar [f1, p1, l1, f2, p2, l2...]
    if (
      res.ofertas_encontradas &&
      Array.isArray(res.ofertas_encontradas) &&
      res.ofertas_encontradas.length > 0
    ) {
      const off = res.ofertas_encontradas
      let sum = 0
      let count = 0
      for (let i = 0; i < maxOffers; i++) {
        if (off[i]) {
          const f = off[i].loja || off[i].fonte || ""
          const pVal = parsePriceToNum(off[i].valor)
          const pStr = pVal > 0 ? `R$ ${pVal.toFixed(2).replace(".", ",")}` : ""
          const l = off[i].links_referencia || ""
          offerCols.push(f, pStr, l)
          if (pVal > 0) {
            sum += pVal
            count++
          }
        } else {
          // Preenche com vazio se não houver oferta para este índice
          offerCols.push("", "", "")
        }
      }
      if (count > 0) {
        avgPriceStr = `R$ ${(sum / count).toFixed(2).replace(".", ",")}`
      }
    } else {
      // Fallback pra single price
      const singlePrice = parsePriceToNum(res.Preço || res.preco_estimado || "")
      if (singlePrice > 0) {
        avgPriceStr = `R$ ${singlePrice.toFixed(2).replace(".", ",")}`
        offerCols.push("", avgPriceStr, res.link_referencia || "")
      } else {
        offerCols.push("", "", "")
      }
      // Preenche o resto com vazio para alinhar com maxOffers
      for (let i = 1; i < maxOffers; i++) {
        offerCols.push("", "", "")
      }
    }
    records.push([
      row.nome,
      row.quantidade,
      caracteristicaStr,
      res.categoria_codigo || "",
      catNome,
      avgPriceStr,
      ...offerCols,
    ])
  }
  return stringify(records, { delimiter: ";" })
}
