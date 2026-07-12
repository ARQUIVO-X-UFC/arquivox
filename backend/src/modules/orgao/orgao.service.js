import {
  createOrgao,
  listOrgaos,
  listOrgaoById,
  deleteOrgao,
  verifyOrgaoNome,
} from "./orgao.repository.js"
export async function createOrgaoService({ nome }) {
  if (!nome) throw new Error("Nome do órgão é obrigatório")
  const nomeNormalized = nome.trim().toUpperCase()
  const existing = await verifyOrgaoNome(nomeNormalized)
  if (existing) throw new Error("Já existe um órgão com este nome")
  const orgao = await createOrgao(nomeNormalized)
  if (!orgao) throw new Error("Erro interno ao criar órgão")
  return orgao
}
export async function listOrgaosService() {
  const orgaos = await listOrgaos()
  if (!orgaos) throw new Error("Erro interno ao listar órgãos")
  return orgaos
}
export async function listOrgaoByIdService(id) {
  if (!id) throw new Error("ID inválido")
  const orgao = await listOrgaoById(id)
  if (!orgao) throw new Error("Órgão não encontrado")
  return orgao
}
export async function deleteOrgaoService(id) {
  if (!id) throw new Error("ID inválido")
  const orgao = await listOrgaoById(id)
  if (!orgao) throw new Error("Órgão não encontrado")
  const deleted = await deleteOrgao(id)
  if (!deleted) throw new Error("Erro interno ao deletar órgão")
  return id
}
