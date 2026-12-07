import { useState } from 'react';
import Modal from '../common/Modal';
import Campo from '../common/Campo';
import { useFormulario } from '../../hooks/useFormulario';
import { validarLogin } from '../../utils/validaciones';

const INICIAL = { correo: '', password: '' };

function FormularioLogin({ onExito }) {
  const { valores, errores, enviado, onChange, enviar } = useFormulario(INICIAL, validarLogin);
  const [errorServidor, setErrorServidor] = useState('');
  const estado = (campo) => ({ error: Boolean(errores[campo]), validado: enviado && !errores[campo] });

  const alExito = async (v) => {
    const resultado = await onExito(v);
    if (resultado && !resultado.ok) setErrorServidor(resultado.error);
  };

  const alEscribir = (e) => {
    setErrorServidor('');
    onChange(e);
  };

  return (
    <form onSubmit={enviar(alExito)} noValidate>
      {errorServidor && <div className="alert alert-danger">{errorServidor}</div>}
      <Campo id="loginCorreo" name="correo" autoComplete="username" type="email" label="Correo Electrónico" maxLength={100} placeholder="usuario@gmail.com"
        value={valores.correo} onChange={alEscribir} feedback="Correo requerido (@gmail.com, @duoc.cl, @profesor.duoc.cl)." {...estado('correo')} />
      <Campo id="loginPass" name="password" autoComplete="current-password" type="password" label="Contraseña" maxLength={72}
        value={valores.password} onChange={alEscribir} feedback="La contraseña debe tener entre 4 y 72 caracteres." {...estado('password')} />
      <button type="submit" className="btn btn-hype text-white w-100 fw-bold">Ingresar</button>
    </form>
  );
}

export default function LoginModal({ abierto, onCerrar, onLoginExitoso }) {
  return (
    <Modal abierto={abierto} titulo="Iniciar Sesión" onCerrar={onCerrar}>
      <FormularioLogin onExito={onLoginExitoso} />
    </Modal>
  );
}
