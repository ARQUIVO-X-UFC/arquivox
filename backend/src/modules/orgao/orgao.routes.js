import { Router } from "express"
import {
  createOrgaoController,
  listOrgaosController,
  listOrgaoByIdController,
  deleteOrgaoController,
} from "./orgao.controller.js"
import authMiddleware from "../../shared/middlewares/auth.middleware.js"
import accessMiddleware from "../../shared/middlewares/access.middleware.js"
const router = Router()
router.get("/list", listOrgaosController)
router.get("/list/:id", listOrgaoByIdController)
router.post(
  "/create",
  authMiddleware,
  accessMiddleware(2),
  createOrgaoController,
)
router.delete(
  "/delete/:id",
  authMiddleware,
  accessMiddleware(2),
  deleteOrgaoController,
)
export default router
