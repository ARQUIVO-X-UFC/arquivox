import {
  createOrgaoService,
  listOrgaosService,
  listOrgaoByIdService,
  deleteOrgaoService,
} from "./orgao.service.js"
export async function createOrgaoController(req, res, next) {
  try {
    const orgao = await createOrgaoService(req.body)
    res
      .status(201)
      .json({ message: `Órgão "${orgao.nome}" criado com sucesso`, orgao })
  } catch (e) {
    next(e)
  }
}
export async function listOrgaosController(req, res, next) {
  try {
    const orgaos = await listOrgaosService()
    res.status(200).json(orgaos)
  } catch (e) {
    next(e)
  }
}
export async function listOrgaoByIdController(req, res, next) {
  try {
    const orgao = await listOrgaoByIdService(Number(req.params.id))
    res.status(200).json(orgao)
  } catch (e) {
    next(e)
  }
}
export async function deleteOrgaoController(req, res, next) {
  try {
    const deletedId = await deleteOrgaoService(Number(req.params.id))
    res.status(200).json({ message: `Órgão ${deletedId} deletado com sucesso` })
  } catch (e) {
    next(e)
  }
}
