import { screen } from '@testing-library/react';
import AdminPage from '../../src/pages/AdminPage';
import { renderConTienda, limpiarAlmacenamiento } from '../helpers';
import { usuariosDB } from '../fixtures/db';

describe('Acceso al panel por rol', () => {
  beforeEach(limpiarAlmacenamiento);
  it('protege el panel para invitados', async () => {
    await renderConTienda(<AdminPage />);
    expect(screen.queryByRole('complementary')).toBeNull();
  });
  it('protege el panel para clientes', async () => {
    await renderConTienda(<AdminPage />, usuariosDB.listar()[2]);
    expect(screen.queryByRole('complementary')).toBeNull();
  });
  it('limita el vendedor al listado y al detalle', async () => {
    window.history.replaceState({ ruta: { vista: 'usuarios' } }, '');
    await renderConTienda(<AdminPage />, usuariosDB.listar()[1]);
    expect(screen.getByRole('heading', { name: 'Productos' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Usuarios' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Nuevo producto' })).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Ver detalle' }).length).toBe(6);
  });
});
