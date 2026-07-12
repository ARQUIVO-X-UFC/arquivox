import { createClient } from "@supabase/supabase-js"
import "dotenv/config"
const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY
if (!supabaseUrl || !supabaseKey) {
  console.error("SUPABASE_URL ou SUPABASE_KEY ausentes no .env")
}
export const supabase = createClient(supabaseUrl, supabaseKey)
