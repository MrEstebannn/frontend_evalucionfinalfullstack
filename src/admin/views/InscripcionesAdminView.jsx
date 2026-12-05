import useRecurso from '../../hooks/useRecurso';

export default function InscripcionesAdminView() {
  const { datos = [], cargando, error } = useRecurso('reservas/gestion');
  return (
    <section>
      <h1 className="h3">Inscripciones</h1>
      {cargando && <p role="status">Consultando inscripciones…</p>}
      {error && <p className="alert alert-warning" role="alert">{error.message}</p>}
      <div className="table-responsive">
        <table className="table">
          <thead><tr><th scope="col">Clase</th><th scope="col">RUN</th><th scope="col">Estado</th></tr></thead>
          <tbody>
            {datos.map(fila => (
              <tr key={fila.solicitud}><td>{fila.nombreClase}</td><td>{fila.titular}</td><td>{fila.cancelada ? 'Cancelada' : 'Confirmada'}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}