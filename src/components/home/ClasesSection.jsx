import useRecurso from '../../hooks/useRecurso';
import { useTienda } from '../../context/TiendaContext';
import ClaseCard from './ClaseCard';
import MisInscripciones from './MisInscripciones';

export default function ClasesSection({ onAbrirCarrito }) {
  const { carrito, sesion } = useTienda();
  const { datos = [], cargando, error } = useRecurso('agenda');

  const inscribir = (clase) => {
    if (carrito.agregarClase(clase.nombre, clase.precio, clase.cupos, 'clase', clase.id)) onAbrirCarrito();
  };

  return (
    <div className="container my-5" id="clases">
      <h1 className="text-center fw-bold mb-2">Nuestras clases</h1>
      <h5 className="text-center text-muted mb-4 fs-6">Compra una clase por separado para confirmar tu cupo. Si tienes una membresía vigente, reserva en Mis inscripciones.</h5>
      {cargando && <p role="status">Cargando catálogo…</p>}
      {error && <p role="alert" className="alert alert-warning">{error.message}</p>}
      {!cargando && !error && !datos.length && <p>El catálogo está vacío.</p>}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-5 g-4">
        {datos.map((clase) => (
          <ClaseCard key={clase.id} clase={clase} onInscribir={inscribir} esperandoCarrito={carrito.cargando} />
        ))}
      </div>
      {sesion.usuario?.tipo === 'Cliente' && (
        <MisInscripciones key={sesion.usuario.run} cliente={sesion.usuario.run} clases={datos} />
      )}
    </div>
  );
}
