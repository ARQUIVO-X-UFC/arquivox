import "dotenv/config"
export async function dispararProcessamento(fileBuffer, fileName) {
  const url = process.env.N8N_WEBHOOK_START
  if (!url) {
    console.warn(
      "N8N_WEBHOOK_START não configurado. Retornando taskId mockado (123).",
    )
    return 123
  }
  try {
    const formData = new FormData()
    const blob = new Blob([fileBuffer], { type: "text/csv" })
    formData.append("data", blob, fileName || "planilha.csv")
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    })
    if (!response.ok) {
      throw new Error(`Erro ao disparar webhook n8n: Status ${response.status}`)
    }
    const textData = await response.text()
    let data
    try {
      data = textData ? JSON.parse(textData) : {}
    } catch (e) {
      data = { taskId: textData }
    }
    const finalId =
      data.taskId !== undefined
        ? data.taskId
        : typeof data === "string" || typeof data === "number"
          ? data
          : null
    return finalId && finalId !== "{}" ? finalId : null
  } catch (e) {
    console.error("Erro na comunicação HTTP com o n8n (Start):", e.message)
    throw e
  }
}
export async function consultarResultado(taskId) {
  const url = process.env.N8N_WEBHOOK_RESULT
  if (!url) {
    console.warn("N8N_WEBHOOK_RESULT não configurado.")
    return null
  }
  try {
    const response = await fetch(`${url}?taskId=${taskId}`, {
      method: "GET",
    })
    if (!response.ok) {
      console.error(`Erro ao consultar webhook n8n: Status ${response.status}`)
      return null
    }
    const data = await response.json()
    const taskRow = Array.isArray(data) ? data[0] : data
    return taskRow
  } catch (e) {
    console.error("Erro na comunicação HTTP com o n8n (Result):", e.message)
    return null
  }
}
