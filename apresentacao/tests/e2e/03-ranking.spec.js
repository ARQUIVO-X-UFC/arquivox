// TST-E2E-03 — REQ-RNK-*, REQ-CRI-07, AC-RNK-*
import { test, expect } from '@playwright/test';
import { entrar, criarLevantamentoLab, linhaItem } from './helpers.js';

test.beforeEach(async ({ page }) => {
  await entrar(page);
  await criarLevantamentoLab(page);
  await linhaItem(page, 'Notebook').getByTestId('item-abrir').click();
  await expect(page).toHaveURL(/\/itens\/[^/]+$/);
});

const primeira = (page) => page.getByTestId('oferta-linha').first();

test('AC-RNK-01 com peso padrão (60% custo) vence Alencar Distribuidora, selo A', async ({ page }) => {
  await expect(page.getByTestId('peso-custo')).toHaveValue('0.6');
  await expect(primeira(page).getByTestId('oferta-fornecedor')).toHaveText('Alencar Distribuidora de TI');
  await expect(primeira(page).getByTestId('oferta-ctp')).toHaveText('R$ 4.696,95');
  await expect(primeira(page).getByTestId('oferta-selo')).toHaveText('A');
});

test('AC-RNK-02 com peso 40% custo vence Sertão Tech (Quixadá)', async ({ page }) => {
  await page.getByTestId('peso-custo').fill('0.4');
  await expect(primeira(page).getByTestId('oferta-fornecedor')).toHaveText('Sertão Tech Informática');
});

test('AC-RNK-04 a oferta mais barata na etiqueta não é a primeira', async ({ page }) => {
  const megahub = page.getByTestId('oferta-linha').filter({ hasText: 'MegaHub Marketplace' });
  await expect(megahub).toHaveAttribute('data-posicao', '4');
});

test('AC-CRI-07 dado ausente aparece como "Não informado" com fonte explicada', async ({ page }) => {
  const fortal = page.getByTestId('oferta-linha').filter({ hasText: 'Fortal Byte' });
  await fortal.getByTestId('oferta-fornecedor').click();
  const detalhe = page.getByTestId('oferta-detalhe');
  await expect(detalhe).toBeVisible();
  const b2 = detalhe.getByTestId('criterio-valor').and(detalhe.locator('[data-criterio="B2"]'));
  await expect(b2).toHaveAttribute('data-informado', 'false');
  await expect(b2).toContainText('Não informado');
});

test('AC-ESC-02 escolher oferta que não é a 1ª exige justificativa', async ({ page }) => {
  const sertao = page.getByTestId('oferta-linha').filter({ hasText: 'Sertão Tech' });
  await sertao.getByTestId('oferta-escolher').click();
  await expect(page.getByTestId('justificativa-confirmar')).toBeDisabled();
  await page.getByTestId('justificativa-campo').fill('Fornecedor local com assistência técnica no campus.');
  await page.getByTestId('justificativa-confirmar').click();
  await expect(sertao).toHaveAttribute('data-escolhida', 'true');
});
