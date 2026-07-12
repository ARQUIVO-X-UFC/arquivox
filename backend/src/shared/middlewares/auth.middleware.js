import { supabase } from "../../database/supabase.js"
async function auth(req, res, next) {
  if (!req.headers || !req.headers.authorization) {
    return res.status(401).json({ error: "Authorization header missing" })
  }
  const token = req.headers.authorization.replace("Bearer ", "")
  if (!token) {
    return res.status(401).json({ error: "Token missing" })
  }
  try {
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data.user) {
      return res.status(401).json({ error: "Invalid or expired token" })
    }
    req.user = data.user
    const { data: profile } = await supabase
      .from("users_profile")
      .select("orgao_id, permission_level")
      .eq("id", req.user.id)
      .single()
    if (profile) {
      req.user.orgao_id = profile.orgao_id
      req.user.permission_level = profile.permission_level
    }
    return next()
  } catch (e) {
    return res.status(401).json({ error: "Invalid or expired token" })
  }
}
export default auth
