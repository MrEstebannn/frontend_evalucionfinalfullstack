import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, ingresar, observarSesion, restaurar, salir } from '../api/tienda';
import { useCarrito } from '../hooks/useCarrito';
import { useNotificacion } from './NotificacionContext';

export const TiendaContext = createContext(null);
const vacio = { productos: [], categorias: [], usuarios: [], ordenes: [] };

export function TiendaProvider({ children }) {
  const { notificar } = useNotificacion();
  const [usuario, setUsuario] = useState(null);
  const [iniciado, setIniciado] = useState(false);
  const [datos, setDatos] = useState(vacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const version = useRef(0);
  const carrito = useCarrito(datos.productos, notificar);

  useEffect(() => {
    const cancelar = observarSesion(setUsuario);
    restaurar().catch(e => setError(e.message)).finally(() => setIniciado(true));
    return cancelar;
  }, []);

  const cargar = useCallback(async () => {
    const turno = ++version.current;
    try {
      const personal = ['Administrador', 'Vendedor'].includes(usuario?.tipo);
      const [productos, categorias, usuarios, ordenes] = await Promise.all([
        api('productos'), api('categorias'),
        usuario?.tipo === 'Administrador' ? api('usuarios') : [],
        personal ? api('ordenes') : [],
      ]);
      if (turno === version.current) {
        setDatos({ productos, categorias, usuarios, ordenes });
        setError('');
      }
    } catch (e) {
      if (turno === version.current) setError(e.message);
    } finally {
      if (turno === version.current) setCargando(false);
    }
  }, [usuario?.run, usuario?.tipo]);

  useEffect(() => {
    if (!iniciado) return;
    setCargando(true);
    setDatos(vacio);
    cargar();
    return () => { version.current++; };
  }, [iniciado, cargar]);

  async function guardar(ruta, metodo, cuerpo, avisar = true) {
    try {
      const registro = await api(ruta, metodo, cuerpo);
      await cargar();
      return { ok: true, registro };
    } catch (e) {
      if (avisar) notificar(e.message, 'danger');
      return { ok: false, error: e.message };
    }
  }

  const operaciones = {
    agregarProducto: p => guardar('productos', 'POST', p),
    actualizarProducto: (id, p) => guardar('productos/' + id, 'PUT', { ...datos.productos.find(x => x.id === id), ...p }),
    eliminarProducto: id => guardar('productos/' + id, 'DELETE'),
    agregarCategoria: c => guardar('categorias', 'POST', c),
    actualizarCategoria: (id, c) => guardar('categorias/' + id, 'PUT', c),
    eliminarCategoria: id => guardar('categorias/' + id, 'DELETE'),
    registrarUsuario: u => guardar('usuarios', 'POST', u, false),
    actualizarUsuario: (run, u) => guardar('usuarios/' + run, 'PUT', { ...datos.usuarios.find(x => x.run === run), ...u }),
    eliminarUsuario: run => guardar('usuarios/' + run, 'DELETE'),
    crearOrden: o => guardar('ordenes', 'POST', o),
    actualizarOrden: (id, o) => guardar('ordenes/' + id, 'PATCH', o),
  };
  const sesion = {
    usuario,
    iniciarSesion: ingresar,
    cerrarSesion: salir,
    registrar: async u => { await api('sesion/registro', 'POST', u); return ingresar({ correo: u.correo, password: u.password }); },
  };
  return (
    <TiendaContext.Provider value={{ ...datos, ...operaciones, carrito, sesion, notificar }}>
      {cargando ? <p className="container py-5" role="status">Cargando tienda…</p> :
        error ? <div className="container py-5" role="alert">{error} <button onClick={cargar}>Reintentar</button></div> : children}
    </TiendaContext.Provider>
  );
}

export function useTienda() {
  const contexto = useContext(TiendaContext);
  if (!contexto) throw new Error('useTienda requiere TiendaProvider');
  return contexto;
}
