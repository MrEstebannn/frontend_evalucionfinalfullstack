import { identificarCompra, cerrarIntento } from '../../src/utils/solicitudCompra';

describe('Solicitud de compra pendiente', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => sessionStorage.clear());

  it('conserva el UUID al recargar y evita guardar los datos del comprador', async () => {
    const datos = { correo: 'cliente@example.com', items: [101] };
    const primero = await identificarCompra(datos, 'cliente', null);
    expect((await identificarCompra(datos, 'cliente', null)).id).toBe(primero.id);
    expect(sessionStorage.getItem('hype-intento-compra')).not.toContain('cliente@example.com');
    cerrarIntento(primero.id);
    expect((await identificarCompra(datos, 'cliente', null)).id).not.toBe(primero.id);
  });

  it('asigna otra operación al cambiar el titular o el pedido', async () => {
    const primero = await identificarCompra({ cantidad: 1 }, 'invitado', null);
    const segunda = await identificarCompra({ cantidad: 1 }, 'cliente', primero);
    expect(segunda.id).not.toBe(primero.id);
    expect((await identificarCompra({ cantidad: 2 }, 'cliente', segunda)).id).not.toBe(segunda.id);
  });
});
