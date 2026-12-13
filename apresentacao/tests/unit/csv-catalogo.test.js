// TST-CSV, TST-CAT — spec.md REQ-LEV-03..06, REQ-PRO-04
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseLevantamentoCSV, LIMITE_ITENS } from '../../src/domain/csv.js';
import { normalizarTexto, encontrarProduto, sugerirProdutos } from '../../src/domain/catalogo.js';

const fixture = (nome) =>
  readFileSync(fileURLToPath(new URL(`../fixtures/${nome}`, import.meta.url)), 'utf-8');

describe('TST-CSV-01 arquivo válido', () => {
  it('lê o CSV de demonstração: 8 itens, sem erros', () => {
    const r = parseLevantamentoCSV(fixture('levantamento_lab_engenharia_software.csv'));
    expect(r.erros).toEqual([]);
    expect(r.itens).toHaveLength(8);
    expect(r.itens[0]).toEqual({
      linha: 2,
      nome: 'Notebook corporativo Core i5 16GB SSD 512GB',
      quantidade: 10,
      caracteristica: 'Tela 14 polegadas, garantia on-site',
    });
  });

  it('tolera BOM, CRLF, linhas em branco e cabeçalho em maiúsculas', () => {
    const texto = '﻿NOME;Quantidade;CARACTERISTICA\r\nMonitor 24;5;\r\n\r\nWebcam;2;Full HD\r\n';
    const r = parseLevantamentoCSV(texto);
    expect(r.erros).toEqual([]);
    expect(r.itens.map((i) => [i.linha, i.nome, i.quantidade, i.caracteristica])).toEqual([
      [2, 'Monitor 24', 5, ''],
      [4, 'Webcam', 2, 'Full HD'],
    ]);
  });
});

describe('TST-CSV-02 erros por linha (mensagens exatas)', () => {
  it('reporta cada linha inválida e mantém as válidas', () => {
    const r = parseLevantamentoCSV(fixture('csv_invalido.csv'));
    expect(r.erros).toEqual([
      { linha: 3, mensagem: 'Linha 3: nome é obrigatório' },
      { linha: 4, mensagem: 'Linha 4: quantidade deve ser um número inteiro maior que zero' },
      { linha: 5, mensagem: 'Linha 5: quantidade deve ser um número inteiro maior que zero' },
      { linha: 6, mensagem: 'Linha 6: quantidade deve ser um número inteiro maior que zero' },
    ]);
    expect(r.itens.map((i) => i.nome)).toEqual(['Monitor 24 polegadas', 'Webcam Full HD']);
  });

  it('cabeçalho errado', () => {
    const r = parseLevantamentoCSV('produto;qtd\nMonitor;2\n');
    expect(r.itens).toEqual([]);
    expect(r.erros).toEqual([
      { linha: 1, mensagem: 'Cabeçalho inválido: esperado nome;quantidade;caracteristica' },
    ]);
  });

  it('arquivo sem itens', () => {
    const r = parseLevantamentoCSV('nome;quantidade;caracteristica\n\n');
    expect(r.erros).toEqual([{ linha: 0, mensagem: 'O arquivo não contém itens.' }]);
  });

  it('nome com mais de 120 caracteres', () => {
    const r = parseLevantamentoCSV(`nome;quantidade;caracteristica\n${'x'.repeat(121)};1;\n`);
    expect(r.erros).toEqual([{ linha: 2, mensagem: 'Linha 2: nome deve ter no máximo 120 caracteres' }]);
  });

  it(`mais de ${200} itens`, () => {
    expect(LIMITE_ITENS).toBe(200);
    const linhas = Array.from({ length: 201 }, (_, i) => `Item ${i};1;`).join('\n');
    const r = parseLevantamentoCSV(`nome;quantidade;caracteristica\n${linhas}\n`);
    expect(r.itens).toEqual([]);
    expect(r.erros).toEqual([{ linha: 0, mensagem: 'O arquivo excede o limite de 200 itens.' }]);
  });
});

const CATALOGO = [
  { id: 'notebook-corporativo', nome: 'Notebook corporativo', palavrasChave: ['notebook', 'laptop'] },
  { id: 'monitor-24', nome: 'Monitor 24 polegadas', palavrasChave: ['monitor', 'tela'] },
  { id: 'nobreak-1500', nome: 'Nobreak 1,5 kVA', palavrasChave: ['nobreak', 'no-break', 'ups'] },
  { id: 'webcam-fullhd', nome: 'Webcam Full HD', palavrasChave: ['webcam', 'camera'] },
];

describe('TST-CAT-01 correspondência com o catálogo', () => {
  it('normalizarTexto remove acentos, caixa e pontuação', () => {
    expect(normalizarTexto('  Câmera  USB-C, Full-HD! ')).toEqual(['camera', 'usb', 'c', 'full', 'hd']);
  });

  it.each([
    ['Notebook corporativo Core i5 16GB SSD 512GB', 'notebook-corporativo'],
    ['MONITOR 24" IPS', 'monitor-24'],
    ['No-break 1500VA bivolt', 'nobreak-1500'],
    ['Câmera para videoconferência', 'webcam-fullhd'],
  ])('%s → %s', (texto, id) => {
    expect(encontrarProduto(texto, CATALOGO)?.produtoId).toBe(id);
  });

  it('item fora do catálogo → null', () => {
    expect(encontrarProduto('Cafeteira elétrica 110V', CATALOGO)).toBeNull();
  });

  it('empate de pontuação → primeiro na ordem do catálogo', () => {
    expect(encontrarProduto('notebook com monitor', CATALOGO).produtoId).toBe('notebook-corporativo');
  });

  it('sugerirProdutos devolve até 3 ids distintos e determinísticos', () => {
    const a = sugerirProdutos('Cafeteira elétrica 110V', CATALOGO);
    expect(a.length).toBeLessThanOrEqual(3);
    expect(new Set(a).size).toBe(a.length);
    expect(sugerirProdutos('Cafeteira elétrica 110V', CATALOGO)).toEqual(a);
  });
});
