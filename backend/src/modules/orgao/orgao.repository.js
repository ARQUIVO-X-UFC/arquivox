import { supabase } from "../../database/supabase.js"
export async function createOrgao(nome) {
  const { data, error } = await supabase
    .from("orgaos")
    .insert([{ nome }])
    .select("id, nome")
    .single()
  if (error) throw error
  return data
}
export async function listOrgaos() {
  const { data, error } = await supabase
    .from("orgaos")
    .select("id, nome, created_at")
    .order("nome", { ascending: true })
  if (error) throw error
  return data
}
export async function listOrgaoById(id) {
  const { data, error } = await supabase
    .from("orgaos")
    .select("id, nome, created_at")
    .eq("id", id)
    .single()
  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}
export async function verifyOrgaoNome(nome) {
  const { data, error } = await supabase
    .from("orgaos")
    .select("id")
    .eq("nome", nome)
    .single()
  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}
export async function deleteOrgao(id) {
  const { error } = await supabase.from("orgaos").delete().eq("id", id)
  if (error) throw error
  return true
}
