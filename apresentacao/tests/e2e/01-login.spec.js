// TST-E2E-01 — REQ-AUT-01..03, AC-AUT-01..03
import { test, expect } from '@playwright/test';
import { entrar, USUARIO } from './helpers.js';

test('AC-AUT-01 login válido leva à lista com 3 levantamentos históricos', async ({ page }) => {
  await entrar(page);
  await expect(page.getByTestId('levantamento-linha')).toHaveCount(3);
  await expect(page.getByTestId('usuario-nome')).toHaveText('Ana Beatriz Moura');
});

test('AC-AUT-02 senha errada mostra erro e não navega', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('login-email').fill(USUARIO.email);
  await page.getByTestId('login-senha').fill('errada');
  await page.getByTestId('login-entrar').click();
  await expect(page.getByTestId('login-erro')).toHaveText('E-mail ou senha incorretos.');
  await expect(page).toHaveURL(/\/login$/);
});

test('AC-AUT-03 rota protegida sem sessão redireciona para /login', async ({ page }) => {
  await page.goto('/painel');
  await expect(page).toHaveURL(/\/login$/);
});

test('AC-AUT-04 sessão sobrevive ao recarregar; sair encerra', async ({ page }) => {
  await entrar(page);
  await page.reload();
  await expect(page).toHaveURL(/\/levantamentos$/);
  await page.getByTestId('nav-sair').click();
  await expect(page).toHaveURL(/\/login$/);
});
