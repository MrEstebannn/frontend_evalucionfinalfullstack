import ResumenCompra from '../components/pago/ResumenCompra';

export default function PagoCorrectoPage({ orden, resumen, items = [], onIrTienda }) {
  const lineas = items.map(item => item.nombre + ' × ' + item.cantidad);
  const asunto = 'Boleta Hype Academic #' + orden.numero;
  const cuerpo = [...lineas, 'Total: $' + resumen.total].join('\n');
  const enlace = 'mailto:' + encodeURIComponent(orden.cliente?.correo ?? '') +
    '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo);
  return (
    <div className="container my-5 pt-5">
      <div className="alert alert-success">
        <h1 className="h2 fw-bold">¡Pago correcto!</h1>
        <p>Tu pedido número <strong>{orden.numero}</strong> fue procesado.</p>
      </div>
      <ResumenCompra resumen={resumen} items={items} />
      <div className="d-flex flex-wrap gap-2 no-print">
        <button className="btn btn-outline-dark" onClick={() => window.print()}>Imprimir boleta</button>
        <a className="btn btn-outline-primary" href={enlace}>Compartir boleta por correo</a>
        <button className="btn btn-hype text-white" onClick={onIrTienda}>Volver a la tienda</button>
      </div>
    </div>
  );
}
