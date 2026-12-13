// TST-E2E-04 — REQ-FIC-*, REQ-DSH-*, AC-FIC-*, AC-DSH-*
// Requer VITE_DATA_REFERENCIA=2026-12-15 (playwright.config.js).
import { test, expect } from '@playwright/test';
import { entrar } from './helpers.js';

test('AC-FIC-02 + AC-DSH-01 publicar a ficha do notebook leva o indicador 2026 de 5 para 6 (meta atingida)', async ({ page }) => {
  await entrar(page);
  await page.getByTestId('nav-painel').click();
  const ind2026 = page.getByTestId('indicador-realizado').and(page.locator('[data-ano="2026"]'));
  await expect(ind2026).toHaveText('5');

  await page.goto('/categorias/notebook-corporativo');
  await expect(page.getByTestId('ficha-status')).toHaveText('Sugestão');
  await expect(page.getByTestId('ficha-publicar')).toBeDisabled();
  await page.getByTestId('ficha-validar').click();
  await expect(page.getByTestId('ficha-status')).toHaveText('Validada');
  await page.getByTestId('ficha-publicar').click();
  await expect(page.getByTestId('ficha-status')).toHaveText('Publicada');

  await page.getByTestId('nav-painel').click();
  await expect(ind2026).toHaveText('6');
  await expect(page.getByTestId('indicador-meta').and(page.locator('[data-ano="2026"]'))).toHaveText('6');
});

test('AC-DSH-03 cada métrica tem "Como é calculado"', async ({ page }) => {
  await entrar(page);
  await page.getByTestId('nav-painel').click();
  const cartoes = page.getByTestId('metrica-cartao');
  await expect(cartoes).toHaveCount(10);
  for (const cartao of await cartoes.all()) {
    await expect(cartao.getByTestId('metrica-como-calculado')).toBeVisible();
  }
});
