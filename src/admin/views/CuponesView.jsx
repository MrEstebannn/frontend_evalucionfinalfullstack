import { useEffect, useState } from 'react';
import { api } from '../../api/tienda';
import PageHeader from '../components/PageHeader';
import { formatoCLP } from '../../utils/formato';

const nuevo = { codigo: '', descuento: '', activo: true, vence: '' };
export default function CuponesView() {
  const [cupones, setCupones] = useState([]); const [form, setForm] = useState(nuevo);
  const [id, setId] = useState(null); const [error, setError] = useState(''); const [ok, setOk] = useState('');
  const cargar = () => api('cupones').then(setCupones).catch(e => setError(e.message));
  useEffect(() => { cargar(); }, []);
  const cambiar = e => setForm(v => ({ ...v, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const guardar = async e => {
    e.preventDefault(); setError(''); setOk('');
    const codigo=form.codigo.trim(); const descuento=Number(form.descuento);
    if (!/^[A-Za-z0-9_-]{3,40}$/.test(codigo)) return setError('El código debe tener entre 3 y 40 caracteres alfanuméricos.');
    if (!Number.isSafeInteger(descuento) || descuento <= 0) return setError('El descuento debe ser un monto entero mayor que $0.');
    try { await api(id ? `cupones/${id}` : 'cupones', id ? 'PUT' : 'POST', { ...form, codigo, descuento, vence: form.vence || null }); setForm(nuevo);setId(null);setOk('Cupón guardado.');await cargar(); }
    catch(e){setError(e.message);}
  };
  const editar = c => {setId(c.id);setForm({codigo:c.codigo,descuento:String(c.descuento),activo:c.activo,vence:c.vence||''});setOk('');setError('');};
  const borrar = async c => {if(!window.confirm(`¿Eliminar el cupón ${c.codigo}?`))return;try{await api(`cupones/${c.id}`,'DELETE');setOk('Cupón eliminado.');await cargar();}catch(e){setError(e.message);}};
  return <><PageHeader titulo="Cupones" subtitulo="Administra los descuentos disponibles en el checkout."/>
    {(error||ok)&&<div className={`alert ${error?'alert-danger':'alert-success'}`} role={error?'alert':'status'}>{error||ok}</div>}
    <form noValidate className="card admin-card p-3 mb-4" onSubmit={guardar}><h2 className="h5">{id?'Editar cupón':'Nuevo cupón'}</h2><div className="row g-3">
      <label className="col-md-4">Código<input className="form-control" name="codigo" maxLength="40" required value={form.codigo} onChange={cambiar}/></label>
      <label className="col-md-3">Descuento (CLP)<input className="form-control" name="descuento" type="number" min="1" step="1" required value={form.descuento} onChange={cambiar}/></label>
      <label className="col-md-3">Vencimiento<input className="form-control" name="vence" type="date" value={form.vence} onChange={cambiar}/></label>
      <label className="col-md-2 form-check mt-5"><input className="form-check-input ms-0 me-2" name="activo" type="checkbox" checked={form.activo} onChange={cambiar}/>Activo</label>
    </div><div className="mt-3 d-flex gap-2"><button className="btn btn-primary">Guardar</button>{id&&<button type="button" className="btn btn-outline-secondary" onClick={()=>{setId(null);setForm(nuevo);}}>Cancelar</button>}</div></form>
    <div className="table-responsive card admin-card"><table className="table table-hover mb-0"><thead><tr><th>Código</th><th>Descuento</th><th>Vence</th><th>Estado</th><th/></tr></thead><tbody>{cupones.map(c=><tr key={c.id}><td>{c.codigo}</td><td>{formatoCLP(c.descuento)}</td><td>{c.vence||'Sin vencimiento'}</td><td>{c.activo?'Activo':'Inactivo'}</td><td className="text-end"><button className="btn btn-sm btn-outline-primary me-2" onClick={()=>editar(c)}>Editar</button><button className="btn btn-sm btn-outline-danger" onClick={()=>borrar(c)}>Eliminar</button></td></tr>)}{!cupones.length&&<tr><td colSpan="5" className="text-center py-4">No hay cupones registrados.</td></tr>}</tbody></table></div>
  </>;
}
