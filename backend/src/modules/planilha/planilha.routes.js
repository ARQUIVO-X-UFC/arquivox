import { Router } from "express"
import {
  getTemplateController,
  uploadPlanilhaController,
  listPlanilhasController,
  getPlanilhaByIdController,
  getPlanilhaStatusController,
  downloadPlanilhaController,
  deletePlanilhaController,
  webhookItemResultController,
} from "./planilha.controller.js"
import authMiddleware from "../../shared/middlewares/auth.middleware.js"
import uploadMiddleware from "../../shared/middlewares/upload.middleware.js"
const router = Router()
router.post("/webhook/item-result", webhookItemResultController)
router.get("/template", getTemplateController)
router.post(
  "/upload",
  authMiddleware,
  uploadMiddleware.single("file"),
  uploadPlanilhaController,
)
router.get("/list", authMiddleware, listPlanilhasController)
router.get("/:id", authMiddleware, getPlanilhaByIdController)
router.get("/:id/status", authMiddleware, getPlanilhaStatusController)
router.get("/:id/download", authMiddleware, downloadPlanilhaController)
router.delete("/:id", authMiddleware, deletePlanilhaController)
export default router
