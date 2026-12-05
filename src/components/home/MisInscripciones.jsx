import { useEffect, useState } from 'react';
import { api } from '../../api/tienda';

export default function MisInscripciones({ clases, cliente }) {
  const [clase, setClase] = useState('');
  const [reservas, setReservas] = useState([]);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('');
  const [ocupado, setOcupado] = useState(true);

  useEffect(() => {
    let activo = true;
    api('reservas/propias').then(
      registros => { if (activo) setReservas(registros); },
      fallo => { if (activo) setError(fallo.message); },
    ).finally(() => { if (activo) setOcupado(false); });
    return () => { activo = false; };
  }, []);

  async function reservar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setError('');
    setEstado('');
    try {
      const clave = 'hype-inscripcion:' + cliente + ':' + clase;
      const solicitud = sessionStorage.getItem(clave) || crypto.randomUUID();
      sessionStorage.setItem(clave, solicitud);
      const reserva = await api('reservas/propias', 'POST', { clase: Number(clase), solicitud });
      sessionStorage.removeItem(clave);
      setReservas(actuales => [reserva, ...actuales.filter(fila => fila.solicitud !== reserva.solicitud)]);
      setEstado(reserva.cancelada ? 'La inscripción ya estaba cancelada. Puedes reservar nuevamente.' : 'Inscripción confirmada.');
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  }

  async function cancelar(reserva) {
    setOcupado(true);
    setError('');
    setEstado('');
    try {
      await api('reservas/propias/' + reserva.solicitud, 'DELETE');
      setReservas(actuales => actuales.map(fila => fila.solicitud === reserva.solicitud ? { ...fila, cancelada: true } : fila));
      setEstado('Inscripción cancelada.');
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="border rounded p-3 mt-4">
      <h2 className="h5">Mis inscripciones</h2>
      <p>Reserva un cupo si ya pagaste la clase o tienes una membresía vigente.</p>
      {estado && <p className="alert alert-success" role="status">{estado}</p>}
      {error && <p className="alert alert-warning" role="alert">{error}</p>}
      <form className="row g-2 align-items-end mb-3" onSubmit={reservar}>
        <div className="col-sm">
          <label htmlFor="clase-reserva" className="form-label">Clase para reservar</label>
          <select className="form-select" id="clase-reserva" value={clase} required onChange={evento => setClase(evento.target.value)}>
            <option value="">Selecciona una clase</option>
            {clases.map(oferta => <option key={oferta.id} value={oferta.id}>{oferta.nombre}</option>)}
          </select>
        </div>
        <div className="col-sm-auto"><button className="btn btn-dark" disabled={ocupado}>Reservar cupo</button></div>
      </form>
      <ul className="list-group">
        {reservas.map(reserva => (
          <li key={reserva.solicitud} className="list-group-item d-flex flex-wrap gap-2 align-items-center">
            <span className="me-auto">{reserva.nombreClase} · {reserva.cancelada ? 'Cancelada' : 'Confirmada'}</span>
            {!reserva.cancelada && <button type="button" className="btn btn-outline-danger" disabled={ocupado}
              onClick={() => cancelar(reserva)}>Cancelar inscripción</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}