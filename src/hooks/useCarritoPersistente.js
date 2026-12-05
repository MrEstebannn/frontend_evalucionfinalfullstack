import { useEffect, useState } from 'react';
import { api } from '../api/tienda';

const clave = 'hype_cart';
const vacio = [];
const identidad = linea => linea.idProducto == null
  ? 'servicio:' + (linea.idAcademia ? linea.tipoAcademia + ':' + linea.idAcademia : linea.nombre)
  : 'producto:' + linea.idProducto + ':' + (linea.talla || '');

function leerInvitado() {
  try {
    const items = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function fusionar(cuenta, invitado) {
  const lineas = new Map(cuenta.map(linea => [identidad(linea), linea]));
  for (const linea of invitado) {
    const llave = identidad(linea);
    const guardada = lineas.get(llave);
    if (!guardada) lineas.set(llave, linea);
    else if (linea.cantidad > guardada.cantidad) {
      lineas.set(llave, { ...guardada, cantidad: linea.cantidad });
    }
  }
  return Array.from(lineas.values());
}

function guardarInvitado(items) {
  try {
    localStorage.setItem(clave, JSON.stringify(items));
  } catch {}
}

function sincronizar({ items, guardados, revision }) {
  const retiro = '?revision=' + revision;
  if (!items.length && guardados.length) return api('cesta/propio/lineas' + retiro, 'DELETE');
  const agregadas = items.filter(linea => !guardados.includes(linea));
  const retiradas = guardados.filter(linea => !items.includes(linea));
  if (agregadas.length === 1 && !retiradas.length) {
    return api('cesta/propio/lineas', 'POST', { revision, linea: agregadas[0] });
  }
  if (retiradas.length === 1 && !agregadas.length) {
    return api('cesta/propio/lineas/' + encodeURIComponent(retiradas[0].id) + retiro, 'DELETE');
  }
  return api('cesta/propio', 'PUT', { items, revision });
}

export function useCarritoPersistente(run) {
  const [invitado, setInvitado] = useState(leerInvitado);
  const [cuenta, setCuenta] = useState(null);
  const [reintento, setReintento] = useState(0);
  const actual = run && cuenta?.run === run ? cuenta : null;
  const [errorCarga, setErrorCarga] = useState(null);

  useEffect(() => { guardarInvitado(invitado); }, [invitado]);

  useEffect(() => {
    setCuenta(null);
    setErrorCarga(null);
    if (!run) return;
    let activo = true;
    async function cargar() {
      try {
        let guardado = await api('cesta/propio');
        if (!activo) return;
        const local = leerInvitado();
        if (local.length) {
          const items = fusionar(guardado.items, local);
          guardado = await api('cesta/propio', 'PUT', { revision: guardado.revision, items });
        }
        if (!activo) return;
        setCuenta({ run, revision: guardado.revision, items: guardado.items, guardados: guardado.items });
        if (local.length) setInvitado([]);
      } catch (error) {
        if (activo) setErrorCarga(error.message);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [run, reintento]);

  useEffect(() => {
    if (!actual || actual.error || actual.enviando || actual.items === actual.guardados) return;
    const { items } = actual;
    setCuenta(prev => ({ ...prev, enviando: true }));
    sincronizar(actual).then(guardado => {
      setCuenta(prev => prev?.run === run && prev.enviando
        ? { ...prev, revision: guardado.revision, guardados: items, enviando: false }
        : prev);
    }, error => {
      setCuenta(prev => prev?.run === run && prev.enviando
        ? { ...prev, error: error.message, conflicto: error.status === 409, enviando: false }
        : prev);
    });
  }, [actual, run]);

  function actualizar(cambio) {
    if (!run) return setInvitado(cambio);
    setCuenta(prev => prev?.run === run ? { ...prev, items: cambio(prev.items) } : prev);
  }

  function reintentar() {
    if (!actual || actual.conflicto) setReintento(valor => valor + 1);
    else setCuenta(prev => ({ ...prev, error: null }));
  }

  return {
    items: run ? actual?.items ?? vacio : invitado,
    actualizar,
    cargando: Boolean(run && !actual && !errorCarga),
    error: run ? actual?.error ?? errorCarga : null,
    conflicto: actual?.conflicto,
    reintentar,
  };
}