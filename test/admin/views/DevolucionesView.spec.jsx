import { fireEvent, screen, waitFor } from '@testing-library/react';
import { completarAccion, limpiarAlmacenamiento, renderVista } from '../../helpers';
import { simularFallaSiguienteDevolucion } from '../../fixtures/api';
import DevolucionesView from '../../../src/admin/views/DevolucionesView';

describe('admin/views/DevolucionesView', () => {
  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  it('muestra el RUN del comprador al preparar una devolución', async () => {
    await renderVista(DevolucionesView);
    expect(screen.getByRole('heading', { name: 'Devoluciones' })).not.toBeNull();
    expect(screen.getByLabelText('Venta').textContent).toContain('RUN 182345678');
  });

  it('mantiene el mismo UUID cuando se reintenta una respuesta perdida', async () => {
    simularFallaSiguienteDevolucion();
    await renderVista(DevolucionesView);
    await completarAccion(() => fireEvent.change(screen.getByLabelText('Venta'), { target: { value: '2' } }));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Devolver' })));
    expect((await screen.findAllByText('Respuesta temporalmente no disponible')).length).toBeGreaterThan(0);
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Devolver' })));
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Devolución confirmada'));

    const solicitudes = window.fetch.calls.allArgs()
      .filter(([url, opciones]) => url.includes('/ventas/2/devoluciones') && opciones.method === 'POST')
      .map(([, opciones]) => JSON.parse(opciones.body).solicitudId);
    expect(solicitudes.length).toBe(2);
    expect(solicitudes[0]).toBe(solicitudes[1]);
  });

  it('deja al Vendedor consultar sin mostrar controles de registro', async () => {
    await renderVista(DevolucionesView, { vendedor: true });
    expect(screen.getByText('Consulta el historial completo de devoluciones confirmadas.')).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Devolver' })).toBeNull();
    expect(screen.queryByLabelText('Venta')).toBeNull();
  });
});
