import { supabase } from "../../database/supabase.js"
export async function listUsers() {
  const { data, error } = await supabase.from("users_profile").select(`
            id,
            nome,
            permission_level,
            created_at,
            orgao_id,
            orgaos ( nome )
        `)
  if (error) throw error
  return data.map((u) => ({
    id: u.id,
    name: u.nome,
    orgao_id: u.orgao_id,
    orgao_nome: u.orgaos?.nome,
    permission_level: u.permission_level,
    created_at: u.created_at,
  }))
}
export async function listUserById(id) {
  const { data, error } = await supabase
    .from("users_profile")
    .select(
      `
            id,
            nome,
            permission_level,
            created_at,
            orgao_id,
            orgaos ( nome )
        `,
    )
    .eq("id", id)
    .single()
  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return {
    id: data.id,
    name: data.nome,
    orgao_id: data.orgao_id,
    orgao_nome: data.orgaos?.nome,
    permission_level: data.permission_level,
    created_at: data.created_at,
  }
}
export async function deleteUser(id) {
  const { data, error } = await supabase.auth.admin.deleteUser(id)
  if (error) throw error
  return true
}
