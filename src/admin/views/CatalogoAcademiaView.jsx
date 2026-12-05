import { useEffect, useState } from 'react';
import { api } from '../../api/tienda';

const texto = (nombre, etiqueta, maxLength, opcional = false) => ({ nombre, etiqueta, maxLength, opcional });
const numero = (nombre, etiqueta, min, max) => ({ nombre, etiqueta, min, max });
const nombre = texto('nombre', 'Nombre', 120);
const precio = numero('precio', 'Precio (CLP)', 0, 2147483647);

const clases = [
  nombre, texto('estilo', 'Estilo', 80), texto('imagen', 'Imagen', 500), texto('horario', 'Horario', 120),
  numero('duracion', 'Duración en minutos', 1, 1440), numero('cupos', 'Capacidad', 1, 999),
  precio, texto('color', 'Color hexadecimal', 7),
];
const planes = [
  nombre, texto('descripcion', 'Beneficios', 500), precio, texto('unidad', 'Unidad', 40),
  texto('color', 'Color hexadecimal', 7, true), numero('cupoMax', 'Máximo por compra', 1, 999),
  texto('tituloItem', 'Nombre en el carrito', 120), numero('dias', 'Días de vigencia', 1, 366), numero('reservasSemana', 'Reservas semanales (0 sin límite)', 0, 99),
];

export function ClasesAdminView() {
  return <CatalogoAcademiaView titulo="Clases de danza" recurso="agenda" campos={clases} />;
}

export function MembresiasAdminView() {
  return <CatalogoAcademiaView titulo="Planes de membresía" recurso="planes" campos={planes} />;
}

function CatalogoAcademiaView({ titulo, recurso, campos }) {
  const vacio = { publicada: true, ...Object.fromEntries(campos.map(campo => [campo.nombre, ''])) };
  const [filas, setFilas] = useState([]);
  const [formulario, setFormulario] = useState(vacio);
  const [ocupado, setOcupado] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    let activo = true;
    api(recurso + '/gestion').then(
      datos => { if (activo) setFilas(datos); },
      fallo => { if (activo) setError(fallo.message); },
    ).finally(() => { if (activo) setOcupado(false); });
    return () => { activo = false; };
  }, [recurso]);

  async function operar(accion) {
    setOcupado(true);
    setError('');
    setMensaje('');
    try {
      await accion();
      setFilas(await api(recurso + '/gestion'));
      setFormulario(vacio);
      setMensaje('Catálogo actualizado.');
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  }

  function guardar(evento) {
    evento.preventDefault();
    const { id, publicada } = formulario;
    const valores = campos.map(campo => {
      const valor = formulario[campo.nombre];
      return [campo.nombre, campo.min !== undefined ? Number(valor) : valor?.trim() || null];
    });
    const datos = { publicada, ...Object.fromEntries(valores) };
    operar(() => id ? api(recurso + '/' + id, 'PUT', datos) : api(recurso, 'POST', datos));
  }

  return (
    <section>
      <h1 className="h3">{titulo}</h1>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {mensaje && <p className="alert alert-success" role="status">{mensaje}</p>}
      <form className="card card-body mb-4" onSubmit={guardar}>
        <fieldset disabled={ocupado}>
          <legend className="h5">{formulario.id ? 'Editar ficha' : 'Nueva ficha'}</legend>
          <div className="row g-3 mb-3">
            {campos.map(campo => (
              <div className="col-md-6" key={campo.nombre}>
                <label className="form-label" htmlFor={campo.nombre}>{campo.etiqueta}</label>
                <input id={campo.nombre} className="form-control"
                  type={campo.min === undefined ? 'text' : 'number'}
                  min={campo.min} max={campo.max} maxLength={campo.maxLength} required={!campo.opcional}
                  value={formulario[campo.nombre] ?? ''}
                  onChange={evento => setFormulario({ ...formulario, [campo.nombre]: evento.target.value })} />
              </div>
            ))}
          </div>
          <label className="form-check mb-3">
            <input type="checkbox" className="form-check-input" checked={formulario.publicada}
              onChange={evento => setFormulario({ ...formulario, publicada: evento.target.checked })} />
            Visible en la tienda
          </label>
          <button className="btn btn-dark me-2">Guardar</button>
          {formulario.id && <button type="button" className="btn btn-outline-secondary" onClick={() => setFormulario(vacio)}>Cancelar</button>}
        </fieldset>
      </form>
      <ul className="list-group">
        {filas.map(fila => (
          <li className="list-group-item d-flex flex-wrap gap-2 align-items-center" key={fila.id}>
            <span className="me-auto">{fila.nombre} · {fila.publicada ? 'Visible' : 'Retirada'}</span>
            <button type="button" className="btn btn-outline-dark" disabled={ocupado} onClick={() => setFormulario(fila)}>Editar</button>
            {fila.publicada && <button type="button" className="btn btn-outline-danger" disabled={ocupado}
              onClick={() => operar(() => api(recurso + '/' + fila.id, 'DELETE'))}>Retirar</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}