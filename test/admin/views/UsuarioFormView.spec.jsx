import { completarAccion } from '../../helpers';
import { screen, fireEvent } from '@testing-library/react';
import UsuarioFormView from '../../../src/admin/views/UsuarioFormView';
import { usuariosDB } from '../../fixtures/db';
import { limpiarAlmacenamiento, renderVista } from '../../helpers';

describe('admin/views/UsuarioFormView', () => {
  const REGION = 'Región Metropolitana de Santiago';
  const escribir = async (etiqueta, valor) => await completarAccion(() => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } }));
  const llenar = async (run = '123456789') => {
    await escribir('RUN (9 dígitos)', run);
    await escribir('Nombre', 'Ana');
    await escribir('Apellidos', 'Soto');
    await escribir('Correo electrónico', 'ana@gmail.com');
    await escribir('Región', REGION);
    await escribir('Comuna', 'Maipú');
    await escribir('Dirección', 'Los Olmos 123');
  };

  beforeEach(limpiarAlmacenamiento);
  afterAll(limpiarAlmacenamiento);

  it('en modo nuevo muestra el formulario vacío y el botón "Crear usuario"', async () => {
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form' } });
    expect(screen.getByRole('heading', { name: 'Nuevo usuario' })).not.toBeNull();
    expect(screen.getByLabelText('Nombre').value).toBe('');
    expect(screen.queryByRole('button', { name: 'Crear usuario' })).not.toBeNull();
  });

  it('la comuna está deshabilitada hasta elegir una región (estado)', async () => {
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form' } });
    expect(screen.getByLabelText('Comuna').disabled).toBeTrue();
    await escribir('Región', REGION);
    expect(screen.getByLabelText('Comuna').disabled).toBeFalse();
  });

  it('enviar vacío marca errores y no crea nada', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form' }, ir });
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' })));
    expect(screen.getByLabelText('RUN (9 dígitos)').classList.contains('is-invalid')).toBeTrue();
    expect(usuariosDB.listar().length).toBe(3);
    expect(ir).not.toHaveBeenCalled();
  });

  it('crea el usuario con datos válidos y vuelve al listado', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form' }, ir });
    await llenar();
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' })));
    expect(usuariosDB.obtener('123456789').nombre).toBe('Ana');
    expect(ir).toHaveBeenCalledWith('usuarios');
  });

  it('un RUN repetido muestra el error y no navega', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form' }, ir });
    await llenar('201234567');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' })));
    expect(screen.queryByText('Ya existe un usuario registrado con ese RUN.')).not.toBeNull();
    expect(ir).not.toHaveBeenCalled();
  });

  it('en modo edición precarga los datos y bloquea el RUN', async () => {
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form', run: '201234567' } });
    expect(screen.getByRole('heading', { name: 'Editar usuario' })).not.toBeNull();
    expect(screen.getByLabelText('Nombre').value).toBe('Carlos');
    expect(screen.getByLabelText('RUN (9 dígitos)').disabled).toBeTrue();
  });

  it('guarda los cambios de un usuario existente', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form', run: '201234567' }, ir });
    await escribir('Nombre', 'Carlitos');
    await escribir('Dirección', 'Los Olmos 123');
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' })));
    expect(usuariosDB.obtener('201234567').nombre).toBe('Carlitos');
    expect(ir).toHaveBeenCalledWith('usuarios');
  });

  it('"Cancelar" vuelve al listado sin guardar', async () => {
    const ir = jasmine.createSpy('ir');
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form' }, ir });
    await completarAccion(() => fireEvent.click(screen.getByRole('button', { name: 'Cancelar' })));
    expect(ir).toHaveBeenCalledWith('usuarios');
  });

  it('si el usuario a editar no existe muestra un aviso', async () => {
    await renderVista(UsuarioFormView, { ruta: { vista: 'usuario-form', run: 'no-existe' } });
    expect(screen.queryByText(/No se encontró el usuario/)).not.toBeNull();
  });
});