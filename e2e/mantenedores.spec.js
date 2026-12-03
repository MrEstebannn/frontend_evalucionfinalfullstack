import { test, expect } from '@playwright/test';
import { randomInt, randomUUID } from 'node:crypto';

test('el administrador usa los cuatro verbos desde los tres mantenedores', async ({ page }) => {
  const run = String(randomInt(300000000, 699999999));
  const nombre = 'Ensayo ' + run;
  const boton = (etiqueta, zona = page) => zona.getByRole('button', { name: new RegExp(etiqueta + '$') });
  const metodos = new Map();
  page.on('response', respuesta => {
    const ruta = new URL(respuesta.url()).pathname;
    const grupo = ruta.match(/^\/api\/v1\/(familias|articulos|cuentas)(?:\/|$)/)?.[1];
    if (grupo && respuesta.ok()) {
      if (!metodos.has(grupo)) metodos.set(grupo, new Set());
      metodos.get(grupo).add(respuesta.request().method());
    }
  });
  page.on('dialog', dialogo => dialogo.accept());
  await page.goto('/');
  await boton('Iniciar Sesión').click();
  await page.getByLabel('Correo Electrónico').fill('admin@duocuc.cl');
  await page.getByLabel('Contraseña', { exact: true }).fill(process.env.HYPE_ADMIN_PASSWORD);
  await boton('Ingresar').click();
  await expect(page.getByTestId('usuario-activo')).toBeVisible();
  await boton('Abrir menú').click();
  await boton('Panel Administrador').click();

  await boton('Categorías', page.locator('aside')).click();
  await boton('Nueva categoría').click();
  await page.locator('#catNombre').fill(nombre);
  await boton('Crear categoría').click();
  const categoria = page.locator('.card').filter({ has: page.getByRole('heading', { name: nombre, exact: true }) });
  await boton('Editar', categoria).click();
  await page.locator('#catDescripcion').fill('Categoría para el ensayo');
  await boton('Guardar cambios').click();
  await expect(categoria).toContainText('Categoría para el ensayo');

  await boton('Nuevo producto', page.locator('aside')).click();
  await page.locator('#prodCodigo').fill('G-' + run);
  await page.locator('#prodNombre').fill(nombre);
  await page.locator('#prodCategoria').selectOption(nombre);
  await page.locator('#prodPrecio').fill('8000');
  await page.locator('#prodStock').fill('4');
  await page.locator('#prodCritico').fill('5');
  await boton('Guardar producto').click();
  const producto = page.getByRole('row').filter({ hasText: 'G-' + run });
  await boton('Editar', producto).click();
  await page.locator('#prodStock').fill('5');
  await boton('Guardar cambios').click();
  await expect(producto.getByRole('cell', { name: '5 Crítico', exact: true })).toBeVisible();
  await boton('Stock crítico', page.locator('aside')).click();
  const filaStock = page.getByRole('row').filter({ hasText: 'G-' + run });
  await filaStock.getByRole('spinbutton').fill('2');
  const movimiento = page.waitForResponse(r => r.url().includes('/existencias/') && r.request().method() === 'POST');
  await boton('Reponer', filaStock).click();
  const respuesta = await movimiento;
  expect(respuesta.ok()).toBeTruthy();
  const asiento = await respuesta.json();
  expect(asiento.saldoPosterior).toBe(7);
  const repeticion = await page.request.post(respuesta.url(), {
    headers: { Authorization: (await respuesta.request().allHeaders()).authorization },
    data: respuesta.request().postDataJSON(),
  });
  expect(repeticion.ok()).toBeTruthy();
  expect((await repeticion.json()).id).toBe(asiento.id);
  await expect(filaStock).toHaveCount(0);
  await boton('Listado', page.locator('aside')).click();
  await expect(producto.getByRole('cell', { name: '7', exact: true })).toBeVisible();
  await boton('Eliminar', producto).click();
  await expect(producto).toHaveCount(0);

  await boton('Categorías', page.locator('aside')).click();
  await boton('Eliminar', categoria).click();
  await expect(categoria).toHaveCount(0);

  await boton('Usuarios', page.locator('aside')).click();
  await boton('Nuevo usuario').click();
  await page.locator('#usrRun').fill(run);
  await page.locator('#usrNombre').fill('Ana');
  await page.locator('#usrApellidos').fill('Soto');
  await page.locator('#usrCorreo').fill('ensayo.' + run + '@gmail.com');
  await page.locator('#usrClave').fill(randomUUID().slice(0, 12));
  await page.locator('#usrRegion').selectOption('Región Metropolitana de Santiago');
  await page.locator('#usrComuna').selectOption('Maipú');
  await page.locator('#usrDireccion').fill('Sala de ensayo');
  await boton('Crear usuario').click();
  const cuenta = page.getByRole('row').filter({ hasText: run });
  await boton('Editar', cuenta).click();
  await page.locator('#usrNombre').fill('Amanda');
  await boton('Guardar cambios').click();
  await expect(cuenta).toContainText('Amanda');
  await boton('Eliminar', cuenta).click();
  await expect(cuenta).toHaveCount(0);
  for (const alias of ['familias', 'articulos', 'cuentas']) {
    expect([...metodos.get(alias)].sort(), alias).toEqual(['DELETE', 'GET', 'POST', 'PUT']);
  }
});
