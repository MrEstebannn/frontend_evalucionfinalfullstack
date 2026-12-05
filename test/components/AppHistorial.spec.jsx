import { completarAccion } from '../helpers';
import { screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import { limpiarAlmacenamiento, renderConTienda } from '../helpers';

describe('App (historial del navegador)', () => {
  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  const irANosotros = async () => {
    await completarAccion(() => fireEvent.click(screen.getByLabelText('Abrir menú')));
    await completarAccion(() => fireEvent.click(screen.getByText(/Nosotros/)));
  };

  it('al ir a Nosotros se agrega una entrada al historial', async () => {
    await renderConTienda(<App />);
    await irANosotros();
    expect(window.history.state.seccion).toBe('nosotros');
  });

  it('Atrás (popstate) vuelve al Inicio', async () => {
    await renderConTienda(<App />);
    await irANosotros();
    expect(screen.queryByText('Sobre HYPE ACADEMIC')).not.toBeNull();
    await completarAccion(() => fireEvent(window, new PopStateEvent('popstate', { state: { seccion: 'inicio' } })));
    expect(screen.queryByText('Nuestras clases')).not.toBeNull();
    expect(screen.queryByText('Sobre HYPE ACADEMIC')).toBeNull();
  });

  it('Adelante (popstate) vuelve a la sección guardada en el historial', async () => {
    await renderConTienda(<App />);
    await screen.findByRole('heading', { name: 'Nuestras clases' });
    await completarAccion(() => fireEvent(window, new PopStateEvent('popstate', { state: { seccion: 'blogs' } })));
    expect(await screen.findByRole('heading', { name: 'Noticias y Casos Curiosos' })).toBeTruthy();
  });

  it('guarda parámetros de detalle en el historial y los restaura', async () => {
    await renderConTienda(<App />);
    await completarAccion(() => fireEvent.click(screen.getByLabelText('Abrir menú')));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: /Tienda & Productos/ })));
    await screen.findByRole('heading', { name: 'Tienda de Productos' });
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: 'Ver Detalle' })[0]));
    await screen.findByRole('heading', { name: 'Zapatillas de Ballet Profesional' });
    expect(window.history.state).toEqual({ seccion: 'producto-detalle', params: { id: 101 } });
    await completarAccion(() => fireEvent(window, new PopStateEvent('popstate', { state: { seccion: 'producto-detalle', params: { id: 103 } } })));
    expect(screen.getByRole('heading', { name: 'Pants Urban Hip-Hop' })).not.toBeNull();
  });
  it('Atrás cierra los modales abiertos', async () => {
    await renderConTienda(<App />);
    await completarAccion(() => fireEvent.click(screen.getByText('Iniciar Sesión')));
    expect(screen.queryByRole('dialog')).not.toBeNull();
    await completarAccion(() => fireEvent(window, new PopStateEvent('popstate', { state: { seccion: 'inicio' } })));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
