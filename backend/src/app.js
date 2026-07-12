import "dotenv/config"
import express from "express"
import cors from "cors"
import userRoutes from "./modules/user/user.routes.js"
import roleRoutes from "./modules/roles/roles.routes.js"
import orgaoRoutes from "./modules/orgao/orgao.routes.js"
import planilhaRoutes from "./modules/planilha/planilha.routes.js"
import swaggerUi from "swagger-ui-express"
import fs from "fs"
import { errorHandler } from "./shared/errors/global.error.js"
const swaggerDocument = JSON.parse(
  fs.readFileSync(new URL("../swagger.json", import.meta.url)),
)
const app = express()
app.use(cors())
app.use(express.json())
app.get("/status", async (req, res) => {
  res.status(200).json({ message: "API is alive (Supabase used for DB)" })
})
app.use("/user", userRoutes)
app.use("/roles", roleRoutes)
app.use("/orgao", orgaoRoutes)
app.use("/planilha", planilhaRoutes)
app.use("/api", swaggerUi.serve, swaggerUi.setup(swaggerDocument))
app.use(errorHandler)
export default app
