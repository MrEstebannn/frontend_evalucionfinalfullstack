import { expect, test } from '@playwright/test';

test('vendedor accede solo a productos y órdenes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Iniciar Sesión', exact: true }).click();
  await page.getByLabel('Correo Electrónico').fill('vendedor@duoc.cl');
  await page.getByLabel('Contraseña', { exact: true }).fill(process.env.HYPE_SELLER_PASSWORD);
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const menu = page.locator('.admin-sidebar nav');
  await expect(menu.getByRole('button')).toHaveCount(2, { timeout: 30000 });
  await expect(menu.getByRole('button', { name: 'Productos', exact: true })).toBeVisible();
  await expect(menu.getByRole('button', { name: 'Órdenes / Boletas', exact: true })).toBeVisible();
  await menu.getByRole('button', { name: 'Órdenes / Boletas', exact: true }).click();
  const boleta = page.getByRole('button', { name: 'Ver boleta', exact: true }).first();
  await expect(boleta).toBeVisible();
  await boleta.click();
  await expect(page.getByRole('heading', { name: /^Boleta #/ })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('boleta-vendedor.png') });
});