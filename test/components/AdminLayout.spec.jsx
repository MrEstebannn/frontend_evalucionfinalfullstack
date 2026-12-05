import { completarAccion } from '../helpers';
import { screen, fireEvent, within } from '@testing-library/react';
import AdminLayout from '../../src/admin/AdminLayout';
import { productosDB, categoriasDB, usuariosDB } from '../fixtures/db';
import { limpiarAlmacenamiento, renderConTienda } from '../helpers';

const renderPersonal = async ui => await renderConTienda(ui, usuariosDB.listar()[0]);

describe('admin/AdminLayout (panel de administración)', () => {
  beforeEach(() => {
    limpiarAlmacenamiento();
    window.history.replaceState(null, '', window.location.pathname);
  });
  afterAll(limpiarAlmacenamiento);

  const menu = () => within(screen.getByRole('complementary'));
  const irA = async (nombre) => await completarAccion(() => fireEvent.click(menu().getByRole('button', { name: nombre })));
  const escribir = async (etiqueta, valor) => await completarAccion(() => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } }));

  it('muestra el dashboard por defecto con sus indicadores', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    expect(screen.getByRole('heading', { name: 'Dashboard' })).not.toBeNull();
    expect(screen.queryByText('Ventas totales')).not.toBeNull();
    expect(screen.queryByText('Últimas órdenes')).not.toBeNull();
  });

  it('navega a Usuarios y lista los 3 usuarios iniciales', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Usuarios');
    expect(screen.getAllByRole('row').length).toBe(4);
  });

  it('filtra usuarios por texto de búsqueda (estado)', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Usuarios');
    await completarAccion(() => fireEvent.change(screen.getByLabelText('Buscar usuarios'), { target: { value: 'maria' } }));
    expect(screen.getAllByRole('row').length).toBe(2);
  });

  it('abre la boleta de la orden más reciente desde Órdenes / Boletas', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Órdenes / Boletas');
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: /Ver boleta/ })[0]));
    expect(screen.getByRole('heading', { name: 'Boleta #20260010' })).not.toBeNull();
  });

  it('lista los productos con stock crítico', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Stock crítico');
    expect(screen.queryByText('Malla de Danza Elástica')).not.toBeNull();
    expect(screen.queryByText('Zapatos de Salsa Cuero')).not.toBeNull();
    expect(screen.queryByText('Toalla Microfibra Hype')).toBeNull();
  });

  it('elimina un producto cuando el usuario confirma (mock de window.confirm)', async () => {
    spyOn(window, 'confirm').and.returnValue(true);
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Listado');
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: /Eliminar/ })[0]));
    expect(window.confirm).toHaveBeenCalled();
    expect(productosDB.listar().length).toBe(5);
  });

  it('NO elimina el producto si el usuario cancela', async () => {
    spyOn(window, 'confirm').and.returnValue(false);
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Listado');
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: /Eliminar/ })[0]));
    expect(productosDB.listar().length).toBe(6);
  });

  it('crea un producto desde el formulario', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Nuevo producto');
    await escribir('Código', 'PROD-50');
    await escribir('Nombre', 'Cinta para el pelo');
    await escribir('Categoría', 'Accesorios');
    await escribir('Precio ($)', '3000');
    await escribir('Stock', '8');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' })));
    expect(productosDB.listar().length).toBe(7);
    expect(screen.queryByText('Producto guardado correctamente.')).not.toBeNull();
  });

  it('el formulario de producto muestra errores si faltan datos', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Nuevo producto');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' })));
    expect(screen.queryByText('Código requerido (mínimo 3 caracteres).')).not.toBeNull();
    expect(productosDB.listar().length).toBe(6);
  });

  it('crea una categoría nueva', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Categorías');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: /Nueva categoría/ })));
    await escribir('Nombre', 'Equipamiento');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Crear categoría' })));
    expect(categoriasDB.listar().length).toBe(4);
  });

  it('no permite eliminar una categoría que tiene productos', async () => {
    spyOn(window, 'confirm').and.returnValue(true);
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Categorías');
    await completarAccion(() => fireEvent.click(screen.getAllByRole('button', { name: /Eliminar/ })[0]));
    expect(categoriasDB.listar().length).toBe(3);
    expect(screen.queryByText('No puedes eliminar una categoría que tiene productos asociados.')).not.toBeNull();
  });

  it('el botón "Cerrar sesión" avisa al componente padre', async () => {
    const cerrar = jasmine.createSpy('cerrarSesion');
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} onCerrarSesion={cerrar} />);
    await completarAccion(() => fireEvent.click(menu().getByRole('button', { name: 'Cerrar sesión' })));
    expect(cerrar).toHaveBeenCalled();
  });

  it('el botón "Ver tienda" avisa al componente padre sin cerrar la sesión', async () => {
    const verTienda = jasmine.createSpy('verTienda');
    const cerrar = jasmine.createSpy('cerrarSesion');
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} onSalirATienda={verTienda} onCerrarSesion={cerrar} />);
    await completarAccion(() => fireEvent.click(menu().getByRole('button', { name: 'Ver tienda' })));
    expect(verTienda).toHaveBeenCalled();
    expect(cerrar).not.toHaveBeenCalled();
  });

  it('el botón Atrás del navegador vuelve a la vista anterior del panel', async () => {
    await renderPersonal(<AdminLayout usuario={usuariosDB.listar()[0]} />);
    await irA('Usuarios');
    expect(screen.getAllByRole('row').length).toBe(4);
    await completarAccion(() => fireEvent(window, new PopStateEvent('popstate', { state: { seccion: 'admin', ruta: { vista: 'dashboard' } } })));
    expect(screen.getByRole('heading', { name: 'Dashboard' })).not.toBeNull();
  });
});
