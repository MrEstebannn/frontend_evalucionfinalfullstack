import { completarAccion } from '../../helpers';
import { screen, fireEvent } from '@testing-library/react';
import ProductoFormView from '../../../src/admin/views/ProductoFormView';
import { productosDB } from '../../fixtures/db';
import { limpiarAlmacenamiento, renderVista } from '../../helpers';

describe('admin/views/ProductoFormView', () => {
  const escribir = async (etiqueta, valor) => await completarAccion(() => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } }));
  const llenar = async () => {
    await escribir('Código', 'PROD-99');
    await escribir('Nombre', 'Cinta para el pelo');
    await escribir('Categoría', 'Accesorios');
    await escribir('Precio ($)', '5000');
    await escribir('Stock', '10');
  };

  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  it('en modo nuevo muestra el formulario vacío con las categorías como opciones', async () => {
    await renderVista(ProductoFormView, { ruta: { vista: 'producto-form' } });
    expect(screen.getByRole('heading', { name: 'Nuevo producto' })).not.toBeNull();
    expect(screen.getByLabelText('Nombre').value).toBe('');
    expect(screen.getByLabelText('Categoría').querySelectorAll('option').length).toBe(4); // 3 + "Seleccione"
  });

  it('enviar vacío marca errores y no guarda', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(ProductoFormView, { ruta: { vista: 'producto-form' }, ir });
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' })));
    expect(screen.getByLabelText('Código').classList.contains('is-invalid')).toBeTrue();
    expect(productosDB.listar().length).toBe(6);
    expect(ir).not.toHaveBeenCalled();
  });

  it('un descuento mayor a 90 es inválido', async () => {
    await renderVista(ProductoFormView, { ruta: { vista: 'producto-form' } });
    await llenar();
    await escribir('Oferta: descuento (%)', '95');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' })));
    expect(screen.getByLabelText('Oferta: descuento (%)').classList.contains('is-invalid')).toBeTrue();
    expect(productosDB.listar().length).toBe(6);
  });

  it('guarda un producto válido con valores numéricos y vuelve al listado', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(ProductoFormView, { ruta: { vista: 'producto-form' }, ir });
    await llenar();
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' })));
    const guardado = productosDB.listar().find((p) => p.codigo === 'PROD-99');
    expect(guardado.precio).toBe(5000);
    expect(guardado.stock).toBe(10);
    expect(ir).toHaveBeenCalledWith('productos');
  });

  it('en modo edición precarga los datos del producto', async () => {
    await renderVista(ProductoFormView, { ruta: { vista: 'producto-form', id: 101 } });
    expect(screen.getByRole('heading', { name: 'Editar producto' })).not.toBeNull();
    expect(screen.getByLabelText('Código').value).toBe('PROD-01');
    expect(screen.getByLabelText('Precio ($)').value).toBe('35000');
  });

  it('guarda los cambios de un producto existente', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(ProductoFormView, { ruta: { vista: 'producto-form', id: 101 }, ir });
    await escribir('Stock', '40');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' })));
    expect(productosDB.obtener(101).stock).toBe(40);
    expect(ir).toHaveBeenCalledWith('productos');
  });

  it('si el producto no existe muestra un aviso con enlace para volver', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(ProductoFormView, { ruta: { vista: 'producto-form', id: 99999 }, ir });
    expect(screen.queryByText(/No se encontró el producto/)).not.toBeNull();
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Volver al listado' })));
    expect(ir).toHaveBeenCalledWith('productos');
  });
});