import { test, expect } from '@playwright/test';

const boton = (pagina, nombre) => pagina.getByRole('button', { name: nombre, exact: true });

test('la boleta y el CSV muestran los importes del caso principal', async ({ page, request, browser }) => {
  const fecha = process.env.HYPE_FECHA_CASO;
  const correo = process.env.HYPE_CORREO_CASO;
  test.skip(!fecha || !correo, 'Ejecuta primero prueba-oficial.ps1 -SoloPrincipal.');
  test.setTimeout(150000);

  await page.goto('/');
  await boton(page, 'Iniciar Sesión').click();
  await page.getByLabel('Correo Electrónico').fill('admin@duocuc.cl');
  await page.getByLabel('Contraseña', { exact: true }).fill(process.env.HYPE_ADMIN_PASSWORD);
  await boton(page, 'Ingresar').click();
  await expect(page.getByTestId('usuario-activo')).toBeVisible({ timeout: 30000 });
  await boton(page, 'Abrir menú').click();
  await boton(page, 'Panel Administrador').click();
  await boton(page, 'Órdenes / Boletas').click();
  await page.getByLabel('Buscar órdenes').fill(correo);
  await boton(page, 'Ver boleta').click();
  await expect(page.getByText(/Monto devuelto:.*10\.000/)).toBeVisible({ timeout: 20000 });
  const linea = page.getByRole('row').filter({ hasText: 'Producto oficial Matías' });
  await expect(linea.getByRole('cell').last()).toHaveText('1');
  await page.reload();
  await expect(page.getByText(/Monto devuelto:.*10\.000/)).toBeVisible({ timeout: 30000 });
  await page.screenshot({ path: test.info().outputPath('boleta-caso-pauta.png') });

  await boton(page, 'Reportes').click();
  await page.getByLabel('Desde').fill(fecha);
  await page.getByLabel('Hasta').fill(fecha);
  await boton(page, 'Consultar período').click();
  const panel = page.locator('.card').filter({ hasText: 'Ventas netas' });
  await expect(panel).toContainText('10.000', { timeout: 20000 });
  const csv = page.waitForResponse(respuesta => respuesta.url().includes('/api/v1/reportes/csv?'));
  await boton(page, 'Descargar CSV').click();
  expect(await (await csv).text()).toContain(',20000,10000,10000,');
  await page.screenshot({ path: test.info().outputPath('reporte-caso-pauta.png') });

  const sesion = await request.post('/api/v1/sesion/login', {
    data: { correo: 'vendedor@duocuc.cl', password: process.env.HYPE_SELLER_PASSWORD },
  });
  const headers = { Authorization: 'Bearer ' + (await sesion.json()).accessToken };
  expect((await request.get('/api/v1/noticias/gestion', { headers })).status()).toBe(403);
  expect((await request.get('/api/v1/reportes?desde=' + fecha + '&hasta=' + fecha, { headers })).status()).toBe(403);

  const vendedor = await browser.newPage({ baseURL: test.info().project.use.baseURL });
  try {
    await vendedor.goto('/');
    await boton(vendedor, 'Iniciar Sesión').click();
    await vendedor.getByLabel('Correo Electrónico').fill('vendedor@duocuc.cl');
    await vendedor.getByLabel('Contraseña', { exact: true }).fill(process.env.HYPE_SELLER_PASSWORD);
    await boton(vendedor, 'Ingresar').click();
    await boton(vendedor, 'Órdenes / Boletas').click({ timeout: 30000 });
    await vendedor.getByLabel('Buscar órdenes').fill(correo);
    await boton(vendedor, 'Ver boleta').click();
    await expect(vendedor.getByText(/Monto devuelto:.*10\.000/)).toBeVisible({ timeout: 20000 });
    await expect(boton(vendedor, 'Registrar devolución')).toHaveCount(0);
    await vendedor.screenshot({ path: test.info().outputPath('boleta-vendedor.png') });
  } finally {
    await vendedor.close();
  }
});