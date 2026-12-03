import AdminLayout from '../admin/AdminLayout';
import { useTienda } from '../context/TiendaContext';

export default function AdminPage(props) {
  const { sesion } = useTienda();
  if (!['Administrador', 'Vendedor'].includes(sesion.usuario?.tipo)) return null;
  return <AdminLayout key={sesion.usuario.run} usuario={sesion.usuario} {...props} />;
}
