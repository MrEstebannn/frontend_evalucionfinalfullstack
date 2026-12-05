import { useEffect, useState } from 'react';
import { api } from '../../api/tienda';

const vacia = { titulo: '', resumen: '', imagen: '', texto: '', publicada: false };
const campos = [
  { nombre: 'titulo', etiqueta: 'Título', maximo: 160 },
  { nombre: 'resumen', etiqueta: 'Resumen', maximo: 500 },
  { nombre: 'imagen', etiqueta: 'Imagen (ruta /img/ o URL HTTPS)', maximo: 1000 },
  { nombre: 'texto', etiqueta: 'Texto', maximo: 20000 },
];

export default function PublicacionesView() {
  const [articulos, setArticulos] = useState([]);
  const [formulario, setFormulario] = useState(vacia);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(true);

  useEffect(() => {
    api('publicaciones/gestion').then(setArticulos)
      .catch(fallo => setError(fallo.message)).finally(() => setOcupado(false));
  }, []);

  async function guardar(evento) {
    evento.preventDefault();
    const { id, ...entrada } = formulario;
    setOcupado(true);
    setError('');
    try {
      const guardado = await (id
        ? api('publicaciones/' + id, 'PUT', entrada)
        : api('publicaciones', 'POST', entrada));
      setArticulos(actuales => id
        ? actuales.map(articulo => articulo.id === id ? guardado : articulo)
        : [...actuales, guardado]);
      setFormulario(vacia);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  }

  async function eliminar(articulo) {
    if (!window.confirm('¿Eliminar «' + articulo.titulo + '»?')) return;
    setOcupado(true);
    setError('');
    try {
      await api('publicaciones/' + articulo.id, 'DELETE');
      setArticulos(actuales => actuales.filter(item => item.id !== articulo.id));
      if (formulario.id === articulo.id) setFormulario(vacia);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section>
      <h1 className="h3">Publicaciones</h1>
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      <form className="card card-body mb-4" onSubmit={guardar}>
        <fieldset disabled={ocupado}>
          <legend className="h5">{formulario.id ? 'Editar artículo' : 'Nuevo artículo'}</legend>
          {campos.map(({ nombre, etiqueta, maximo }) => {
            const Control = ['resumen', 'texto'].includes(nombre) ? 'textarea' : 'input';
            return (
              <div className="mb-3" key={nombre}>
                <label className="form-label" htmlFor={'publicacion-' + nombre}>{etiqueta}</label>
                <Control id={'publicacion-' + nombre} className="form-control"
                  required maxLength={maximo} value={formulario[nombre]}
                  onChange={evento => setFormulario({ ...formulario, [nombre]: evento.target.value })} />
              </div>
            );
          })}
          <label className="form-check mb-3">
            <input type="checkbox" className="form-check-input" checked={formulario.publicada}
              onChange={evento => setFormulario({ ...formulario, publicada: evento.target.checked })} />
            Visible en la tienda
          </label>
          <button className="btn btn-dark me-2">Guardar</button>
          {formulario.id && <button type="button" className="btn btn-outline-secondary" onClick={() => setFormulario(vacia)}>Cancelar</button>}
        </fieldset>
      </form>
      <ul className="list-group">
        {articulos.map(articulo => (
          <li key={articulo.id} className="list-group-item d-flex flex-wrap gap-2 align-items-center">
            <span className="me-auto">{articulo.titulo} · {articulo.publicada ? 'Publicado' : 'Borrador'}</span>
            <button type="button" className="btn btn-outline-dark" disabled={ocupado} onClick={() => setFormulario(articulo)}>Editar</button>
            <button type="button" className="btn btn-outline-danger" disabled={ocupado} onClick={() => eliminar(articulo)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </section>
  );
}