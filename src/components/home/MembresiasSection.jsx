import useRecurso from '../../hooks/useRecurso';
import { useTienda } from '../../context/TiendaContext';
import MembresiaCard from './MembresiaCard';

export default function MembresiasSection({ onAbrirCarrito }) {
  const { carrito, sesion } = useTienda();
  const { datos = [], cargando, error } = useRecurso('planes');

  const cliente = sesion.usuario?.tipo === 'Cliente' ? sesion.usuario.run : null;

  const elegir = (m) => {
    if (carrito.agregarClase(m.tituloItem, m.precio, m.cupoMax, 'plan', m.id)) onAbrirCarrito();
  };

  return (
    <div className="container my-5 pt-4" id="membresias">
      <h1 className="text-center mb-2 fw-bold">Tipos de membresía</h1>
      <h5 className="text-center text-muted mb-4 fs-6">Elige el plan que más se ajuste a tu ritmo de práctica.</h5>
      {cliente && <MisMembresias key={cliente} />}
      {cargando && <p role="status">Cargando catálogo…</p>}
      {error && <p role="alert" className="alert alert-warning">{error.message}</p>}
      {!cargando && !error && !datos.length && <p>El catálogo está vacío.</p>}
      <div className="row row-cols-1 row-cols-md-4 g-4">
        {datos.map((m) => (
          <MembresiaCard key={m.id} membresia={m} onElegir={elegir} esperandoCarrito={carrito.cargando} />
        ))}
      </div>
    </div>
  );
}

function MisMembresias() {
  const { datos = [], error, cargando } = useRecurso('planes/propias');
  const fecha = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeZone: 'America/Santiago' });
  return (
    <section className="border rounded p-3 mb-4">
      <h2 className="h5">Mis membresías</h2>
      {cargando && <p role="status">Consultando vigencias…</p>}
      {error && <p role="alert">{error.message}</p>}
      {!cargando && !error && !datos.length && <p className="mb-0">Aún no tienes membresías adquiridas.</p>}
      {datos.length > 0 && <ul className="mb-0">
        {datos.map(plan => (
          <li key={plan.identificador}>
            {plan.nombre} · {plan.activa ? 'Activa' : 'Vencida'} · Hasta {fecha.format(new Date(plan.hasta))}
          </li>
        ))}
      </ul>}
    </section>
  );
}