import { useEffect, useMemo, useState } from 'react';
import { precioFinal } from '../utils/ofertas';
import { useCarritoPersistente } from './useCarritoPersistente';

const nuevoId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function useCarrito(productos, notificar, run) {
  const { items, actualizar: setItems, cargando, error, conflicto, reintentar } = useCarritoPersistente(run);
  const [cupon, setCupon] = useState('');
  const [descuento, setDescuento] = useState(0);


  const cantidadTotal = useMemo(() => items.reduce((acc, i) => acc + i.cantidad, 0), [items]);
  const subtotal = useMemo(() => items.reduce((acc, i) => acc + i.precio * i.cantidad, 0), [items]);
  const total = Math.max(subtotal - descuento, 0);
  useEffect(() => { if (descuento > subtotal) { setCupon(''); setDescuento(0); } }, [subtotal, descuento]);

  const cantidadDeProducto = (idProducto) =>
    items.filter((i) => i.idProducto === idProducto).reduce((s, i) => s + i.cantidad, 0);

  const sumarAlCarrito = (nombre, nuevoItem) => {
    const coincide = linea => nuevoItem.idAcademia
      ? linea.tipoAcademia === nuevoItem.tipoAcademia && linea.idAcademia === nuevoItem.idAcademia
      : linea.nombre === nombre && !linea.idAcademia;
    setItems((prev) => {
      if (prev.some(coincide)) {
        return prev.map((i) => (coincide(i) ? { ...i, cantidad: i.cantidad + 1 } : i));
      }
      return [...prev, { id: nuevoId(), cantidad: 1, ...nuevoItem }];
    });
  };

  const agregarProducto = (idProducto, talla = '') => {
    if (cargando || (run && error)) {
      notificar('Abre el carrito para consultar el estado de la sincronización.', 'danger');
      return false;
    }
    const p = productos.find((x) => x.id === idProducto);
    if (!p) return false;

    if (cantidadDeProducto(p.id) + 1 > p.stock) {
      notificar('No es posible agregar más productos. Ha alcanzado el límite de stock disponible.', 'danger');
      return false;
    }
    const nombreFinal = talla ? `${p.nombre} (Talla ${talla})` : p.nombre;
    sumarAlCarrito(nombreFinal, { idProducto: p.id, talla, nombre: nombreFinal, precio: precioFinal(p) });
    notificar('Producto agregado al carrito.', 'success');
    return true;
  };

  const agregarClase = (nombre, precio, cupoMax, tipoAcademia, idAcademia) => {
    if (cargando || (run && error)) {
      notificar('Abre el carrito para consultar el estado de la sincronización.', 'danger');
      return false;
    }
    const existente = items.find(i => idAcademia
      ? i.tipoAcademia === tipoAcademia && i.idAcademia === idAcademia
      : i.nombre === nombre && !i.idAcademia);
    const cantidadActual = existente ? existente.cantidad : 0;
    if (cupoMax && cantidadActual + 1 > cupoMax) {
      notificar('No es posible inscribirse. Se ha alcanzado el límite de cupos para esta clase.', 'danger');
      return false;
    }
    sumarAlCarrito(nombre, { nombre, precio, cupoMax, tipoAcademia, idAcademia });
    return true;
  };

  const cambiarCantidad = (idItem, delta) => {
    const item = items.find((i) => i.id === idItem);
    if (!item) return;

    if (delta > 0) {
      if (item.idProducto) {
        const p = productos.find((x) => x.id === item.idProducto);
        if (p && cantidadDeProducto(item.idProducto) + 1 > p.stock) {
          notificar('No es posible agregar más. Límite de stock disponible alcanzado.', 'danger');
          return;
        }
      } else if (item.cupoMax && item.cantidad + 1 > item.cupoMax) {
        notificar('No es posible agregar más. Límite de cupos alcanzado.', 'danger');
        return;
      }
    }

    setItems((prev) =>
      prev
        .map((i) => (i.id === idItem ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0)
    );
  };

  const eliminarItem = (idItem) => setItems((prev) => prev.filter((i) => i.id !== idItem));

  const aplicarCupon = (codigo, monto) => {
    const valido = Boolean(codigo?.trim()) && Number.isInteger(monto) && monto > 0 && monto <= subtotal;
    setCupon(valido ? codigo.trim().toUpperCase() : '');
    setDescuento(valido ? monto : 0);
    return valido;
  };

  const vaciarCarrito = () => {
    setItems(() => []);
    setCupon('');
    setDescuento(0);
  };

  return {
    items, cantidadTotal, subtotal, descuento, total, cupon, cargando, error, conflicto, reintentar,
    agregarProducto, agregarClase, cambiarCantidad, eliminarItem, aplicarCupon, vaciarCarrito,
  };
}
