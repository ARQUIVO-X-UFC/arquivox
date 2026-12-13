// TST-E2E-05 — REQ-ETP-*, AC-ETP-*
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { entrar, criarLevantamentoLab } from './helpers.js';

test('AC-ETP-01..04 gerar, completar pendências e baixar o PDF', async ({ page }) => {
  await entrar(page);
  await criarLevantamentoLab(page);

  await expect(page.getByTestId('gerar-etp')).toBeDisabled();
  await page.getByTestId('escolher-melhores').click();
  await expect(page.getByTestId('gerar-etp')).toBeEnabled();
  await page.getByTestId('gerar-etp').click();
  await expect(page).toHaveURL(/\/etp$/);

  await expect(page.getByTestId('etp-baixar-pdf')).toBeDisabled();
  await expect(page.getByTestId('etp-pendencias')).toHaveCount(4);
  await expect(page.getByTestId('etp-pendencias').first()).toHaveText('Seção 1: Número do processo');

  await page.getByTestId('etp-passo-1').click();
  await page.getByTestId('etp-campo-numeroProcesso').fill('23067.000123/2026-11');
  await page.getByTestId('etp-campo-justificativaNecessidade').fill('Renovação dos equipamentos do laboratório.');
  await page.getByTestId('etp-passo-2').click();
  await page.getByTestId('etp-campo-memoriaCalculo').fill('Uma estação por bancada, 10 bancadas.');
  await page.getByTestId('etp-passo-3').click();
  await page.getByTestId('etp-campo-parcelamento').selectOption('parcelar');

  await expect(page.getByTestId('etp-pendencias')).toHaveCount(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('etp-baixar-pdf').click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^ETP_\d+_2026_UFC_Quixada\.pdf$/);
  const bytes = readFileSync(await download.path());
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(5_000);

  await page.getByTestId('nav-levantamentos').click();
  await expect(page.getByTestId('levantamento-status').first()).toHaveText('ETP gerado');
});
