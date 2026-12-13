import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { criarProcessador } from '../../src/mock/processor.js';
import { carregarEstado, salvarEstado, limparCacheMemoria } from '../../src/mock/db.js';
import { request } from '../../src/mock/api.js';
import { SEED } from '../../src/mock/seed/index.js';

function criarStorageFalso() {
  const mapa = new Map();
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    removeItem: (k) => mapa.delete(k),
    clear: () => mapa.clear(),
  };
}

describe('processor.js — processamento simulado', () => {
  let st;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv('VITE_API_LATENCY_MS', '0');
    vi.stubEnv('VITE_PROCESS_DELAY_MS', '50');
    limparCacheMemoria();
    st = criarStorageFalso();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('processa itens na ordem de linha e gera sugestões para nao-encontrado', async () => {
    await request('POST', '/sessao', { email: SEED.usuario.email, senha: SEED.usuario.senha }, st);
    const { data: lev } = await request(
      'POST',
      '/levantamentos',
      {
        nome: 'Lab Processamento',
        itens: [
          { linha: 2, nome: 'Notebook corporativo', quantidade: 2, caracteristica: '' },
          { linha: 3, nome: 'Cafeteira elétrica', quantidade: 1, caracteristica: '' },
        ],
      },
      st,
    );

    const proc = criarProcessador({ storage: st, abaId: 'aba-1' });
    proc.iniciar();

    await vi.advanceTimersByTimeAsync(60);
    let atual = carregarEstado(st).estado.levantamentos.find((l) => l.id === lev.id);
    expect(atual.itens[0].status).toBe('concluido');
    expect(atual.itens[0].produtoId).toBe('notebook-corporativo');
    expect(atual.itens[1].status).toBe('pendente');

    await vi.advanceTimersByTimeAsync(60);
    atual = carregarEstado(st).estado.levantamentos.find((l) => l.id === lev.id);
    expect(atual.itens[1].status).toBe('nao-encontrado');
    expect(atual.itens[1].sugestoes.length).toBeGreaterThanOrEqual(1);
    expect(atual.itens[1].sugestoes.length).toBeLessThanOrEqual(3);
    expect(atual.status).toBe('concluido');
    proc.parar();
  });

  it('retoma processamento após recarregar e respeita trava entre duas instâncias', async () => {
    await request('POST', '/sessao', { email: SEED.usuario.email, senha: SEED.usuario.senha }, st);
    const { data: lev } = await request(
      'POST',
      '/levantamentos',
      {
        nome: 'Retomada',
        itens: [
          { linha: 2, nome: 'Monitor 24', quantidade: 1, caracteristica: '' },
          { linha: 3, nome: 'Webcam Full HD', quantidade: 1, caracteristica: '' },
        ],
      },
      st,
    );

    const proc1 = criarProcessador({ storage: st, abaId: 'aba-1' });
    proc1.iniciar();
    await vi.advanceTimersByTimeAsync(60);

    // Segunda instância tenta iniciar enquanto aba-1 ainda está ativa e trava não venceu
    const proc2 = criarProcessador({ storage: st, abaId: 'aba-2' });
    proc2.iniciar();

    // Simula reload: aba-1 para (libera trava) e nova instância retoma do item 2
    proc1.parar();
    limparCacheMemoria();
    const { estado } = carregarEstado(st);
    expect(estado.levantamentos.find((l) => l.id === lev.id).itens[0].status).toBe('concluido');
    expect(estado.levantamentos.find((l) => l.id === lev.id).itens[1].status).toBe('pendente');

    const proc3 = criarProcessador({ storage: st, abaId: 'aba-3' });
    proc3.iniciar();
    await vi.advanceTimersByTimeAsync(60);

    const final = carregarEstado(st).estado.levantamentos.find((l) => l.id === lev.id);
    expect(final.itens[1].status).toBe('concluido');
    expect(final.status).toBe('concluido');

    proc2.parar();
    proc3.parar();
    salvarEstado(carregarEstado(st).estado, st);
  });
});
