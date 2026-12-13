import { describe, it, expect, beforeEach, vi } from 'vitest';
import { request } from '../../src/mock/api.js';
import { limparCacheMemoria } from '../../src/mock/db.js';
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

describe('mock/api.js', () => {
  let st;

  beforeEach(() => {
    vi.stubEnv('VITE_API_LATENCY_MS', '0');
    vi.stubEnv('VITE_DATA_REFERENCIA', '2026-12-15');
    limparCacheMemoria();
    st = criarStorageFalso();
  });

  it('rejeita 401 sem sessão e autentica somente SEED.usuario', async () => {
    await expect(request('GET', '/levantamentos', null, st)).rejects.toMatchObject({ status: 401 });
    await expect(
      request('POST', '/sessao', { email: SEED.usuario.email, senha: 'errada' }, st),
    ).rejects.toMatchObject({ status: 401, mensagem: 'E-mail ou senha incorretos.' });

    const { data } = await request(
      'POST',
      '/sessao',
      { email: 'REQUISITANTE@QUIXADA.UFC.BR', senha: SEED.usuario.senha },
      st,
    );
    expect(data.usuario.nome).toBe('Ana Beatriz Moura');

    const lista = await request('GET', '/levantamentos', null, st);
    expect(lista.data).toHaveLength(3);
  });

  it('cria levantamento, escolhe oferta com e sem justificativa (422)', async () => {
    await request('POST', '/sessao', { email: SEED.usuario.email, senha: SEED.usuario.senha }, st);
    const { data: lev } = await request(
      'POST',
      '/levantamentos',
      {
        nome: 'Compra Lab Teste',
        itens: [{ linha: 2, nome: 'Notebook corporativo', quantidade: 2, caracteristica: '' }],
      },
      st,
    );
    expect(lev.status).toBe('processando');

    // Testa escolha em levantamento existente (Salas de aula Bloco 2 -> item-b2-1)
    await expect(
      request(
        'PUT',
        '/levantamentos/lev-bloco2-2026/itens/item-b2-1/escolha',
        { ofertaId: 'of-pj-03', justificativa: 'curta', w: 0.6 },
        st,
      ),
    ).rejects.toMatchObject({ status: 422 });

    const ok = await request(
      'PUT',
      '/levantamentos/lev-bloco2-2026/itens/item-b2-1/escolha',
      { ofertaId: 'of-pj-03', justificativa: 'Justificativa com mais de dez caracteres.', w: 0.6 },
      st,
    );
    expect(ok.data.escolha.ofertaId).toBe('of-pj-03');
  });

  it('controla transições de ficha (409) e numeração sequencial do ETP', async () => {
    await request('POST', '/sessao', { email: SEED.usuario.email, senha: SEED.usuario.senha }, st);

    await expect(request('POST', '/fichas/notebook-corporativo/publicar', null, st)).rejects.toMatchObject({
      status: 409,
    });
    const val = await request('POST', '/fichas/notebook-corporativo/validar', null, st);
    expect(val.data.status).toBe('validada');

    const edit = await request('PUT', '/fichas/notebook-corporativo', { criterios: { A4: 'A' } }, st);
    expect(edit.data.status).toBe('sugestao');

    await request('POST', '/fichas/notebook-corporativo/validar', null, st);
    const pub = await request('POST', '/fichas/notebook-corporativo/publicar', null, st);
    expect(pub.data).toMatchObject({ status: 'publicada', publicadaEm: '2026-12-15' });

    await expect(
      request('PUT', '/fichas/notebook-corporativo', { criterios: { A4: 'B' } }, st),
    ).rejects.toMatchObject({ status: 409 });

    const etp1 = await request('GET', '/levantamentos/lev-sec-2026/etp', null, st);
    expect(etp1.data).toMatchObject({ numero: 1, ano: 2026 });
    const etp2 = await request('GET', '/levantamentos/lev-bloco2-2026/etp', null, st);
    expect(etp2.data).toMatchObject({ numero: 2, ano: 2026 });
  });

  it('restaura demonstração e encerra sessão', async () => {
    await request('POST', '/sessao', { email: SEED.usuario.email, senha: SEED.usuario.senha }, st);
    await request('POST', '/demo/restaurar', null, st);
    await expect(request('GET', '/sessao', null, st)).rejects.toMatchObject({ status: 401 });
  });

  it('cadastra novo usuário, impede e-mail/SIAPE duplicados e autentica com a nova conta', async () => {
    const novo = {
      nome: 'Carlos Eduardo Silva',
      email: 'carlos@quixada.ufc.br',
      siape: '2718281',
      cargo: 'Assistente em Administração',
      setor: 'Divisão de Compras — Campus Quixadá',
      senha: 'segura123',
    };
    const res = await request('POST', '/usuarios', novo, st);
    expect(res.data.usuario.nome).toBe('Carlos Eduardo Silva');
    expect(res.data.usuario.senha).toBeUndefined();

    await expect(request('POST', '/usuarios', novo, st)).rejects.toMatchObject({ status: 409 });
    await expect(
      request('POST', '/usuarios', { ...novo, email: 'outro@quixada.ufc.br' }, st),
    ).rejects.toMatchObject({ status: 409 });

    const login = await request('POST', '/sessao', { email: 'CARLOS@QUIXADA.UFC.BR', senha: 'segura123' }, st);
    expect(login.data.usuario.nome).toBe('Carlos Eduardo Silva');

    const sessao = await request('GET', '/sessao', null, st);
    expect(sessao.data.usuario.siape).toBe('2718281');
  });
});
