import { completarAccion } from '../../helpers';
import { screen, fireEvent } from '@testing-library/react';
import CriticosView from '../../../src/admin/views/CriticosView';
import { productosDB } from '../../fixtures/db';
import { limpiarAlmacenamiento, renderVista } from '../../helpers';

describe('admin/views/CriticosView', () => {
  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  it('lista solo los productos con stock igual o menor al mínimo', async () => {
    await renderVista(CriticosView);
    expect(screen.queryByText('Malla de Danza Elástica')).not.toBeNull();
    expect(screen.queryByText('Zapatos de Salsa Cuero')).not.toBeNull();
    expect(screen.queryByText('Toalla Microfibra Hype')).toBeNull();
  });

  it('muestra un mensaje cuando no hay productos críticos', async () => {
    productosDB.actualizar(102, { stock: 50 });
    productosDB.actualizar(104, { stock: 50 });
    await renderVista(CriticosView);
    expect(screen.queryByText('No hay productos en stock crítico.')).not.toBeNull();
  });

  it('"Reponer" suma 10 unidades por defecto y saca al producto de la lista', async () => {
    await renderVista(CriticosView);
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: 'Reponer' })[0]));
    expect(productosDB.obtener(102).stock).toBe(15);
    expect(screen.queryByText('Malla de Danza Elástica')).toBeNull();
  });

  it('usa la cantidad escrita por el usuario (estado de la fila)', async () => {
    await renderVista(CriticosView);
    await completarAccion(() => fireEvent.change(screen.getByLabelText('Unidades a reponer de Zapatos de Salsa Cuero'), { target: { value: '7' } }));
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: 'Reponer' })[1]));
    expect(productosDB.obtener(104).stock).toBe(9);
  });

  it('ignora una cantidad inválida', async () => {
    await renderVista(CriticosView);
    await completarAccion(() => fireEvent.change(screen.getByLabelText('Unidades a reponer de Malla de Danza Elástica'), { target: { value: '0' } }));
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: 'Reponer' })[0]));
    expect(productosDB.obtener(102).stock).toBe(5);
  });

  it('"Editar" abre el formulario del producto', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(CriticosView, { ir });
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: 'Editar' })[0]));
    expect(ir).toHaveBeenCalledWith('producto-form', { id: 102 });
  });
});