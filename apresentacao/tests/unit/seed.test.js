// TST-SEED — spec.md §8 (dados de demonstração). Invariantes que o seed DEVE satisfazer.
import { describe, it, expect } from 'vitest';
import { SEED } from '../../src/mock/seed/index.js';
import { avaliarOfertas } from '../../src/domain/scoring.js';
import { notasDaOferta, kwhMinimo } from '../../src/domain/criterios.js';
import { encontrarProduto } from '../../src/domain/catalogo.js';
import { parseLevantamentoCSV } from '../../src/domain/csv.js';
import { OFERTAS_NOTEBOOK } from '../fixtures/notebook.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ofertasDe = (produtoId) =>
  SEED.ofertas
    .filter((o) => o.produtoId === produtoId)
    .map((o) => ({ ...o, distanciaKm: SEED.fornecedores.find((f) => f.id === o.fornecedorId).distanciaKm }));

const produto = (id) => SEED.produtos.find((p) => p.id === id);
const avaliar = (id, w = 0.6) => avaliarOfertas(ofertasDe(id), { vidaUtilAnos: produto(id).vidaUtilAnos, w });

function dvCnpjValido(cnpj) {
  const d = cnpj.replace(/\D/g, '');
  if (d.length !== 14) return false;
  const calc = (base, pesos) => {
    const s = pesos.reduce((acc, p, i) => acc + Number(base[i]) * p, 0) % 11;
    return s < 2 ? 0 : 11 - s;
  };
  const d1 = calc(d, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc(d, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return d1 === Number(d[12]) && d2 === Number(d[13]);
}

describe('TST-SEED-01 usuário', () => {
  it('é o requisitante da spec', () => {
    expect(SEED.versao).toBe(1);
    expect(SEED.usuario).toMatchObject({
      email: 'requisitante@quixada.ufc.br',
      senha: 'demo2026',
      nome: 'Ana Beatriz Moura',
    });
  });
});

describe('TST-SEED-02 fornecedores', () => {
  const esperados = {
    'forn-sertao': ['Sertão Tech Informática', 'Quixadá', 'CE', 5],
    'forn-monoliticos': ['Monolíticos Suprimentos de TI', 'Quixadá', 'CE', 8],
    'forn-quixeramobim': ['Central Digital Quixeramobim', 'Quixeramobim', 'CE', 45],
    'forn-alencar': ['Alencar Distribuidora de TI', 'Fortaleza', 'CE', 165],
    'forn-fortalbyte': ['Fortal Byte Comércio', 'Fortaleza', 'CE', 165],
    'forn-cariri': ['Cariri Soluções em Informática', 'Juazeiro do Norte', 'CE', 380],
    'forn-potiguar': ['Potiguar Data', 'Natal', 'RN', 450],
    'forn-capibaribe': ['Capibaribe Tecnologia', 'Recife', 'PE', 700],
    'forn-megahub': ['MegaHub Marketplace', 'São Paulo', 'SP', 2900],
    'forn-paulista': ['Paulista Corporativo', 'Barueri', 'SP', 2950],
  };

  it('são exatamente os 10 da spec', () => {
    expect(SEED.fornecedores.map((f) => f.id).sort()).toEqual(Object.keys(esperados).sort());
    for (const f of SEED.fornecedores) {
      const [nome, cidade, uf, km] = esperados[f.id];
      expect(f).toMatchObject({ nome, cidade, uf, distanciaKm: km });
    }
  });

  it('CNPJs fictícios têm formato válido e dígito verificador INVÁLIDO', () => {
    for (const f of SEED.fornecedores) {
      expect(f.cnpj).toMatch(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
      expect(dvCnpjValido(f.cnpj)).toBe(false);
    }
  });
});

describe('TST-SEED-03 produtos e ofertas', () => {
  const ids = [
    'notebook-corporativo', 'desktop-corporativo', 'monitor-24', 'multifuncional-laser', 'nobreak-1500',
    'switch-24p', 'access-point-wifi6', 'projetor-3lcd', 'kit-teclado-mouse', 'webcam-fullhd',
  ];

  it('10 produtos com os ids da spec, nesta ordem', () => {
    expect(SEED.produtos.map((p) => p.id)).toEqual(ids);
  });

  it('cada produto tem 4 a 6 ofertas, todas dentro da faixa de preço do produto', () => {
    for (const p of SEED.produtos) {
      const ofs = ofertasDe(p.id);
      expect(ofs.length, p.id).toBeGreaterThanOrEqual(4);
      expect(ofs.length, p.id).toBeLessThanOrEqual(6);
      for (const o of ofs) {
        expect(o.preco, o.id).toBeGreaterThanOrEqual(p.faixaPreco[0]);
        expect(o.preco, o.id).toBeLessThanOrEqual(p.faixaPreco[1]);
      }
    }
  });

  it('as ofertas do notebook são exatamente as da fixture canônica', () => {
    const campos = ['id', 'fornecedorId', 'modelo', 'preco', 'kwhAno', 'garantiaAnos', 'logisticaReversa', 'distanciaKm', 'selos', 'origem'];
    const pick = (o) => Object.fromEntries(campos.map((c) => [c, o[c]]));
    expect(ofertasDe('notebook-corporativo').map(pick)).toEqual(OFERTAS_NOTEBOOK.map(pick));
  });

  it('em pelo menos 4 produtos, a oferta de menor preço NÃO é a de menor CTP', () => {
    const n = SEED.produtos.filter((p) => {
      const r = avaliar(p.id);
      const menorPreco = [...r].sort((a, b) => a.preco - b.preco)[0];
      const menorCtp = [...r].sort((a, b) => a.ctp.total - b.ctp.total)[0];
      return menorPreco.id !== menorCtp.id;
    });
    expect(n.length).toBeGreaterThanOrEqual(4);
  });

  it('em pelo menos 2 produtos, um fornecedor a ≤ 50 km vence com w = 0,6', () => {
    const n = SEED.produtos.filter((p) => avaliar(p.id)[0].distanciaKm <= 50);
    expect(n.length).toBeGreaterThanOrEqual(2);
  });

  it('em pelo menos 2 produtos, o vencedor muda entre w = 0,6 e w = 1', () => {
    const n = SEED.produtos.filter((p) => avaliar(p.id, 0.6)[0].id !== avaliar(p.id, 1)[0].id);
    expect(n.length).toBeGreaterThanOrEqual(2);
  });

  it('todo produto tem ao menos 1 oferta com algum critério não informado', () => {
    for (const p of SEED.produtos) {
      const ofs = ofertasDe(p.id);
      const min = kwhMinimo(ofs);
      const temNulo = ofs.some((o) => Object.values(notasDaOferta(o, min)).some((v) => v === null));
      expect(temNulo, p.id).toBe(true);
    }
  });

  it('todo critério informado tem fonte; nenhum campo de oferta aponta para site externo', () => {
    for (const o of SEED.ofertas) {
      const informados = { B2: o.selos, B3: o.kwhAno, A7: o.logisticaReversa, A1: o.origem };
      for (const [k, v] of Object.entries(informados)) {
        if (v !== null && v !== undefined) expect(o.fontes?.[k], `${o.id}.${k}`).toBeTruthy();
      }
      expect(JSON.stringify(o)).not.toMatch(/https?:\/\//);
    }
  });

  it('o CSV de demonstração casa 7 itens com o catálogo e deixa a Cafeteira de fora', () => {
    const csv = readFileSync(fileURLToPath(new URL('../fixtures/levantamento_lab_engenharia_software.csv', import.meta.url)), 'utf-8');
    const { itens } = parseLevantamentoCSV(csv);
    const casados = itens.map((i) => encontrarProduto(i.nome, SEED.produtos)?.produtoId ?? null);
    expect(casados).toEqual([
      'notebook-corporativo', 'monitor-24', 'nobreak-1500', 'switch-24p',
      'access-point-wifi6', 'kit-teclado-mouse', 'webcam-fullhd', null,
    ]);
  });
});

describe('TST-SEED-04 fichas e indicador', () => {
  it('monitor e projetor publicados em 2025; switch em 2026; demais em Sugestão', () => {
    const porId = Object.fromEntries(SEED.fichas.map((f) => [f.produtoId, f]));
    expect(SEED.fichas).toHaveLength(10);
    expect(porId['monitor-24']).toMatchObject({ status: 'publicada' });
    expect(porId['monitor-24'].publicadaEm.startsWith('2025-')).toBe(true);
    expect(porId['projetor-3lcd'].publicadaEm.startsWith('2025-')).toBe(true);
    expect(porId['switch-24p'].publicadaEm.startsWith('2026-')).toBe(true);
    expect(porId['notebook-corporativo']).toMatchObject({ status: 'sugestao', publicadaEm: null });
  });

  it('nobreak gera resíduo perigoso (A6 = C)', () => {
    expect(SEED.fichas.find((f) => f.produtoId === 'nobreak-1500').criterios.A6).toBe('C');
  });
});

describe('TST-SEED-05 levantamentos históricos', () => {
  it('3 levantamentos concluídos; o de Redes tem ETP nº 7/2025', () => {
    expect(SEED.levantamentos.map((l) => l.nome)).toEqual([
      'Laboratório de Redes 2025',
      'Renovação da secretaria acadêmica',
      'Salas de aula Bloco 2',
    ]);
    const redes = SEED.levantamentos[0];
    expect(redes.status).toBe('etp-gerado');
    expect(redes.etp).toMatchObject({ numero: 7, ano: 2025 });
    for (const l of SEED.levantamentos) {
      expect(['concluido', 'etp-gerado']).toContain(l.status);
      expect(l.itens.length).toBeGreaterThanOrEqual(3);
      for (const i of l.itens) expect(i.escolha?.ofertaId, `${l.id}/${i.id}`).toBeTruthy();
    }
  });
});
