import { completarAccion } from '../helpers';
import { render, screen, fireEvent } from '@testing-library/react';
import LoginModal from '../../src/components/auth/LoginModal';

describe('components/auth/LoginModal (credenciales)', () => {
  const escribir = async (etiqueta, valor) => await completarAccion(() => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } }));
  const ingresar = async () => await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Ingresar' })));

  it('muestra el error cuando las credenciales no coinciden con ninguna cuenta', async () => {
    const onLoginExitoso = jasmine.createSpy('onLoginExitoso').and.returnValue({ ok: false, error: 'Contraseña incorrecta.' });
    render(<LoginModal abierto onCerrar={() => {}} onLoginExitoso={onLoginExitoso} />);
    await escribir('Correo Electrónico', 'ana@gmail.com');
    await escribir('Contraseña', 'zzzz');
    await ingresar();
    expect(screen.queryByText('Contraseña incorrecta.')).not.toBeNull();
  });

  it('el error desaparece cuando el usuario vuelve a escribir', async () => {
    const onLoginExitoso = jasmine.createSpy('onLoginExitoso').and.returnValue({ ok: false, error: 'Contraseña incorrecta.' });
    render(<LoginModal abierto onCerrar={() => {}} onLoginExitoso={onLoginExitoso} />);
    await escribir('Correo Electrónico', 'ana@gmail.com');
    await escribir('Contraseña', 'zzzz');
    await ingresar();
    await escribir('Contraseña', 'abcd');
    expect(screen.queryByText('Contraseña incorrecta.')).toBeNull();
  });

  it('no muestra ningún error cuando el ingreso es exitoso', async () => {
    const onLoginExitoso = jasmine.createSpy('onLoginExitoso').and.returnValue({ ok: true });
    const { container } = render(<LoginModal abierto onCerrar={() => {}} onLoginExitoso={onLoginExitoso} />);
    await escribir('Correo Electrónico', 'ana@gmail.com');
    await escribir('Contraseña', 'abcd');
    await ingresar();
    expect(onLoginExitoso).toHaveBeenCalledTimes(1);
    expect(container.querySelector('.alert-danger')).toBeNull();
  });
});