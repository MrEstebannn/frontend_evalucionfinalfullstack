let acceso = null;
let renovacion;
const suscriptores = new Set();

export function observarSesion(fn) {
  suscriptores.add(fn);
  return () => suscriptores.delete(fn);
}

function aplicarSesion(datos) {
  acceso = datos;
  suscriptores.forEach(fn => fn(datos?.usuario ?? null));
  return datos?.usuario ?? null;
}

async function solicitar(ruta, metodo = 'GET', datos, token) {
  const headers = { 'X-Hype-Sesion': '1' };
  if (datos !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const respuesta = await fetch('/api/v1/' + ruta, {
    method: metodo, headers, credentials: 'same-origin', body: JSON.stringify(datos),
  });
  if (!respuesta.ok) {
    const detalle = await respuesta.json().catch(() => ({}));
    const error = new Error(detalle.message || 'La operación no está disponible (' + respuesta.status + ').');
    error.status = respuesta.status;
    throw error;
  }
  if (respuesta.status === 204) return null;
  return respuesta.json();
}

export function restaurar() {
  if (!renovacion) {
    const ejecutar = () => solicitar('sesion/renovar', 'POST');
    const solicitud = navigator.locks ? navigator.locks.request('hype-renovar', ejecutar) : ejecutar();
    renovacion = solicitud.then(aplicarSesion).catch(error => {
      if (error.status === 401) return aplicarSesion(null);
      throw error;
    }).finally(() => { renovacion = null; });
  }
  return renovacion;
}

export async function ingresar(datos) {
  return aplicarSesion(await solicitar('sesion/login', 'POST', datos));
}

export async function salir() {
  await solicitar('sesion/salir', 'POST');
  aplicarSesion(null);
}

export async function api(ruta, metodo = 'GET', datos) {
  const inicial = acceso;
  try {
    return await solicitar(ruta, metodo, datos, inicial?.accessToken);
  } catch (error) {
    if (error.status !== 401 || !inicial) throw error;
    if (inicial === acceso) await restaurar();
    if (!acceso || acceso.usuario.run !== inicial.usuario.run) throw new Error('Tu sesión venció. Ingresa nuevamente.');
    return solicitar(ruta, metodo, datos, acceso.accessToken);
  }
}

export async function descargarReporte(desde, hasta) {
  const url = `/api/v1/reportes/csv?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`;
  const descargar = async token => {
    const respuesta = await fetch(url, { headers: token ? { Authorization: 'Bearer ' + token } : {}, credentials: 'same-origin' });
    if (!respuesta.ok) throw new Error('No se pudo descargar el reporte (' + respuesta.status + ').');
    return respuesta.blob();
  };
  const inicial = acceso;
  try { return await descargar(inicial?.accessToken); }
  catch (e) {
    if (!inicial || e.message.indexOf('(401)') < 0) throw e;
    await restaurar();
    if (!acceso || acceso.usuario.run !== inicial.usuario.run) throw new Error('Tu sesión venció. Ingresa nuevamente.');
    return descargar(acceso.accessToken);
  }
}
