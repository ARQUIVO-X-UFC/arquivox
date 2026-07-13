import { supabase } from "../../database/supabase.js"
import { createClient } from "@supabase/supabase-js"
import { createUserProfile } from "./user.repository.js"
import { isValidEmail } from "../../utils/validation.util.js"
export async function registerUserService({ name, email, password, orgao_id }) {
  if (!name || !email || !password || !orgao_id) {
    throw new Error("Nome, email, password e orgao_id são obrigatórios")
  }
  if (!isValidEmail(email)) {
    throw new Error("Formato de email inválido")
  }

  const tempClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  const { data: authData, error: authError } = await tempClient.auth.signUp({
    email,
    password,
  })
  if (authError) {
    throw new Error(`Erro ao registrar usuário: ${authError.message}`)
  }
  if (!authData.user) {
    throw new Error("Não foi possível criar o usuário no Supabase")
  }
  try {
    const profile = await createUserProfile(authData.user.id, name, orgao_id)
    return {
      id: authData.user.id,
      email: authData.user.email,
      name: profile.nome,
      orgao_id: profile.orgao_id,
    }
  } catch (profileError) {
    throw new Error(
      `Usuário criado, mas erro ao salvar perfil: ${profileError.message}`,
    )
  }
}
export async function loginUserService({ email, password }) {
  if (!email || !password) {
    throw new Error("Email e password são obrigatórios para login")
  }
  if (!isValidEmail(email)) {
    throw new Error("Formato de email inválido")
  }

  const tempClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  const { data, error } = await tempClient.auth.signInWithPassword({
    email,
    password,
  })
  if (error) {
    throw new Error(`Erro no login: ${error.message}`)
  }
  return data.session
}
