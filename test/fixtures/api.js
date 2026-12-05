import { productosDB, categoriasDB, usuariosDB, ordenesDB } from './db';
import { opcionDeEntrega, clienteDeOrden } from '../../src/utils/checkout';

import { publicaciones } from './publicaciones';
import { CLASES, MEMBRESIAS } from './academia';

let fallarSiguienteDevolucion = false;
export function simularFallaSiguienteDevolucion() { fallarSiguienteDevolucion = true; }

export function simularApi(inicial = null) {
  let usuario = inicial;
  let cesta = { revision: -1, items: [] };
  const tabla = { articulos: productosDB, familias: categoriasDB, cuentas: usuariosDB, ventas: ordenesDB };
  const respuesta = (datos, status = 200) => ({ status, ok: status >= 200 && status < 300, json: async () => datos, blob: async () => new Blob(['csv']) });
  const sesion = () => usuario ? respuesta({ usuario, accessToken: 'sesion-de-prueba' }) : respuesta({}, 401);
  const atender = (url, opciones) => {
    const ruta = url.slice('/api/v1/'.length).split('?')[0];
    const [recurso, clave, subruta] = ruta.split('/');
    const datos = opciones.body ? JSON.parse(opciones.body) : {};
    if (recurso === 'reservas') return respuesta([]);
    if (recurso === 'agenda') return respuesta(CLASES);
    if (recurso === 'planes') return respuesta(clave === 'propias' ? [] : MEMBRESIAS);
    if (recurso === 'cesta') {
      if (opciones.method === 'PUT') cesta = { revision: cesta.revision + 1, items: datos.items };
      if (opciones.method === 'POST') cesta = { revision: cesta.revision + 1, items: [...cesta.items, datos.linea] };
      if (opciones.method === 'DELETE') cesta = {
        revision: cesta.revision + 1,
        items: ruta.split('/')[3] ? cesta.items.filter(item => item.id !== ruta.split('/')[3]) : [],
      };
      return respuesta(cesta);
    }
    if (recurso === 'noticias') {
      if (!clave) return respuesta(publicaciones);
      const articulo = publicaciones.find(item => item.id === Number(clave));
      return articulo ? respuesta(articulo) : respuesta({}, 404);
    }
    if (recurso === 'cupones') {
      const cupones = [
        { id: 1, codigo: 'HYPE10', descuento: 5000, activo: true, vence: '2030-12-31' },
        { id: 2, codigo: 'VENCIDO', descuento: 5000, activo: true, vence: '2020-01-01' },
        { id: 3, codigo: 'INACTIVO', descuento: 5000, activo: false, vence: '2030-12-31' },
      ];
      if (clave === 'validaciones') {
        const c = cupones.find(x => x.codigo === datos.codigo.toUpperCase());
        const valido = Boolean(c?.activo && c.vence >= new Date().toISOString().slice(0, 10) && datos.subtotal >= c.descuento);
        return respuesta({ valido, descuento: valido ? c.descuento : 0, motivo: !c ? 'Cupón inexistente' : !c.activo ? 'Cupón inactivo' : c.vence < new Date().toISOString().slice(0, 10) ? 'Cupón vencido' : 'El subtotal debe cubrir el descuento' });
      }
      if (opciones.method === 'GET') return respuesta(cupones);
      return respuesta(null, 204);
    }
    if (recurso === 'despachos') {
      if (clave === 'modalidades') return respuesta([{ codigo: 'retiro', tarifa: 0, activa: true }, { codigo: 'domicilio', tarifa: 3990, activa: true }, { codigo: 'express', tarifa: 6990, activa: true }]);
      if (clave === 'validaciones') { const retiro = datos.modalidad === 'retiro'; return respuesta({ valido: retiro || Boolean(datos.direccion.trim()), modalidad: datos.modalidad, tarifa: retiro ? 0 : datos.modalidad === 'express' ? 6990 : 3990, motivo: 'La dirección es obligatoria' }); }
      if (opciones.method === 'GET') return respuesta([{ id: 1, ventaId: 1, modalidad: 'retiro', direccion: '', tarifaHistorica: 0, estado: 'Pendiente' }]);
      return respuesta({ ...datos, id: Date.now() });
    }
    if (recurso === 'reportes') return respuesta({ desde: '2026-01-01', hasta: '2026-12-31', ventasBrutas: 0, montosDevueltos: 0, ventasNetas: 0, cantidadDescuentos: 0, ordenesCanceladas: 0 });
    if (recurso === 'devoluciones') return respuesta([]);
    if (recurso === 'sesion') {
      if (clave === 'renovar') return sesion();
      if (clave === 'salir') { usuario = null; return respuesta(null, 204); }
      if (clave === 'login') {
        usuario = usuariosDB.listar().find(u => u.correo === datos.correo && u.password === datos.password);
        return usuario ? sesion() : respuesta({ message: 'Contraseña incorrecta.' }, 401);
      }
      if (clave === 'registro') return respuesta(usuariosDB.crear({ ...datos, tipo: 'Cliente' }), 201);
    }
    if (recurso === 'existencias' && opciones.method === 'POST') {
      const id = Number(clave);
      const producto = productosDB.obtener(id);
      productosDB.actualizar(id, { stock: producto.stock + datos.cantidad });
      return respuesta({ saldoPosterior: producto.stock + datos.cantidad });
    }
    const db = tabla[recurso];
    const id = recurso === 'cuentas' ? clave : Number(clave);
    if (recurso === 'ventas' && subruta === 'devoluciones' && opciones.method === 'POST') {
      if (fallarSiguienteDevolucion) { fallarSiguienteDevolucion = false; return respuesta({ message: 'Respuesta temporalmente no disponible' }, 503); }
      return respuesta({ id: Date.now(), ventaId: Number(clave), linea: datos.linea, cantidad: datos.cantidad, monto: 10000, solicitud: datos.solicitudId, estado: 'Confirmada' }, 201);
    }
    if (opciones.method === 'GET') return respuesta(clave ? db.obtener(id) : db.listar());
    if (opciones.method === 'DELETE') { db.eliminar(id); return respuesta(null, 204); }
    if (opciones.method === 'POST' && recurso === 'ventas') {
      const items = datos.items.map(i => {
        const p = productosDB.obtener(i.idProducto);
        return { ...i, precio: p?.precioOferta ?? p?.precio ?? 25000 };
      });
      return respuesta(db.crear({ items, cliente: clienteDeOrden(usuario, datos.entrega),
        envio: opcionDeEntrega(datos.entrega.opcionEntrega).precio, descuento: datos.cupon ? 5000 : 0 }), 201);
    }
    if (opciones.method === 'POST') {
      const alta = db.crear(datos);
      return alta.ok === false ? respuesta({ message: alta.error }, 409) : respuesta(alta.usuario ?? alta, 201);
    }
    if (recurso === 'familias') {
      const anterior = db.obtener(id).nombre;
      productosDB.listar().filter(p => p.categoria === anterior).forEach(p => productosDB.actualizar(p.id, { categoria: datos.nombre }));
    }
    return respuesta(db.actualizar(id, datos));
  };
  if (jasmine.isSpy(window.fetch)) window.fetch.and.callFake(atender);
  else spyOn(window, 'fetch').and.callFake(atender);
}
