import {
  createPlanilha,
  listPlanilhasByUser,
  getPlanilhaById,
  updatePlanilhaStatus,
  updatePlanilhaTaskId,
  deletePlanilha,
  deleteTask,
} from "./planilha.repository.js"
import {
  createItensEmLote,
  getItensByPlanilhaId,
  getProgressoPlanilha,
} from "./planilha_itens.repository.js"
import {
  gerarTemplateCSV,
  parsearCSV,
  gerarCSVEnriquecido,
  gerarCSVResultado,
} from "../../utils/csv.util.js"
import { dispararProcessamento } from "../../utils/n8n.util.js"
export async function gerarTemplateService() {
  return gerarTemplateCSV()
}
export async function uploadPlanilhaService(user_id, file) {
  if (!file) throw new Error("Arquivo CSV não fornecido")
  let itens
  try {
    itens = parsearCSV(file.buffer)
  } catch (e) {
    throw new Error(`Erro ao processar CSV: ${e.message}`)
  }
  if (itens.length === 0) {
    throw new Error("CSV está vazio ou não possui itens válidos")
  }
  const planilha = await createPlanilha(
    user_id,
    file.originalname,
    itens.length,
    null,
  )
  if (!planilha) throw new Error("Erro interno ao criar planilha")
  const itensParaInserir = itens.map((item, idx) => ({
    planilha_id: planilha.id,
    linha: idx + 1,
    nome: item.nome,
    quantidade: item.quantidade,
    caracteristica: item.caracteristica || "",
    status: "pendente",
  }))
  const inseridos = await createItensEmLote(itensParaInserir)
  const csvEnriquecido = gerarCSVEnriquecido(inseridos)
  let n8n_task_id = null
  try {
    const buffer = Buffer.from(csvEnriquecido, "utf-8")
    n8n_task_id = await dispararProcessamento(buffer, file.originalname)
    if (n8n_task_id) {
      await updatePlanilhaTaskId(planilha.id, n8n_task_id)
    }
  } catch (e) {
    console.error("Falha ao comunicar com n8n, mas planilha foi salva", e)
  }
  return planilha
}
export async function listPlanilhasService(user_id) {
  return await listPlanilhasByUser(user_id)
}
export async function getPlanilhaByIdService(id, user_id) {
  const planilha = await getPlanilhaById(id)
  if (!planilha) throw new Error("Planilha não encontrada")
  const itens = await getItensByPlanilhaId(id)
  planilha.resultado = itens
  return planilha
}
export async function getPlanilhaStatusService(id, user_id) {
  const planilha = await getPlanilhaById(id)
  if (!planilha) throw new Error("Planilha não encontrada")
  const progresso = await getProgressoPlanilha(id)
  if (planilha.status === "concluida" || planilha.status === "erro") {
    return { status: planilha.status, progresso }
  }
  if (progresso.pendentes === 0) {
    const novoStatus =
      progresso.erros > 0 && progresso.concluidos === 0 ? "erro" : "concluida"
    await updatePlanilhaStatus(planilha.id, novoStatus)
    if (planilha.n8n_task_id) {
      await deleteTask(planilha.n8n_task_id).catch(() => null)
    }
    return { status: novoStatus, progresso }
  }
  const diff = Date.now() - new Date(planilha.created_at).getTime()
  if (diff > 15 * 60 * 1000) {
    await updatePlanilhaStatus(planilha.id, "erro")
    if (planilha.n8n_task_id) {
      await deleteTask(planilha.n8n_task_id).catch(() => null)
    }
    return { status: "erro", progresso }
  }
  return { status: "pendente", progresso }
}
export async function downloadPlanilhaService(id, user_id) {
  const planilha = await getPlanilhaByIdService(id, user_id)
  if (!planilha.resultado || planilha.resultado.length === 0) {
    throw new Error("Planilha não possui resultados válidos")
  }
  const itens = planilha.resultado
  const csv = gerarCSVResultado(itens)
  return { csv, nome_arquivo: `resultado_${planilha.nome_arquivo}` }
}
export async function deletePlanilhaService(id, user_id) {
  const planilha = await getPlanilhaById(id)
  if (planilha && planilha.n8n_task_id) {
    await deleteTask(planilha.n8n_task_id)
  }
  return await deletePlanilha(id, user_id)
}
