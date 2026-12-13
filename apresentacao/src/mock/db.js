import { SEED } from './seed/index.js';
import { PESOS_IS_PADRAO, W_PADRAO } from '../domain/scoring.js';
import { PARAMETROS_CTP_PADRAO } from '../domain/ctp.js';
import { FATOR_EMISSAO_PADRAO } from '../domain/emissoes.js';

export const CHAVE_ESTADO = 'arquivox-demo:v1';
export const CHAVE_TRAVA = 'arquivox-demo:lock';

let estadoEmMemoria = null;

/**
 * Cria o estado inicial da aplicação a partir do seed.
 * @returns {any}
 */
export function criarEstadoInicial() {
  return {
    schemaVersion: 1,
    sessao: null,
    usuarios: [],
    levantamentos: structuredClone(SEED.levantamentos),
    fichas: structuredClone(SEED.fichas),
    configuracoes: {
      pesos: { ...PESOS_IS_PADRAO },
      wPadrao: W_PADRAO,
      parametrosCtp: { ...PARAMETROS_CTP_PADRAO },
      vidaUtil: Object.fromEntries(SEED.produtos.map((p) => [p.id, p.vidaUtilAnos])),
      fatorEmissao: FATOR_EMISSAO_PADRAO,
    },
    lixeira: [],
  };
}

function obterStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Salva o estado no localStorage, mantendo cópia em memória se a escrita falhar.
 * @param {any} estado
 * @param {Storage} [storage]
 * @returns {{ ok: boolean }}
 */
export function salvarEstado(estado, storage) {
  estadoEmMemoria = estado;
  const st = obterStorage(storage);
  if (!st) return { ok: false };
  try {
    st.setItem(CHAVE_ESTADO, JSON.stringify(estado));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/**
 * Carrega o estado do localStorage ou inicializa com o seed.
 * JSON inválido ou schemaVersion diferente recarrega o seed e sinaliza `restaurado: true`.
 * @param {Storage} [storage]
 * @returns {{ estado: any, restaurado: boolean, erroPersistencia: boolean }}
 */
export function carregarEstado(storage) {
  const st = obterStorage(storage);
  if (!st) {
    if (!estadoEmMemoria) estadoEmMemoria = criarEstadoInicial();
    return { estado: estadoEmMemoria, restaurado: false, erroPersistencia: true };
  }

  let bruto;
  try {
    bruto = st.getItem(CHAVE_ESTADO);
  } catch {
    if (!estadoEmMemoria) estadoEmMemoria = criarEstadoInicial();
    return { estado: estadoEmMemoria, restaurado: false, erroPersistencia: true };
  }

  if (!bruto) {
    const inicial = estadoEmMemoria ?? criarEstadoInicial();
    const { ok } = salvarEstado(inicial, st);
    return { estado: inicial, restaurado: false, erroPersistencia: !ok };
  }

  try {
    const parsed = JSON.parse(bruto);
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.levantamentos)) {
      const inicial = criarEstadoInicial();
      const { ok } = salvarEstado(inicial, st);
      return { estado: inicial, restaurado: true, erroPersistencia: !ok };
    }
    estadoEmMemoria = parsed;
    return { estado: parsed, restaurado: false, erroPersistencia: false };
  } catch {
    const inicial = criarEstadoInicial();
    const { ok } = salvarEstado(inicial, st);
    return { estado: inicial, restaurado: true, erroPersistencia: !ok };
  }
}

/**
 * Restaura o estado completo para o seed inicial.
 * @param {Storage} [storage]
 * @returns {{ estado: any, erroPersistencia: boolean }}
 */
export function resetarEstado(storage) {
  const inicial = criarEstadoInicial();
  const { ok } = salvarEstado(inicial, storage);
  return { estado: inicial, erroPersistencia: !ok };
}

/**
 * Limpa a referência em memória (útil em testes).
 */
export function limparCacheMemoria() {
  estadoEmMemoria = null;
}
