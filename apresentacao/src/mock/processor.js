import { SEED } from './seed/index.js';
import { CHAVE_TRAVA, carregarEstado, salvarEstado } from './db.js';
import { fnv1a32, mulberry32 } from './prng.js';
import { encontrarProduto, sugerirProdutos } from '../domain/catalogo.js';

export const processadorEventos = new EventTarget();

let contadorInstancias = 0;

function gerarAbaId() {
  contadorInstancias += 1;
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `aba-${Date.now()}-${contadorInstancias}`;
}

function intervaloItem(levId, linha) {
  const envDelay = import.meta.env?.VITE_PROCESS_DELAY_MS;
  if (envDelay !== undefined && envDelay !== '') {
    const parsed = Number(envDelay);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }
  const rng = mulberry32(fnv1a32(`${levId}:${linha}`));
  return 800 + Math.floor(rng() * 1701);
}

/**
 * Cria uma instância do processador assíncrono de levantamentos com trava em localStorage.
 * @param {{ storage?: Storage, abaId?: string }} [opcoes]
 */
export function criarProcessador(opcoes = {}) {
  const storage = opcoes.storage;
  const abaId = opcoes.abaId ?? gerarAbaId();

  let ativo = false;
  let parado = false;
  let timerId = null;
  let renovadorId = null;

  function obterStorage() {
    if (storage) return storage;
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }

  function tentarTrava() {
    const st = obterStorage();
    if (!st) return true;
    const agora = Date.now();
    try {
      const raw = st.getItem(CHAVE_TRAVA);
      if (raw) {
        const trava = JSON.parse(raw);
        if (trava && trava.aba !== abaId && agora <= trava.expiraEm) {
          return false;
        }
      }
      st.setItem(CHAVE_TRAVA, JSON.stringify({ aba: abaId, expiraEm: agora + 5000 }));
      return true;
    } catch {
      return true;
    }
  }

  function liberarTrava() {
    const st = obterStorage();
    if (!st) return;
    try {
      const raw = st.getItem(CHAVE_TRAVA);
      if (raw) {
        const trava = JSON.parse(raw);
        if (trava?.aba === abaId) {
          st.removeItem(CHAVE_TRAVA);
        }
      }
    } catch {
      // ignora erro de storage
    }
  }

  function emitir(tipo, detail) {
    processadorEventos.dispatchEvent(new CustomEvent(tipo, { detail }));
  }

  function proximoPendente() {
    const { estado } = carregarEstado(storage);
    const lev = estado.levantamentos.find((l) => l.status === 'processando');
    if (!lev) return null;
    const pendentes = lev.itens
      .filter((i) => i.status === 'pendente')
      .sort((a, b) => a.linha - b.linha);
    return { lev, item: pendentes[0] ?? null };
  }

  function agendarProximo() {
    if (parado) return;
    const alvo = proximoPendente();
    if (!alvo) {
      ativo = false;
      clearInterval(renovadorId);
      renovadorId = null;
      liberarTrava();
      return;
    }

    if (!alvo.item) {
      const { estado } = carregarEstado(storage);
      const lev = estado.levantamentos.find((l) => l.id === alvo.lev.id);
      if (lev) {
        lev.status = 'concluido';
        lev.concluidoEm = new Date().toISOString();
        salvarEstado(estado, storage);
        emitir('atualizacao', { levantamentoId: lev.id });
        emitir('concluido', { levantamentoId: lev.id });
      }
      agendarProximo();
      return;
    }

    const delay = intervaloItem(alvo.lev.id, alvo.item.linha);
    timerId = setTimeout(() => {
      if (parado) return;
      if (!tentarTrava()) {
        timerId = setTimeout(agendarProximo, 500);
        return;
      }

      const { estado } = carregarEstado(storage);
      const lev = estado.levantamentos.find((l) => l.id === alvo.lev.id);
      const item = lev?.itens.find((i) => i.id === alvo.item.id);

      if (lev && item && item.status === 'pendente') {
        const match = encontrarProduto(item.nome, SEED.produtos, item.catmat);
        if (match) {
          item.status = 'concluido';
          item.produtoId = match.produtoId;
          item.sugestoes = [];
        } else {
          item.status = 'nao-encontrado';
          item.produtoId = null;
          item.sugestoes = sugerirProdutos(item.nome, SEED.produtos, 3);
        }

        const aindaTemPendente = lev.itens.some((i) => i.status === 'pendente');
        if (!aindaTemPendente) {
          lev.status = 'concluido';
          lev.concluidoEm = new Date().toISOString();
          salvarEstado(estado, storage);
          emitir('atualizacao', { levantamentoId: lev.id });
          emitir('concluido', { levantamentoId: lev.id });
        } else {
          salvarEstado(estado, storage);
          emitir('atualizacao', { levantamentoId: lev.id });
        }
      }

      agendarProximo();
    }, delay);
  }

  function iniciar() {
    parado = false;
    if (ativo) return;
    const alvo = proximoPendente();
    if (!alvo) return;

    if (!tentarTrava()) {
      timerId = setTimeout(() => iniciar(), 1000);
      return;
    }

    ativo = true;
    renovadorId = setInterval(() => {
      if (!parado) tentarTrava();
    }, 2000);
    agendarProximo();
  }

  function parar() {
    parado = true;
    ativo = false;
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (renovadorId) {
      clearInterval(renovadorId);
      renovadorId = null;
    }
    liberarTrava();
  }

  return { iniciar, parar };
}

export const processadorGlobal = criarProcessador();
