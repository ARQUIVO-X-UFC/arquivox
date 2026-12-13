// TST-E2E-02 — REQ-LEV-*, REQ-PRO-*, AC-LEV-*, AC-PRO-*
import { test, expect } from '@playwright/test';
import { entrar, criarLevantamentoLab, linhaItem, CSV_INVALIDO, CSV_LAB } from './helpers.js';

test('AC-LEV-02 CSV inválido mostra erros por linha e bloqueia o envio', async ({ page }) => {
  await entrar(page);
  await page.getByTestId('nav-novo').click();
  await page.getByTestId('csv-input').setInputFiles(CSV_INVALIDO);
  const erros = page.getByTestId('csv-erro');
  await expect(erros).toHaveCount(4);
  await expect(erros.first()).toHaveText('Linha 3: nome é obrigatório');
  await expect(page.getByTestId('csv-enviar')).toBeDisabled();
});

test('AC-PRO-01..03 processa 8 itens; Cafeteira termina como não encontrado com sugestões', async ({ page }) => {
  await entrar(page);
  await criarLevantamentoLab(page);
  await expect(page.getByTestId('progresso-processamento')).toHaveText('8 de 8 itens processados');
  await expect(page.getByTestId('item-linha')).toHaveCount(8);
  const cafeteira = linhaItem(page, 'Cafeteira');
  await expect(cafeteira).toHaveAttribute('data-status', 'nao-encontrado');
  await expect(cafeteira.getByTestId('item-sugestoes')).toBeVisible();
  await expect(linhaItem(page, 'Notebook')).toHaveAttribute('data-status', 'concluido');
});

test('AC-PRO-04 processamento retoma após recarregar a página', async ({ page }) => {
  await entrar(page);
  await page.getByTestId('nav-novo').click();
  await page.getByTestId('csv-input').setInputFiles(CSV_LAB);
  await page.getByTestId('csv-enviar').click();
  await expect(page).toHaveURL(/\/levantamentos\/[^/]+$/);
  await page.reload();
  await expect(page.getByTestId('status-levantamento')).toHaveAttribute('data-status', 'concluido', { timeout: 30_000 });
});

test('AC-LEV-05 excluir levantamento oferece Desfazer', async ({ page }) => {
  await entrar(page);
  const linhas = page.getByTestId('levantamento-linha');
  await expect(linhas).toHaveCount(3);
  await linhas.first().getByTestId('levantamento-excluir').click();
  await expect(linhas).toHaveCount(2);
  await page.getByTestId('toast-desfazer').click();
  await expect(linhas).toHaveCount(3);
});
