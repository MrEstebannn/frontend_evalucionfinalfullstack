import { productosDB, categoriasDB, usuariosDB, ordenesDB } from './db';
import { opcionDeEntrega, clienteDeOrden } from '../../src/utils/checkout';

export function simularApi(inicial = null) {
  let usuario = inicial;
  const tabla = { articulos: productosDB, familias: categoriasDB, cuentas: usuariosDB, ventas: ordenesDB };
  const respuesta = (datos, status = 200) => ({ status, ok: status >= 200 && status < 300, json: async () => datos });
  const sesion = () => usuario ? respuesta({ usuario, accessToken: 'sesion-de-prueba' }) : respuesta({}, 401);
  const atender = (url, opciones) => {
    const [recurso, clave] = url.slice('/api/v1/'.length).split('/');
    const datos = opciones.body ? JSON.parse(opciones.body) : {};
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
