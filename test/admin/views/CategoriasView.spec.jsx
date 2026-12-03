import { completarAccion } from '../../helpers';
import { screen, fireEvent, within } from '@testing-library/react';
import CategoriasView from '../../../src/admin/views/CategoriasView';
import { categoriasDB } from '../../fixtures/db';
import { limpiarAlmacenamiento, renderVista } from '../../helpers';

describe('admin/views/CategoriasView', () => {
  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  const abrirNueva = async () => await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: /Nueva categoría/ })));
  const modal = () => within(screen.getByRole('dialog'));

  it('muestra una tarjeta por categoría con su cantidad de productos', async () => {
    await renderVista(CategoriasView);
    categoriasDB.listar().forEach((c) => expect(screen.queryByRole('heading', { name: c.nombre })).not.toBeNull());
    expect(screen.getAllByText(/\d+ productos$/).length).toBe(categoriasDB.listar().length);
  });

  it('el modal está cerrado al inicio y "Nueva categoría" lo abre', async () => {
    await renderVista(CategoriasView);
    expect(screen.queryByRole('dialog')).toBeNull();
    await abrirNueva();
    expect(modal().queryByText('Nueva categoría')).not.toBeNull();
  });

  it('crea una categoría válida, la guarda y cierra el modal', async () => {
    await renderVista(CategoriasView);
    await abrirNueva();
    await completarAccion(() => fireEvent.change(modal().getByLabelText('Nombre'), { target: { value: 'Música' } }));
    await completarAccion(() => fireEvent.click(modal().getByRole('button', { name: 'Crear categoría' })));
    expect(categoriasDB.listar().some((c) => c.nombre === 'Música')).toBeTrue();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('rechaza un nombre vacío y deja el modal abierto', async () => {
    await renderVista(CategoriasView);
    await abrirNueva();
    await completarAccion(() => fireEvent.click(modal().getByRole('button', { name: 'Crear categoría' })));
    expect(modal().getByLabelText('Nombre').classList.contains('is-invalid')).toBeTrue();
    expect(categoriasDB.listar().length).toBe(3);
  });

  it('rechaza un nombre repetido', async () => {
    await renderVista(CategoriasView);
    await abrirNueva();
    await completarAccion(() => fireEvent.change(modal().getByLabelText('Nombre'), { target: { value: 'calzado' } }));
    await completarAccion(() => fireEvent.click(modal().getByRole('button', { name: 'Crear categoría' })));
    expect(categoriasDB.listar().length).toBe(3);
  });

  it('"Editar" abre el formulario con los datos de la categoría', async () => {
    await renderVista(CategoriasView);
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: /Editar/ })[0]));
    expect(modal().queryByText('Editar categoría')).not.toBeNull();
    expect(modal().getByLabelText('Nombre').value).toBe(categoriasDB.listar()[0].nombre);
  });

  it('no deja eliminar una categoría con productos (no pide confirmación)', async () => {
    spyOn(window, 'confirm');
    await renderVista(CategoriasView);
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: /Eliminar/ })[0]));
    expect(window.confirm).not.toHaveBeenCalled();
    expect(categoriasDB.listar().length).toBe(3);
  });

  it('elimina una categoría sin productos al confirmar', async () => {
    spyOn(window, 'confirm').and.returnValue(true);
    const vacia = categoriasDB.crear({ nombre: 'Vacía', descripcion: '' });
    await renderVista(CategoriasView);
    const tarjeta = screen.getByRole('heading', { name: 'Vacía' }).closest('.card');
    await completarAccion(() => fireEvent.click(within(tarjeta).getByRole('button', { name: /Eliminar/ })));
    expect(categoriasDB.obtener(vacia.id)).toBeNull();
  });
});