import { supabase } from "../../database/supabase.js"
export async function createItensEmLote(itens) {
  if (!itens || itens.length === 0) return []
  const { data, error } = await supabase
    .from("planilha_itens")
    .insert(itens)
    .select()
  if (error) throw error
  return data
}
export async function getItensByPlanilhaId(planilha_id) {
  const { data, error } = await supabase
    .from("planilha_itens")
    .select("*")
    .eq("planilha_id", planilha_id)
    .order("linha", { ascending: true })
  if (error) throw error
  return data
}
export async function updateItemResultado(item_id, resultado) {
  const { data, error } = await supabase
    .from("planilha_itens")
    .update({
      resultado,
      status: "concluida",
      updated_at: new Date().toISOString(),
    })
    .eq("id", item_id)
    .select()
    .single()
  if (error) throw error
  return data
}
export async function getProgressoPlanilha(planilha_id) {
  const { data, error } = await supabase
    .from("planilha_itens")
    .select("status")
    .eq("planilha_id", planilha_id)
  if (error) throw error
  let pendentes = 0
  let concluidos = 0
  let erros = 0
  for (const item of data) {
    if (item.status === "pendente") pendentes++
    else if (item.status === "concluida") concluidos++
    else if (item.status === "erro") erros++
  }
  return { total: data.length, pendentes, concluidos, erros }
}
