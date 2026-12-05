import { useEffect, useState } from 'react';
import { AdminNavContext } from './AdminNavContext';
import { useTienda } from '../context/TiendaContext';
import { empujarHistorial, estadoActual, reemplazarHistorial } from '../utils/historial';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ProductoConsulta from './views/ProductoConsulta';
import DashboardView from './views/DashboardView';
import OrdenesView from './views/OrdenesView';
import BoletaView from './views/BoletaView';
import ProductosView from './views/ProductosView';
import ProductoFormView from './views/ProductoFormView';
import CriticosView from './views/CriticosView';
import ProductosReporteView from './views/ProductosReporteView';
import CategoriasView from './views/CategoriasView';
import UsuariosView from './views/UsuariosView';
import UsuarioFormView from './views/UsuarioFormView';
import UsuarioDetalleView from './views/UsuarioDetalleView';
import ReportesView from './views/ReportesView';
import PerfilView from './views/PerfilView';
import CuponesView from './views/CuponesView';
import DespachosView from './views/DespachosView';
import DevolucionesView from './views/DevolucionesView';

import PublicacionesView from './views/PublicacionesView';
import { ClasesAdminView, MembresiasAdminView } from './views/CatalogoAcademiaView';

import InscripcionesAdminView from './views/InscripcionesAdminView';

const VISTAS = {
  inscripciones: { Componente: InscripcionesAdminView, migas: ['Inscripciones'] },
  clases: { Componente: ClasesAdminView, migas: ['Clases de danza'] },
  membresias: { Componente: MembresiasAdminView, migas: ['Planes de membresía'] },
  publicaciones: { Componente: PublicacionesView, migas: ['Publicaciones'] },
  'producto-detalle': { Componente: ProductoConsulta, migas: ['Productos', 'Detalle'] },
  dashboard: { Componente: DashboardView, migas: ['Dashboard'] },
  ordenes: { Componente: OrdenesView, migas: ['Órdenes / Boletas'] },
  boleta: { Componente: BoletaView, migas: ['Órdenes / Boletas', 'Boleta'] },
  productos: { Componente: ProductosView, migas: ['Productos', 'Listado'] },
  'producto-form': { Componente: ProductoFormView, migas: ['Productos', 'Formulario'] },
  criticos: { Componente: CriticosView, migas: ['Productos', 'Stock crítico'] },
  'productos-reporte': { Componente: ProductosReporteView, migas: ['Productos', 'Reportes'] },
  categorias: { Componente: CategoriasView, migas: ['Categorías'] },
  usuarios: { Componente: UsuariosView, migas: ['Usuarios', 'Listado'] },
  'usuario-form': { Componente: UsuarioFormView, migas: ['Usuarios', 'Formulario'] },
  'usuario-detalle': { Componente: UsuarioDetalleView, migas: ['Usuarios', 'Detalle'] },
  reportes: { Componente: ReportesView, migas: ['Reportes'] },
  perfil: { Componente: PerfilView, migas: ['Perfil'] },
  cupones: { Componente: CuponesView, migas: ['Cupones'] },
  despachos: { Componente: DespachosView, migas: ['Despachos'] },
  devoluciones: { Componente: DevolucionesView, migas: ['Devoluciones'] },
};

export default function AdminLayout({ usuario, onSalirATienda = () => {}, onCerrarSesion = () => {} }) {
  const { usuarios } = useTienda();
  const vendedor = usuario.tipo === 'Vendedor';
  const inicio = vendedor ? 'productos' : 'dashboard';
  const permitida = vista => !vendedor || ['productos', 'producto-detalle', 'ordenes', 'boleta', 'despachos', 'devoluciones'].includes(vista);
  const [solicitada, setRuta] = useState(() => estadoActual()?.ruta ?? { vista: inicio });
  const ruta = permitida(solicitada.vista) ? solicitada : { vista: inicio };
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    document.body.classList.add('admin-mode');
    return () => document.body.classList.remove('admin-mode');
  }, []);

  useEffect(() => {
    reemplazarHistorial({ seccion: 'admin', ruta });
    const alVolver = (e) => {
      if (e.state?.seccion === 'admin') {
        setRuta(e.state.ruta ?? { vista: inicio });
        setMenuAbierto(false);
      }
    };
    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, []);

  const ir = (vista, params = {}) => {
    if (!permitida(vista)) return;
    const nueva = { vista, ...params };
    if (JSON.stringify(nueva) !== JSON.stringify(ruta)) {
      empujarHistorial({ seccion: 'admin', ruta: nueva });
      setRuta(nueva);
    }
    setMenuAbierto(false);
    window.scrollTo({ top: 0 });
  };

  const admin = usuarios.find(u => u.run === usuario.run) ?? usuario;
  const { Componente, migas } = VISTAS[ruta.vista] ?? VISTAS.dashboard;

  return (
    <AdminNavContext.Provider value={{ ruta, ir, admin, vendedor }}>
      <Sidebar vendedor={vendedor} ruta={ruta} ir={ir} abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} onSalirATienda={onSalirATienda} onCerrarSesion={onCerrarSesion} />
      <div className="admin-main">
        <Topbar migas={migas} admin={admin} ir={ir} onMenu={() => setMenuAbierto(true)} onSalirATienda={onSalirATienda} onCerrarSesion={onCerrarSesion} />
        <main className="px-3 px-lg-4 pb-5">
          <Componente />
        </main>
      </div>
    </AdminNavContext.Provider>
  );
}
