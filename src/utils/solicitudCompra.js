const clave = 'hype-intento-compra';

function recuperar() {
  try { return JSON.parse(sessionStorage.getItem(clave)); }
  catch { return null; }
}

export async function identificarCompra(compra, titular, anterior) {
  const datos = new TextEncoder().encode(JSON.stringify([titular, compra]));
  const resumen = new Uint8Array(await crypto.subtle.digest('SHA-256', datos));
  const huella = Array.from(resumen, byte => byte.toString(16).padStart(2, '0')).join('');
  const guardada = anterior ?? recuperar();
  if (guardada?.huella === huella && guardada.id) return guardada;
  const intento = { huella, id: crypto.randomUUID() };
  try { sessionStorage.setItem(clave, JSON.stringify(intento)); } catch { return intento; }
  return intento;
}

export function cerrarIntento(id) {
  if (recuperar()?.id === id) sessionStorage.removeItem(clave);
}
