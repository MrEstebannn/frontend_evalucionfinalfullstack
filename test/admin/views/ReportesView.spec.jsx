import { fireEvent, screen, waitFor } from '@testing-library/react';
import { completarAccion, espiarDescargas, limpiarAlmacenamiento, renderVista } from '../../helpers';
import ReportesView from '../../../src/admin/views/ReportesView';

describe('admin/views/ReportesView', () => {
  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  it('descarga el CSV del último período consultado aunque cambien los filtros', async () => {
    espiarDescargas();
    await renderVista(ReportesView);
    expect(await screen.findByText(/Mostrando/)).not.toBeNull();
    await completarAccion(() => fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-01-01' } }));
    await completarAccion(() => fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-01-31' } }));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Consultar período' })));
    expect(await screen.findByText(/Mostrando 2026-01-01 a 2026-01-31/)).not.toBeNull();

    await completarAccion(() => fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-02-01' } }));
    await completarAccion(() => fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-02-28' } }));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Descargar CSV' })));
    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalled());

    const csvRequest = window.fetch.calls.allArgs().find(([url]) => url.includes('/reportes/csv?'));
    expect(csvRequest[0]).toContain('desde=2026-01-01&hasta=2026-01-31');
  });
});
