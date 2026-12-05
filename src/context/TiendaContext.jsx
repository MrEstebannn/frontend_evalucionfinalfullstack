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
  const carrito = useCarrito(datos.productos, notificar, usuario?.tipo === 'Cliente' ? usuario.run : null);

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
        api('articulos'), api('familias'),
        usuario?.tipo === 'Administrador' ? api('cuentas') : [],
        personal ? api('ventas') : [],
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
      return { ok: false, error: e.message, status: e.status };
    }
  }

  const operaciones = {
    validarCupon: (codigo, subtotal) => api('cupones/validaciones', 'POST', { codigo, subtotal }),
    modalidadesDespacho: () => api('despachos/modalidades'),
    validarDespacho: (modalidad, direccion) => api('despachos/validaciones', 'POST', { modalidad, direccion }),
    reporteVentas: (desde, hasta) => api(`reportes?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`),
    agregarProducto: p => guardar('articulos', 'POST', p),
    actualizarProducto: (id, p) => guardar('articulos/' + id, 'PUT', { ...datos.productos.find(x => x.id === id), ...p }),
    reponerStock: (id, cantidad, solicitud) => guardar('existencias/' + id + '/movimientos', 'POST', {
      cantidad, solicitud, tipo: 'REPOSICION',
    }),
    eliminarProducto: id => guardar('articulos/' + id, 'DELETE'),
    agregarCategoria: c => guardar('familias', 'POST', c),
    actualizarCategoria: (id, c) => guardar('familias/' + id, 'PUT', c),
    eliminarCategoria: id => guardar('familias/' + id, 'DELETE'),
    registrarUsuario: u => guardar('cuentas', 'POST', u, false),
    actualizarUsuario: (run, u) => guardar('cuentas/' + run, 'PUT', { ...datos.usuarios.find(x => x.run === run), ...u }),
    eliminarUsuario: run => guardar('cuentas/' + run, 'DELETE'),
    crearOrden: o => guardar('ventas', 'POST', o),
    registrarDevolucion: (id, devolucion) => guardar('ventas/' + id + '/devoluciones', 'POST', devolucion),
    actualizarOrden: (id, o) => guardar('ventas/' + id, 'PATCH', o),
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
