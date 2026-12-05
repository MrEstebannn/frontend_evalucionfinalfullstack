import { useEffect, useRef, useState } from 'react';
import { useTienda } from '../../context/TiendaContext';
import { descargarReporte } from '../../api/tienda';
import { formatoCLP } from '../../utils/formato';
import { contarPorEstado, formatoFecha, masVendidos, ticketPromedio, totalVentas, ventasPorMes } from '../adminStats';
import PageHeader from '../components/PageHeader';
import KpiCard from '../components/KpiCard';
import BarrasMensuales from '../components/BarrasMensuales';
import BarraProgreso from '../components/BarraProgreso';

const COLOR_ESTADO = { Pagada: 'success', Pendiente: 'warning', Cancelada: 'danger' };
const COLOR_TIPO = { Administrador: 'danger', Vendedor: 'warning', Cliente: 'info' };

export default function ReportesView() {
  const { ordenes, usuarios, reporteVentas } = useTienda();
  const actual = new Date();
  const hoy = new Date(actual.getTime() - actual.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const [desde, setDesde] = useState(hoy.slice(0, 8) + '01');
  const [hasta, setHasta] = useState(hoy);
  const [resumen, setResumen] = useState(null);
  const [periodoConsultado, setPeriodoConsultado] = useState(null);
  const [errorReporte, setErrorReporte] = useState('');
  const [cargando, setCargando] = useState(false);
  const solicitudConsulta = useRef(0);
  const cargarReporte = async (e) => {
    e?.preventDefault(); setErrorReporte('');
    const actual = ++solicitudConsulta.current;
    setCargando(true);
    try {
      const datos = await reporteVentas(desde, hasta);
      if (actual === solicitudConsulta.current) {
        setResumen(datos);
        setPeriodoConsultado({ desde, hasta });
      }
    } catch (error) {
      if (actual === solicitudConsulta.current) setErrorReporte(error.message);
    } finally {
      if (actual === solicitudConsulta.current) setCargando(false);
    }
  };
  useEffect(() => { cargarReporte(); }, []);

  const estados = contarPorEstado(ordenes);
  const ranking = masVendidos(ordenes, 5);
  const maxUnidades = Math.max(...ranking.map((r) => r.unidades), 1);
  const tipos = ['Cliente', 'Vendedor', 'Administrador'].map((t) => ({ tipo: t, cantidad: usuarios.filter((u) => u.tipo === t).length }));

  const exportar = async () => {
    try {
      if (!periodoConsultado) return;
      const blob = await descargarReporte(periodoConsultado.desde, periodoConsultado.hasta); const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'reporte-ventas.csv'; a.click(); URL.revokeObjectURL(url);
    } catch (error) { setErrorReporte(error.message); }
  };

  return (
    <>
      <PageHeader titulo="Reportes" subtitulo="Ventas confirmadas, devoluciones e indicadores del período.">
        <button type="button" className="btn btn-outline-secondary" onClick={exportar} disabled={!resumen || !periodoConsultado || cargando}><i className="bi bi-download me-2" aria-hidden="true" />Descargar CSV</button>
      </PageHeader>

      <form className="card admin-card p-3 mb-4" onSubmit={cargarReporte}><div className="row g-3 align-items-end"><label className="col-sm-4">Desde<input className="form-control" type="date" required value={desde} onChange={e=>setDesde(e.target.value)}/></label><label className="col-sm-4">Hasta<input className="form-control" type="date" required value={hasta} onChange={e=>setHasta(e.target.value)}/></label><div className="col-sm-4"><button className="btn btn-primary w-100" disabled={cargando}>{cargando?'Consultando…':'Consultar período'}</button></div></div></form>
      {errorReporte&&<div className="alert alert-danger" role="alert">{errorReporte}</div>}
      {resumen&&periodoConsultado&&<p className="text-secondary small" aria-live="polite">Mostrando {periodoConsultado.desde} a {periodoConsultado.hasta}. El CSV descargará este mismo período.</p>}
      {resumen&&<div className="row g-3 mb-4"><div className="col-sm-6 col-xl"><KpiCard icono="cash-stack" titulo="Ventas brutas" valor={formatoCLP(resumen.ventasBrutas)}/></div><div className="col-sm-6 col-xl"><KpiCard icono="arrow-return-left" titulo="Montos devueltos" valor={formatoCLP(resumen.montosDevueltos)}/></div><div className="col-sm-6 col-xl"><KpiCard icono="cash-coin" titulo="Ventas netas" valor={formatoCLP(resumen.ventasNetas)}/></div><div className="col-sm-6 col-xl"><KpiCard icono="ticket-perforated" titulo="Órdenes con descuento" valor={resumen.cantidadDescuentos}/></div><div className="col-sm-6 col-xl"><KpiCard icono="x-circle" titulo="Órdenes canceladas" valor={resumen.ordenesCanceladas}/></div></div>}

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3"><KpiCard icono="cash-coin" color="success" titulo="Ventas totales" valor={formatoCLP(totalVentas(ordenes))} /></div>
        <div className="col-sm-6 col-xl-3"><KpiCard icono="receipt-cutoff" color="primary" titulo="Ticket promedio" valor={formatoCLP(ticketPromedio(ordenes))} /></div>
        <div className="col-sm-6 col-xl-3"><KpiCard icono="check2-circle" color="success" titulo="Órdenes pagadas" valor={estados.Pagada} /></div>
        <div className="col-sm-6 col-xl-3"><KpiCard icono="x-circle" color="danger" titulo="Canceladas" valor={estados.Cancelada} /></div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-lg-8">
          <div className="card admin-card h-100"><div className="card-body">
            <h5 className="fw-bold mb-3">Ventas mensuales</h5>
            <BarrasMensuales datos={ventasPorMes(ordenes, 6)} />
          </div></div>
        </div>
        <div className="col-lg-4">
          <div className="card admin-card h-100"><div className="card-body">
            <h5 className="fw-bold mb-3">Órdenes por estado</h5>
            {Object.entries(estados).map(([estado, n]) => (
              <BarraProgreso key={estado} etiqueta={estado} valorTexto={n} porcentaje={ordenes.length ? (n / ordenes.length) * 100 : 0} color={COLOR_ESTADO[estado]} />
            ))}
          </div></div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card admin-card h-100"><div className="card-body">
            <h5 className="fw-bold mb-3">Lo más vendido</h5>
            {ranking.map((r) => <BarraProgreso key={r.nombre} etiqueta={r.nombre} valorTexto={`${r.unidades} u.`} porcentaje={(r.unidades / maxUnidades) * 100} />)}
          </div></div>
        </div>
        <div className="col-lg-6">
          <div className="card admin-card h-100"><div className="card-body">
            <h5 className="fw-bold mb-3">Usuarios por tipo</h5>
            {tipos.map((t) => <BarraProgreso key={t.tipo} etiqueta={t.tipo} valorTexto={t.cantidad} porcentaje={usuarios.length ? (t.cantidad / usuarios.length) * 100 : 0} color={COLOR_TIPO[t.tipo]} />)}
          </div></div>
        </div>
      </div>
    </>
  );
}
