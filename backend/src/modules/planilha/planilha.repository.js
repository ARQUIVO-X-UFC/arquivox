import { supabase } from "../../database/supabase.js"
export async function createPlanilha(
  user_id,
  nome_arquivo,
  total_itens,
  payload_enviado,
  n8n_task_id,
) {
  const { data, error } = await supabase
    .from("planilhas")
    .insert([
      {
        user_id,
        nome_arquivo,
        total_itens,
        payload_enviado,
        n8n_task_id,
        status: "pendente",
      },
    ])
    .select()
    .single()
  if (error) throw error
  return data
}
export async function listPlanilhasByUser(user_id) {
  const { data, error } = await supabase
    .from("planilhas")
    .select(
      "id, user_id, nome_arquivo, status, total_itens, created_at, updated_at",
    )
    .eq("user_id", user_id)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}
export async function getPlanilhaById(id) {
  const { data, error } = await supabase
    .from("planilhas")
    .select("*")
    .eq("id", id)
    .single()
  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}
export async function updatePlanilhaResultado(id, resultado, status) {
  const { data, error } = await supabase
    .from("planilhas")
    .update({ resultado, status })
    .eq("id", id)
    .select()
    .single()
  if (error) throw error
  return data
}
