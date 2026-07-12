import {
  gerarTemplateService,
  uploadPlanilhaService,
  listPlanilhasService,
  getPlanilhaByIdService,
  getPlanilhaStatusService,
  downloadPlanilhaService,
} from "./planilha.service.js"
export async function getTemplateController(req, res, next) {
  try {
    const csv = await gerarTemplateService()
    res.setHeader("Content-Type", "text/csv")
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=template_produtos.csv",
    )
    res.status(200).send(csv)
  } catch (e) {
    next(e)
  }
}
export async function uploadPlanilhaController(req, res, next) {
  try {
    const userId = req.user.id
    const planilha = await uploadPlanilhaService(userId, req.file)
    res
      .status(201)
      .json({ message: "Planilha recebida e em processamento", planilha })
  } catch (e) {
    next(e)
  }
}
export async function listPlanilhasController(req, res, next) {
  try {
    const planilhas = await listPlanilhasService(req.user.id)
    res.status(200).json(planilhas)
  } catch (e) {
    next(e)
  }
}
export async function getPlanilhaByIdController(req, res, next) {
  try {
    const planilha = await getPlanilhaByIdService(req.params.id, req.user.id)
    res.status(200).json(planilha)
  } catch (e) {
    next(e)
  }
}
export async function getPlanilhaStatusController(req, res, next) {
  try {
    const status = await getPlanilhaStatusService(req.params.id, req.user.id)
    res.status(200).json(status)
  } catch (e) {
    next(e)
  }
}
export async function downloadPlanilhaController(req, res, next) {
  try {
    const { csv, nome_arquivo } = await downloadPlanilhaService(
      req.params.id,
      req.user.id,
    )
    res.setHeader("Content-Type", "text/csv")
    res.setHeader("Content-Disposition", `attachment; filename=${nome_arquivo}`)
    res.status(200).send(csv)
  } catch (e) {
    next(e)
  }
}
