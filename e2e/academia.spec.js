import { test, expect } from '@playwright/test';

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
    await admin.getByLabel('Correo Electrónico').fill('admin@duocuc.cl');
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