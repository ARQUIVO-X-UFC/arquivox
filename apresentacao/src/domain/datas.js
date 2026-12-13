/**
 * Retorna a data de referência do sistema: VITE_DATA_REFERENCIA (YYYY-MM-DD) se definida, senão hoje.
 * @returns {Date}
 */
export function dataReferencia() {
  const envData = import.meta.env?.VITE_DATA_REFERENCIA;
  if (typeof envData === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(envData.trim())) {
    const [ano, mes, dia] = envData.trim().split('-').map(Number);
    return new Date(ano, mes - 1, dia, 12, 0, 0);
  }
  return new Date();
}
