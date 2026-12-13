// TST-E2E-06 — NFR-01 (offline), NFR-10 (acessibilidade), REQ-CFG-03 (restaurar)
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { entrar, criarLevantamentoLab } from './helpers.js';

test('NFR-01 nenhuma requisição para fora de localhost durante o fluxo', async ({ page }) => {
  const externas = [];
  page.on('request', (r) => {
    const host = new URL(r.url()).hostname;
    if (!['localhost', '127.0.0.1'].includes(host) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) {
      externas.push(r.url());
    }
  });
  await entrar(page);
  await criarLevantamentoLab(page);
  await page.getByTestId('nav-painel').click();
  expect(externas).toEqual([]);
});

test('NFR-01 com a rede desligada após carregar, o fluxo continua', async ({ page, context }) => {
  await entrar(page);
  await context.setOffline(true);
  await criarLevantamentoLab(page);
  await page.getByTestId('nav-painel').click();
  await expect(page.getByTestId('metrica-cartao').first()).toBeVisible();
});

for (const rota of ['/levantamentos', '/levantamentos/novo', '/painel', '/fornecedores', '/configuracoes']) {
  test(`NFR-10 sem violações axe sérias ou críticas em ${rota}`, async ({ page }) => {
    await entrar(page);
    await page.goto(rota);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const graves = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    expect(graves, JSON.stringify(graves.map((v) => v.id))).toEqual([]);
  });
}

test('REQ-CFG-03 restaurar dados volta ao estado inicial', async ({ page }) => {
  await entrar(page);
  await criarLevantamentoLab(page);
  await page.getByTestId('nav-configuracoes').click();
  await page.getByTestId('config-restaurar').click();
  await page.getByTestId('modal-confirmar').click();
  await entrar(page);
  await expect(page.getByTestId('levantamento-linha')).toHaveCount(3);
});
