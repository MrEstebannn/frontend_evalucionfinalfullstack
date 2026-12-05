import { useEffect, useRef, useState } from 'react';
import { api } from '../../api/tienda';
import { useTienda } from '../../context/TiendaContext';
import { useAdminNav } from '../AdminNavContext';
import PageHeader from '../components/PageHeader';
import { formatoCLP } from '../../utils/formato';

const uuid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function DevolucionesView() {
  const { vendedor, ruta } = useAdminNav();
  const { ordenes, registrarDevolucion } = useTienda();
  const [lista, setLista] = useState([]);
  const [venta, setVenta] = useState(() => String(ruta?.venta ?? ''));
  const [linea, setLinea] = useState('0');
  const [cantidad, setCantidad] = useState('1');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [enviando, setEnviando] = useState(false);
  const solicitudPendiente = useRef(null);

  const cargar = () => api('devoluciones').then(setLista).catch(e => setError(e.message));
  useEffect(() => { cargar(); }, []);

  const enviar = async e => {
    e.preventDefault();
    setError('');
    setOk('');
    const id = Number(venta);
    const n = Number(cantidad);
    const l = Number(linea);
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isInteger(l) || l < 0 || !Number.isInteger(n) || n < 1) {
      setError('Revisa la venta, la posición de línea y la cantidad.');
      return;
    }

    const huella = `${id}:${l}:${n}`;
    if (solicitudPendiente.current?.huella !== huella) {
      solicitudPendiente.current = { huella, id: uuid() };
    }
    setEnviando(true);
    try {
      const resultado = await registrarDevolucion(id, {
        solicitudId: solicitudPendiente.current.id,
        linea: l,
        cantidad: n,
      });
      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }
      solicitudPendiente.current = null;
      setOk(`Devolución confirmada por ${formatoCLP(resultado.registro.monto)}.`);
      await cargar();
    } catch (e2) {
      setError(e2.message || 'No se pudo confirmar la devolución. Reintenta sin cambiar los datos.');
    } finally {
      setEnviando(false);
    }
  };

  return <>
    <PageHeader titulo="Devoluciones" subtitulo={vendedor
      ? 'Consulta el historial completo de devoluciones confirmadas.'
      : 'Registra unidades físicas con el saldo y el importe histórico de la boleta.'} />
    {(error || ok) && <div className={`alert ${error ? 'alert-danger' : 'alert-success'}`} role={error ? 'alert' : 'status'}>{error || ok}</div>}
    {!vendedor && <form className="card admin-card p-3 mb-4" onSubmit={enviar}>
      <div className="row g-3">
        <label className="col-md-5">Venta<select className="form-select" required value={venta} onChange={e => setVenta(e.target.value)}>
          <option value="">Elige una venta pagada</option>
          {ordenes.filter(o => o.estado === 'Pagada').map(o => <option key={o.id} value={o.id}>
            #{o.numero} · {o.cliente.nombre} · RUN {o.cliente.run}
          </option>)}
        </select></label>
        <label className="col-md-3">Línea (base cero)<input className="form-control" type="number" min="0" step="1" value={linea} onChange={e => setLinea(e.target.value)} required /></label>
        <label className="col-md-2">Cantidad<input className="form-control" type="number" min="1" step="1" value={cantidad} onChange={e => setCantidad(e.target.value)} required /></label>
        <div className="col-md-2 d-flex align-items-end"><button className="btn btn-primary w-100" disabled={enviando}>
          {enviando ? 'Procesando…' : 'Devolver'}
        </button></div>
      </div>
      {error && solicitudPendiente.current && <small className="text-secondary mt-2">Si necesitas reintentar, conserva la misma venta, línea y cantidad; la solicitud se repetirá con el mismo identificador.</small>}
    </form>}
    <div className="table-responsive card admin-card"><table className="table table-hover mb-0">
      <thead><tr><th>Venta</th><th>RUN comprador</th><th>Línea</th><th>Cantidad</th><th>Monto</th><th>Estado</th><th>Solicitud</th></tr></thead>
      <tbody>{lista.map(d => <tr key={d.id}>
        <td>#{d.ventaId}</td><td>{d.clienteRun}</td><td>{d.linea}</td><td>{d.cantidad}</td>
        <td>{formatoCLP(d.monto)}</td><td>{d.estado}</td><td className="text-break">{d.solicitud}</td>
      </tr>)}
        {!lista.length && <tr><td colSpan="7" className="text-center py-4">No hay devoluciones registradas.</td></tr>}
      </tbody>
    </table></div>
  </>;
}
