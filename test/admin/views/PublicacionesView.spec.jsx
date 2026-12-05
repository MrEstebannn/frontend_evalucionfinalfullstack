import { fireEvent, render, screen } from '@testing-library/react';
import PublicacionesView from '../../../src/admin/views/PublicacionesView';

describe('PublicacionesView', () => {
  it('carga un borrador, lo publica y permite quitarlo del listado', async () => {
    const borrador = {
      id: 12, titulo: 'Ensayo abierto', resumen: 'Invitación',
      imagen: '/img/foto-salsa.jpg', texto: 'Viernes por la tarde', publicada: false,
    };
    const fetch = spyOn(window, 'fetch').and.callFake(async (ruta, opciones) => {
      if (opciones.method === 'DELETE') return { ok: true, status: 204 };
      return {
        ok: true, status: 200,
        json: async () => ruta.endsWith('/gestion') ? [borrador] : { ...borrador, publicada: true },
      };
    });
    spyOn(window, 'confirm').and.returnValue(true);
    render(<PublicacionesView />);
    expect(await screen.findByText('Ensayo abierto · Borrador')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    fireEvent.click(screen.getByLabelText('Visible en la tienda'));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Ensayo abierto · Publicado')).toBeTruthy();
    expect(fetch.calls.mostRecent().args[0]).toBe('/api/v1/noticias/12');
    expect(fetch.calls.mostRecent().args[1].method).toBe('PUT');
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    await screen.findByRole('button', { name: 'Guardar' });
    expect(fetch.calls.mostRecent().args[1].method).toBe('DELETE');
  });
});