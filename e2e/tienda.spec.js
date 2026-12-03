import { test, expect } from '@playwright/test';
import { randomInt, randomUUID } from 'node:crypto';

const boton = (pagina, nombre) => pagina.getByRole('button', { name: nombre, exact: true });

async function login(pagina, correo, clave) {
  await pagina.goto('/');
  await boton(pagina, 'Iniciar Sesión').click();
  await pagina.getByLabel('Correo Electrónico').fill(correo);
  await pagina.getByLabel('Contraseña', { exact: true }).fill(clave);
  await boton(pagina, 'Ingresar').click();
}

test('registro, compra, persistencia y permisos de los tres roles', async ({ browser, request }) => {
  const adminClave = process.env.HYPE_ADMIN_PASSWORD;
  const vendedorClave = process.env.HYPE_SELLER_PASSWORD;
  expect(adminClave, 'Define HYPE_ADMIN_PASSWORD').toBeTruthy();
  expect(vendedorClave, 'Define HYPE_SELLER_PASSWORD').toBeTruthy();
  const run = String(randomInt(300000000, 699999999));
  const nombre = 'Cinta ensayo ' + run;
  const correo = 'ensayo.' + run + '@gmail.com';
  const clave = randomUUID().slice(0, 10);
  const baseURL = test.info().project.use.baseURL;
  const crearPagina = () => browser.newPage({ baseURL });
  const admin = await crearPagina();
  const cliente = await crearPagina();
  const vendedor = await crearPagina();
  const auth = await request.post('/api/v1/sesion/login', { data: { correo: 'admin@duocuc.cl', password: adminClave } });
  expect(auth.ok()).toBeTruthy();
  const headers = { Authorization: 'Bearer ' + (await auth.json()).accessToken };
  let idProducto;
  let idOrden;
  try {
    await login(admin, 'admin@duocuc.cl', adminClave);
    await expect(admin.getByTestId('usuario-activo')).toBeVisible();
    await boton(admin, 'Abrir menú').click();
    await boton(admin, 'Panel Administrador').click();
    await boton(admin, 'Nuevo producto').click();
    await admin.getByLabel('Código', { exact: true }).fill('ENS-' + run);
    await admin.getByLabel('Nombre', { exact: true }).fill(nombre);
    await admin.getByLabel('Categoría', { exact: true }).selectOption('Accesorios');
    await admin.getByLabel('Precio ($)', { exact: true }).fill('8000');
    await admin.getByLabel('Stock', { exact: true }).fill('4');
    const alta = admin.waitForResponse(r => r.url().endsWith('/api/v1/articulos') && r.request().method() === 'POST');
    await boton(admin, 'Guardar producto').click();
    const producto = await alta;
    expect(producto.status()).toBe(201);
    idProducto = (await producto.json()).id;
    await expect(admin.getByText(nombre, { exact: true })).toBeVisible();

    await cliente.goto('/');
    await boton(cliente, 'Inscribirse').click();
    await cliente.locator('#regRun').fill(run);
    await cliente.locator('#regNombre').fill('Ana');
    await cliente.locator('#regApellidos').fill('Soto');
    await cliente.locator('#regCorreo').fill(correo);
    await cliente.locator('#regPass').fill(clave);
    await cliente.locator('#regPassConfirm').fill(clave);
    await cliente.locator('#regRegion').selectOption('Región Metropolitana de Santiago');
    await cliente.locator('#regComuna').selectOption('Maipú');
    await cliente.locator('#regDireccion').fill('Calle de ensayo 12');
    await boton(cliente, 'Registrar Usuario').click();
    await expect(cliente.getByTestId('usuario-activo')).toHaveText('Hola, Ana');
    await cliente.reload();
    await expect(cliente.getByTestId('usuario-activo')).toHaveText('Hola, Ana');
    await boton(cliente, 'Abrir menú').click();
    await expect(boton(cliente, 'Panel Administrador')).toHaveCount(0);
    await boton(cliente, 'Tienda & Productos').click();
    await cliente.locator('.card').filter({ has: cliente.getByRole('heading', { name: nombre }) }).getByText('Añadir al Carrito').click();
    await cliente.getByRole('button', { name: /Carrito/ }).filter({ has: cliente.getByTestId('cart-count') }).click();
    await boton(cliente, 'PAGAR').click();
    await cliente.getByLabel(/Retiro en tienda/).check();
    await cliente.getByRole('button', { name: /Pagar ahora/ }).click();
    await cliente.getByLabel('Titular de la Tarjeta').fill('Ana Soto');
    await cliente.getByLabel('Número de Tarjeta').fill('4111111111111111');
    await cliente.getByLabel('Expiración (MM/AA)').fill('12/29');
    await cliente.getByLabel('CVV').fill('123');
    const compra = cliente.waitForResponse(r => r.url().endsWith('/api/v1/ventas') && r.request().method() === 'POST');
    await boton(cliente, 'Confirmar Pago').click();
    const respuesta = await compra;
    expect(respuesta.status()).toBe(201);
    const orden = await respuesta.json();
    idOrden = orden.id;
    expect(orden.total).toBe(8000);
    expect(orden.cliente.run).toBe(run);
    await expect(cliente.getByRole('heading', { name: '¡Pago correcto!' })).toBeVisible();
    const inventario = await request.get('/api/v1/articulos/' + idProducto);
    expect((await inventario.json()).stock).toBe(3);

    await login(vendedor, 'vendedor@duocuc.cl', vendedorClave);
    await expect(vendedor.getByRole('heading', { name: 'Productos', exact: true })).toBeVisible();
    await expect(boton(vendedor, 'Nuevo producto')).toHaveCount(0);
    await vendedor.getByRole('row').filter({ hasText: nombre }).getByText('Ver detalle').click();
    await expect(vendedor.getByText('Stock disponible: 3')).toBeVisible();
    await boton(vendedor, 'Órdenes / Boletas').click();
    await vendedor.getByRole('row').filter({ hasText: orden.numero }).getByText('Ver boleta').click();
    await expect(vendedor.getByRole('heading', { name: 'Boleta #' + orden.numero })).toBeVisible();
    await expect(vendedor.getByLabel('Cambiar estado')).toHaveCount(0);
    await vendedor.locator('main').screenshot({ path: test.info().outputPath('boleta.png') });
    await vendedor.reload();
    await expect(vendedor.getByRole('heading', { name: 'Boleta #' + orden.numero })).toBeVisible();
    await boton(vendedor, 'Cerrar sesión').click();
    await expect(boton(vendedor, 'Iniciar Sesión')).toBeVisible();
  } finally {
    if (idOrden) await request.delete('/api/v1/ventas/' + idOrden, { headers });
    if (idProducto) await request.delete('/api/v1/articulos/' + idProducto, { headers });
    await request.delete('/api/v1/cuentas/' + run, { headers });
    await Promise.all([admin.close(), cliente.close(), vendedor.close()]);
  }
});
