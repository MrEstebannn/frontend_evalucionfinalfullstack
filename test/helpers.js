import { render, waitFor, screen, act } from '@testing-library/react';
import { NotificacionProvider } from '../src/context/NotificacionContext';
import { TiendaProvider } from '../src/context/TiendaContext';
import { AdminNavContext } from '../src/admin/AdminNavContext';
import { usuariosDB } from './fixtures/db';
import { simularApi } from './fixtures/api';

export function limpiarAlmacenamiento() {
  localStorage.clear();
  window.history.replaceState({ seccion: 'inicio', params: {} }, '');
}

export async function renderConTienda(ui, usuario = null) {
  simularApi(usuario);
  if (navigator.locks && !jasmine.isSpy(navigator.locks.request)) {
    spyOn(navigator.locks, 'request').and.callFake(async (_nombre, tarea) => tarea());
  }
  const vista = render(<NotificacionProvider><TiendaProvider>{ui}</TiendaProvider></NotificacionProvider>);
  await waitFor(() => {
    if (screen.queryByText('Cargando tienda…')) throw new Error('Carga en curso');
  });
  return vista;
}

export function renderVista(Vista, { ruta = {}, ir = () => {}, admin = null, vendedor = false } = {}) {
  return renderConTienda(
    <AdminNavContext.Provider value={{ ruta: { vista: 'prueba', ...ruta }, ir, admin, vendedor }}>
      <Vista />
    </AdminNavContext.Provider>, usuariosDB.listar()[0]
  );
}

export async function completarAccion(accion) {
  await act(async () => { accion(); });
}

export function espiarDescargas() {
  spyOn(URL, 'createObjectURL').and.returnValue('blob:prueba');
  spyOn(URL, 'revokeObjectURL');
  spyOn(HTMLAnchorElement.prototype, 'click');
}
