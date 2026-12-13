import { FORNECEDORES_SEED } from './fornecedores.js';
import { PRODUTOS_SEED } from './produtos.js';
import { OFERTAS_SEED } from './ofertas.js';
import { FICHAS_SEED } from './fichas.js';
import { LEVANTAMENTOS_SEED } from './levantamentos.js';

export const SEED = Object.freeze({
  versao: 1,
  usuario: Object.freeze({
    email: 'requisitante@quixada.ufc.br',
    senha: 'demo2026',
    nome: 'Ana Beatriz Moura',
    cargo: 'Técnica em Tecnologia da Informação',
    siape: '3141592',
    setor: 'Coordenação de Tecnologia da Informação — Campus Quixadá',
  }),
  fornecedores: FORNECEDORES_SEED,
  produtos: PRODUTOS_SEED,
  ofertas: OFERTAS_SEED,
  fichas: FICHAS_SEED,
  levantamentos: LEVANTAMENTOS_SEED,
});
