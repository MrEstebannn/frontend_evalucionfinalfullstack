import { completarAccion } from '../helpers';
import { screen, fireEvent } from '@testing-library/react';
import CarritoModal from '../../src/components/carrito/CarritoModal';
import { limpiarAlmacenamiento, renderConTienda } from '../helpers';

describe('components/carrito/CarritoModal', () => {
  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  const abrir = async (props = {}) =>
    await renderConTienda(<CarritoModal abierto onCerrar={() => {}} onPagar={() => {}} {...props} />);

  it('con el carrito vacío muestra el aviso y deshabilita PAGAR', async () => {
    await abrir();
    expect(screen.queryByText('El carrito está vacío.')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'PAGAR' }).disabled).toBeTrue();
  });

  it('un cupón inválido muestra el mensaje de error', async () => {
    await abrir();
    await completarAccion(() => fireEvent.change(screen.getByPlaceholderText('Ingrese cupón de descuento'), { target: { value: 'FALSO' } }));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'APLICAR' })));
    expect(screen.queryByText(/Cupón inexistente/)).not.toBeNull();
  });

  it('muestra claramente cupones vencidos e inactivos', async () => {
    await abrir();
    const entrada = screen.getByPlaceholderText('Ingrese cupón de descuento');
    await completarAccion(() => fireEvent.change(entrada, { target: { value: 'VENCIDO' } }));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'APLICAR' })));
    expect(screen.getByRole('status').textContent).toContain('Cupón vencido');
    await completarAccion(() => fireEvent.change(entrada, { target: { value: 'INACTIVO' } }));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'APLICAR' })));
    expect(screen.getByRole('status').textContent).toContain('Cupón inactivo');
  });

  it('un cupón válido muestra la confirmación y el descuento', async () => {
    localStorage.setItem('hype_cart', JSON.stringify([{ id: 'test', idProducto: 101, nombre: 'Producto', precio: 10000, cantidad: 1 }]));
    await abrir();
    await completarAccion(() => fireEvent.change(screen.getByPlaceholderText('Ingrese cupón de descuento'), { target: { value: 'hype10' } }));
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'APLICAR' })));
    expect(screen.queryByText(/Cupón aplicado: descuento de \$5.000/)).not.toBeNull();
    expect(screen.queryByText(/Descuento aplicado/)).not.toBeNull();
  });

  it('"Seguir Comprando" cierra el modal', async () => {
    const onCerrar = jasmine.createSpy('onCerrar');
    await abrir({ onCerrar });
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Seguir Comprando' })));
    expect(onCerrar).toHaveBeenCalled();
  });
});
