import { completarAccion } from '../helpers';
import { screen, fireEvent, within } from '@testing-library/react';
import App from '../../src/App';
import { limpiarAlmacenamiento, renderConTienda } from '../helpers';

describe('App (navegación e integración)', () => {
  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  it('inicia en la página de Inicio', async () => {
    await renderConTienda(<App />);
    expect(screen.queryByText('Nuestras clases')).not.toBeNull();
    expect(screen.queryByText('Tipos de membresía')).not.toBeNull();
  });

  it('navega a Nosotros desde el menú lateral', async () => {
    await renderConTienda(<App />);
    await completarAccion(() => fireEvent.click(screen.getByLabelText('Abrir menú')));
    await completarAccion(() => fireEvent.click(screen.getByText(/Nosotros/)));
    expect(screen.queryByText('Sobre HYPE ACADEMIC')).not.toBeNull();
    expect(screen.queryByText('Nuestras clases')).toBeNull();
  });

  it('abre el modal de inicio de sesión', async () => {
    await renderConTienda(<App />);
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i })));
    expect(within(screen.getByRole('dialog')).queryByText('Ingresar')).not.toBeNull();
  });

  it('inscribirse a una clase actualiza el contador y abre el carrito', async () => {
    await renderConTienda(<App />);
    const clases = await screen.findAllByRole('button', { name: 'Inscribirme' });
    await completarAccion(() => fireEvent.click(clases[0]));
    expect(screen.getByTestId('cart-count').textContent).toBe('1');
    expect(within(screen.getByRole('dialog')).queryByText('Ballet Principiante')).not.toBeNull();
  });
});