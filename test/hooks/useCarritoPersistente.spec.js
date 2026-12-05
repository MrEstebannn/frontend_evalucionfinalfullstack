import { act, renderHook, waitFor } from '@testing-library/react';
import { useCarritoPersistente } from '../../src/hooks/useCarritoPersistente';

describe('carrito persistente', () => {
  beforeEach(() => localStorage.removeItem('hype_cart'));
  afterEach(() => localStorage.removeItem('hype_cart'));

  it('fusiona el invitado una vez, persiste cantidades y recupera la cesta al volver', async () => {
    const producto = { id: 'c-1', idProducto: 100, nombre: 'Bolso', precio: 10000, cantidad: 1 };
    localStorage.setItem('hype_cart', JSON.stringify([producto]));
    let cuenta = { revision: 2, items: [{ ...producto, id: 'a-1', cantidad: 2 }] };
    const peticion = spyOn(window, 'fetch').and.callFake(async (_ruta, opciones) => {
      if (opciones.method === 'PUT') {
        const siguiente = JSON.parse(opciones.body);
        expect(siguiente.revision).toBe(cuenta.revision);
        cuenta = { revision: cuenta.revision + 1, items: siguiente.items };
      }
      const respuesta = cuenta;
      return { ok: true, status: 200, json: async () => respuesta };
    });

    const primera = renderHook(() => useCarritoPersistente('cliente'));
    await waitFor(() => { if (primera.result.current.items[0]?.cantidad !== 2) throw new Error('Cesta aún sin recuperar'); });
    await waitFor(() => { if (JSON.parse(localStorage.getItem('hype_cart')).length) throw new Error('Fusión en curso'); });
    act(() => primera.result.current.actualizar(items => items.map(item => ({ ...item, cantidad: 3 }))));
    await waitFor(() => { if (cuenta.items[0].cantidad !== 3) throw new Error('Guardado en curso'); });
    primera.unmount();

    const segunda = renderHook(() => useCarritoPersistente('cliente'));
    await waitFor(() => { if (segunda.result.current.items[0]?.cantidad !== 3) throw new Error('Recuperación en curso'); });
    expect(peticion.calls.allArgs().map(([, opciones]) => opciones.method)).toEqual(['GET', 'PUT', 'PUT', 'GET']);
  });
});