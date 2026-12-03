import { useTienda } from '../../context/TiendaContext';
import { useAdminNav } from '../AdminNavContext';
import { formatoCLP } from '../../utils/formato';
import { precioFinal } from '../../utils/ofertas';
import PageHeader from '../components/PageHeader';

export default function ProductoConsulta() {
  const { productos } = useTienda();
  const { ruta, ir } = useAdminNav();
  const p = productos.find(item => item.id === ruta.id);
  return <>
    <PageHeader titulo={p?.nombre ?? 'Producto no disponible'} subtitulo={p?.codigo}>
      <button className="btn btn-outline-secondary" onClick={() => ir('productos')}>Volver al listado</button>
    </PageHeader>
    {p && <div className="card p-4">
      <p>{p.desc}</p>
      <p>{p.categoria} · {formatoCLP(precioFinal(p))}</p>
      <p>Stock disponible: {p.stock}</p>
      {p.tallas?.length > 0 && <p>Tallas: {p.tallas.join(', ')}</p>}
    </div>}
  </>;
}
