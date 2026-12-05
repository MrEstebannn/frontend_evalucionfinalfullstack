import { expect, test } from '@playwright/test';

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
  test('video, navegación y validación a ' + viewport.width + ' px', async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page.getByRole('button', { name: 'Nosotros', exact: true }).click();
    const guia = page.locator('video');
    await expect(guia).toBeVisible();
    await guia.evaluate(elemento => elemento.play());
    await expect.poll(() => guia.evaluate(elemento => elemento.currentTime)).toBeGreaterThan(0.5);
    const video = page.locator('iframe[title*="World Ballet Day"]');
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute('src', /youtube-nocookie\.com\/embed\//);
    await expect(page.getByRole('link', { name: 'Ver la clase en YouTube' })).toHaveAttribute('href', /youtube\.com\/watch\?v=/);
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'contacto@academia.cl' })).toHaveAttribute('href', 'mailto:contacto@academia.cl');

    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page.getByRole('button', { name: 'Formulario de Contacto' }).click();
    const nombre = page.getByLabel('Nombre Completo');
    await expect(nombre).toHaveAttribute('autocomplete', 'name');
    await page.getByRole('button', { name: 'Enviar Mensaje' }).click();
    await expect(nombre).toHaveAttribute('aria-invalid', 'true');
    await expect(nombre).toHaveAccessibleDescription(/El nombre es requerido/);
  });
}