import { supabase } from "../../database/supabase.js"
export async function createUserProfile(id, nome, orgao_id) {
  const { data, error } = await supabase
    .from("users_profile")
    .insert([{ id, nome, orgao_id, permission_level: 0 }])
    .select()
    .single()
  if (error) throw error
  return data
}
export async function getUserProfile(id) {
  const { data, error } = await supabase
    .from("users_profile")
    .select("*")
    .eq("id", id)
    .single()
  if (error && error.code !== "PGRST116") throw error
  return data
}
