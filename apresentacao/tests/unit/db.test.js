import { describe, it, expect, beforeEach } from 'vitest';
import {
  CHAVE_ESTADO,
  carregarEstado,
  salvarEstado,
  resetarEstado,
  limparCacheMemoria,
} from '../../src/mock/db.js';
import { SEED } from '../../src/mock/seed/index.js';

function criarStorageFalso(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    removeItem: (k) => mapa.delete(k),
    clear: () => mapa.clear(),
  };
}

describe('db.js — persistência em localStorage', () => {
  beforeEach(() => {
    limparCacheMemoria();
  });

  it('inicializa com o seed quando o storage está vazio', () => {
    const st = criarStorageFalso();
    const { estado, restaurado, erroPersistencia } = carregarEstado(st);
    expect(restaurado).toBe(false);
    expect(erroPersistencia).toBe(false);
    expect(estado.schemaVersion).toBe(1);
    expect(estado.sessao).toBeNull();
    expect(estado.levantamentos).toHaveLength(SEED.levantamentos.length);
    expect(estado.fichas).toHaveLength(SEED.fichas.length);
    expect(st.getItem(CHAVE_ESTADO)).toBeTruthy();
  });

  it('recarrega o seed e sinaliza restaurado=true quando JSON é inválido ou versão difere', () => {
    const stInvalido = criarStorageFalso({ [CHAVE_ESTADO]: '{json quebrado' });
    const r1 = carregarEstado(stInvalido);
    expect(r1.restaurado).toBe(true);
    expect(r1.estado.levantamentos).toHaveLength(SEED.levantamentos.length);

    const stVersao = criarStorageFalso({ [CHAVE_ESTADO]: JSON.stringify({ schemaVersion: 99 }) });
    const r2 = carregarEstado(stVersao);
    expect(r2.restaurado).toBe(true);
    expect(r2.estado.schemaVersion).toBe(1);
  });

  it('mantém estado em memória quando setItem lança erro (EDG-05)', () => {
    const stCheio = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const r1 = carregarEstado(stCheio);
    expect(r1.erroPersistencia).toBe(true);
    r1.estado.sessao = { email: SEED.usuario.email };
    const rSave = salvarEstado(r1.estado, stCheio);
    expect(rSave.ok).toBe(false);

    const r2 = carregarEstado(stCheio);
    expect(r2.estado.sessao).toEqual({ email: SEED.usuario.email });
  });

  it('resetarEstado restaura o seed e encerra sessão', () => {
    const st = criarStorageFalso();
    const { estado } = carregarEstado(st);
    estado.sessao = { email: SEED.usuario.email };
    salvarEstado(estado, st);

    const { estado: novo } = resetarEstado(st);
    expect(novo.sessao).toBeNull();
    expect(novo.levantamentos).toHaveLength(SEED.levantamentos.length);
  });
});
