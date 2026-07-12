import {
  createPlanilha,
  listPlanilhasByUser,
  getPlanilhaById,
  updatePlanilhaResultado,
} from "./planilha.repository.js"
import {
  gerarTemplateCSV,
  parsearCSV,
  gerarCSVResultado,
} from "../../utils/csv.util.js"
import {
  dispararProcessamento,
  consultarResultado,
} from "../../utils/n8n.util.js"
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
  let n8n_task_id = null
  try {
    n8n_task_id = await dispararProcessamento(file.buffer, file.originalname)
  } catch (e) {
    throw new Error(
      "Falha ao comunicar com o n8n para iniciar o processamento.",
    )
  }
  const planilha = await createPlanilha(
    user_id,
    file.originalname,
    itens.length,
    itens,
    n8n_task_id,
  )
  if (!planilha) throw new Error("Erro interno ao criar planilha")
  return planilha
}
export async function listPlanilhasService(user_id) {
  return await listPlanilhasByUser(user_id)
}
export async function getPlanilhaByIdService(id, user_id) {
  const planilha = await getPlanilhaById(id)
  if (!planilha) throw new Error("Planilha não encontrada")
  return planilha
}
export async function getPlanilhaStatusService(id, user_id) {
  const planilha = await getPlanilhaById(id)
  if (!planilha) throw new Error("Planilha não encontrada")
  if (planilha.status === "concluida" || planilha.status === "erro") {
    return { status: planilha.status }
  }
  if (planilha.n8n_task_id) {
    const taskRow = await consultarResultado(planilha.n8n_task_id)
    if (taskRow) {
      const statusN8n = taskRow.Status
      if (
        statusN8n &&
        (statusN8n.toLowerCase().includes("concluid") ||
          statusN8n.toLowerCase() === "done" ||
          statusN8n.toLowerCase() === "success")
      ) {
        await updatePlanilhaResultado(
          planilha.id,
          taskRow.Resultado,
          "concluida",
        )
        return { status: "concluida" }
      } else if (statusN8n && statusN8n.toLowerCase().includes("erro")) {
        await updatePlanilhaResultado(
          planilha.id,
          taskRow.Resultado || null,
          "erro",
        )
        return { status: "erro" }
      }
    }
  }
  return { status: planilha.status }
}
export async function downloadPlanilhaService(id, user_id) {
  const planilha = await getPlanilhaByIdService(id, user_id)
  if (planilha.status !== "concluida" && planilha.status !== "erro") {
    throw new Error("Planilha ainda não foi totalmente processada")
  }
  if (!planilha.resultado || planilha.resultado.length === 0) {
    throw new Error("Planilha processada mas não possui resultados válidos")
  }
  const csv = gerarCSVResultado(planilha.resultado)
  return { csv, nome_arquivo: `resultado_${planilha.nome_arquivo}` }
}
