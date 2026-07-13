import { supabase } from "../../database/supabase.js"
export async function createPlanilha(
  user_id,
  nome_arquivo,
  total_itens,
  n8n_task_id,
) {
  const { data, error } = await supabase
    .from("planilhas")
    .insert([
      {
        user_id,
        nome_arquivo,
        total_itens,
        n8n_task_id,
        payload_enviado: [],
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
export async function updatePlanilhaStatus(id, status) {
  const { data, error } = await supabase
    .from("planilhas")
    .update({ status })
    .eq("id", id)
    .select()
    .single()
  if (error) throw error
  return data
}
export async function updatePlanilhaTaskId(id, n8n_task_id) {
  const { data, error } = await supabase
    .from("planilhas")
    .update({ n8n_task_id })
    .eq("id", id)
    .select()
    .single()
  if (error) throw error
  return data
}
export async function deletePlanilha(id, user_id) {
  const { error } = await supabase
    .from("planilhas")
    .delete()
    .eq("id", id)
    .eq("user_id", user_id)
  if (error) throw error
  return true
}
export async function deleteTask(taskId) {
  if (!taskId) return
  const { error } = await supabase.from("tasks").delete().eq("taskId", taskId)
  if (error) {
    console.error("Erro ao deletar da tabela tasks:", error)
  }
  return true
}
