import { test, expect } from '@playwright/test';
import { randomInt, randomUUID } from 'node:crypto';

const boton = (pagina, nombre) => pagina.getByRole('button', { name: nombre, exact: true });

test('el administrador publica y el visitante móvil comprueba la edición persistida', async ({ browser }) => {
  test.setTimeout(120000);
  const baseURL = test.info().project.use.baseURL;
  const admin = await browser.newPage({ baseURL, viewport: { width: 1366, height: 900 } });
  const visitante = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const titulo = 'Noticia de prueba ' + Date.now();
  let fila;
  try {
    await admin.goto('/');
    await boton(admin, 'Iniciar Sesión').click();
    await admin.getByLabel('Correo Electrónico').fill('admin@duoc.cl');
    await admin.getByLabel('Contraseña', { exact: true }).fill(process.env.HYPE_ADMIN_PASSWORD);
    await boton(admin, 'Ingresar').click();
    await expect(admin.getByTestId('usuario-activo')).toBeVisible({ timeout: 30000 });
    await boton(admin, 'Abrir menú').click();
    await boton(admin, 'Panel Administrador').click();
    await boton(admin, 'Publicaciones').click();
    await admin.getByLabel('Título', { exact: true }).fill(titulo);
    await admin.getByLabel('Resumen', { exact: true }).fill('Ensayo abierto a la comunidad');
    await admin.getByLabel('Imagen (ruta /img/ o URL HTTPS)').fill('/img/foto-ballet.jpg');
    await admin.getByLabel('Texto', { exact: true }).fill('Primera versión del artículo.');
    await boton(admin, 'Guardar').click();
    fila = admin.getByRole('listitem').filter({ hasText: titulo });
    await expect(fila).toContainText('Borrador');
    await boton(fila, 'Editar').click();
    await admin.getByLabel('Texto', { exact: true }).fill('Versión revisada del artículo.');
    await admin.getByLabel('Visible en la tienda').check();
    await boton(admin, 'Guardar').click();
    await expect(fila).toContainText('Publicado');
    await admin.screenshot({ path: test.info().outputPath('publicaciones-administrador.png') });

    await visitante.goto('/');
    await boton(visitante, 'Abrir menú').click();
    await boton(visitante, 'Noticias & Blogs').click();
    await expect(visitante.getByText(titulo, { exact: true })).toBeVisible();
    const tarjeta = visitante.locator('.card').filter({ hasText: titulo });
    await boton(tarjeta, 'Ver Caso').click();
    await expect(visitante.getByText('Versión revisada del artículo.')).toBeVisible();
    await visitante.reload();
    await expect(visitante.getByText('Versión revisada del artículo.')).toBeVisible();
    await visitante.screenshot({ path: test.info().outputPath('noticia-visitante-movil.png'), fullPage: true });
  } finally {
    if (fila && await fila.count()) {
      admin.once('dialog', dialogo => dialogo.accept());
      await boton(fila, 'Eliminar').click();
      await expect(fila).toHaveCount(0);
    }
    await admin.close();
    await visitante.close();
  }
});
test('el cliente recupera su carrito y confirma un cupo con membresía pagada', async ({ page, request }) => {
  test.setTimeout(120000);
  const run = String(randomInt(220000000, 230000000));
  const correo = 'academia.chrome.' + run + '@gmail.com';
  const password = 'Academia42';
  const datosCliente = { run, correo, password, nombre: 'Cliente', apellidos: 'Academia' };
  const registro = await request.post('/api/v1/sesion/registro', {
    data: { ...datosCliente, region: 'Región Metropolitana de Santiago', comuna: 'Santiago', direccion: '' },
  });
  expect(registro.status()).toBe(201);
  const login = await request.post('/api/v1/sesion/login', { data: { correo, password } });
  expect(login.ok()).toBeTruthy();
  const headers = { Authorization: 'Bearer ' + (await login.json()).accessToken };
  const [plan] = await (await request.get('/api/v1/planes')).json();
  const [clase] = await (await request.get('/api/v1/agenda')).json();
  const compra = await request.post('/api/v1/ventas', {
    headers,
    data: {
      solicitud: randomUUID(), entrega: { nombre: 'Cliente', apellidos: 'Academia', correo, opcionEntrega: 'retiro' },
      items: [{ tipoAcademia: 'plan', idAcademia: plan.id, nombre: plan.tituloItem, cantidad: 1 }],
    },
  });
  expect(compra.status()).toBe(201);

  await page.goto('/');
  await boton(page, 'Iniciar Sesión').click();
  await page.getByLabel('Correo Electrónico').fill(correo);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await boton(page, 'Ingresar').click();
  await expect(page.getByTestId('usuario-activo')).toBeVisible({ timeout: 30000 });
  await expect(page.getByText(plan.tituloItem + ' · Activa', { exact: false })).toBeVisible({ timeout: 20000 });
  const tarjeta = page.locator('.card').filter({ has: page.getByRole('heading', { name: clase.nombre, exact: true }) });
  await expect(boton(tarjeta, 'Inscribirme')).toBeEnabled({ timeout: 20000 });
  const guardado = page.waitForResponse(respuesta => respuesta.url().endsWith('/api/v1/cesta/propio/lineas') && respuesta.request().method() === 'POST', { timeout: 20000 });
  await boton(tarjeta, 'Inscribirme').click();
  expect((await guardado).ok()).toBeTruthy();
  await expect(page.getByRole('dialog').getByText(clase.nombre, { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByTestId('usuario-activo')).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: /Carrito/ }).click();
  await expect(page.getByRole('dialog').getByText(clase.nombre, { exact: true })).toBeVisible({ timeout: 15000 });
  const modal = page.getByRole('dialog');
  const cantidad = page.waitForResponse(respuesta => respuesta.url().endsWith('/api/v1/cesta/propio') && respuesta.request().method() === 'PUT');
  await boton(modal, 'Agregar una unidad').click();
  expect((await cantidad).ok()).toBeTruthy();
  const baja = page.waitForResponse(respuesta => respuesta.url().includes('/api/v1/cesta/propio/lineas?revision=') && respuesta.request().method() === 'DELETE');
  await boton(modal, 'Eliminar del carrito').click();
  expect((await baja).ok()).toBeTruthy();
  await expect(modal.getByText('El carrito está vacío.')).toBeVisible();
  await boton(modal, 'Seguir Comprando').click();

  await page.getByLabel('Clase para reservar').selectOption(String(clase.id));
  await boton(page, 'Reservar cupo').click();
  await expect(page.getByText('Inscripción confirmada.', { exact: true })).toBeVisible({ timeout: 20000 });
  await page.getByRole('heading', { name: 'Mis inscripciones', exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath('inscripcion-cliente.png') });
  await boton(page, 'Cancelar inscripción').click();
  await expect(page.getByText('Inscripción cancelada.', { exact: true })).toBeVisible({ timeout: 20000 });

  await boton(tarjeta, 'Inscribirme').click();
  await boton(page.getByRole('dialog'), 'PAGAR').click();
  await expect(page.getByText(/Inscripción digital.*Sin costo de envío/)).toBeVisible();
  await expect(page.getByLabel(/Despacho a domicilio/)).toHaveCount(0);
  const pagar = page.getByRole('button', { name: /Pagar ahora/ });
  await expect(pagar).toHaveText('Pagar ahora $' + clase.precio.toLocaleString('es-CL'));
  await pagar.click();
  await page.getByLabel('Titular de la Tarjeta').fill('Cliente Academia');
  await page.getByLabel('Número de Tarjeta').fill('4111111111111111');
  await page.getByLabel('Expiración (MM/AA)').fill('12/29');
  await page.getByLabel('CVV').fill('123');
  const venta = page.waitForResponse(r => r.url().endsWith('/api/v1/ventas') && r.request().method() === 'POST');
  await boton(page, 'Confirmar Pago').click();
  const respuesta = await venta;
  expect(respuesta.status()).toBe(201);
  expect(await respuesta.json()).toMatchObject({ envio: 0, total: clase.precio, estado: 'Pagada' });
});