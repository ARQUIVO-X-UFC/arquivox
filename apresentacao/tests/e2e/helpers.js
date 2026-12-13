// Utilitários dos testes E2E — spec.md §10 (contrato de data-testid).
import { expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

export const USUARIO = { email: 'requisitante@quixada.ufc.br', senha: 'demo2026' };
export const CSV_LAB = fileURLToPath(new URL('../fixtures/levantamento_lab_engenharia_software.csv', import.meta.url));
export const CSV_INVALIDO = fileURLToPath(new URL('../fixtures/csv_invalido.csv', import.meta.url));

export async function entrar(page) {
  await page.goto('/login');
  await page.getByTestId('login-email').fill(USUARIO.email);
  await page.getByTestId('login-senha').fill(USUARIO.senha);
  await page.getByTestId('login-entrar').click();
  await expect(page).toHaveURL(/\/levantamentos$/);
}

// Cria o levantamento do laboratório e espera o processamento terminar.
// Devolve o id do levantamento lido da URL.
export async function criarLevantamentoLab(page) {
  await page.getByTestId('nav-novo').click();
  await page.getByTestId('csv-input').setInputFiles(CSV_LAB);
  await expect(page.getByTestId('csv-preview-linha')).toHaveCount(8);
  await page.getByTestId('csv-enviar').click();
  await expect(page).toHaveURL(/\/levantamentos\/[^/]+$/);
  await expect(page.getByTestId('status-levantamento')).toHaveAttribute('data-status', 'concluido', { timeout: 30_000 });
  return page.url().split('/').pop();
}

export const linhaItem = (page, texto) => page.getByTestId('item-linha').filter({ hasText: texto });
