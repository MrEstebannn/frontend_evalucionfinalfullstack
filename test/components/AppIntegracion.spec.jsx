import { completarAccion } from '../helpers';
import { fireEvent, screen, within } from '@testing-library/react';
import App from '../../src/App';
import { limpiarAlmacenamiento, renderConTienda } from '../helpers';
describe('App: recorrido integrado de tienda y pagos',()=>{
 beforeEach(()=>{limpiarAlmacenamiento();sessionStorage.clear();});
 afterAll(limpiarAlmacenamiento);
 const menu=async nombre=>{await completarAccion(() => fireEvent.click(screen.getByLabelText('Abrir menú')));await completarAccion(() => fireEvent.click(screen.getByRole('button',{name:new RegExp(nombre)})));};
 const escribir=async (label,value)=>await completarAccion(() => fireEvent.change(screen.getByLabelText(label),{target:{value}}));
 const llenarCheckout=async ()=>{await escribir('Nombre','Eva');await escribir('Apellidos','Rojas');await escribir('Correo Electrónico','eva@gmail.com');await completarAccion(() => fireEvent.click(screen.getByLabelText(/Retiro en tienda/)));await completarAccion(() => fireEvent.click(screen.getByRole('button',{name:/Pagar ahora/})));};
 const pagar=async numero=>{await escribir('Titular de la Tarjeta','Eva Rojas');await escribir('Número de Tarjeta',numero);await escribir('Expiración (MM/AA)','12/28');await escribir('CVV','123');await completarAccion(() => fireEvent.click(screen.getByRole('button',{name:'Confirmar Pago'})));};
 const agregarProducto=async ()=>{await menu('Tienda & Productos');await completarAccion(() => fireEvent.click(screen.getAllByRole('button',{name:'Añadir al Carrito'})[0]));await completarAccion(() => fireEvent.click(screen.getByTestId('cart-count').parentElement));await completarAccion(() => fireEvent.click(screen.getByRole('button',{name:'PAGAR'})));};
 it('calcula el despacho sobre el precio de oferta',async ()=>{
  await renderConTienda(<App/>);
  await menu('Tienda & Productos');
  await completarAccion(() => fireEvent.click(screen.getAllByRole('button',{name:'Añadir al Carrito'})[0]));
  await completarAccion(() => fireEvent.click(screen.getByTestId('cart-count').parentElement));
  await completarAccion(() => fireEvent.click(screen.getByRole('button',{name:'PAGAR'})));
  await escribir('Nombre','Eva');
  await escribir('Apellidos','Rojas');
  await escribir('Correo Electrónico','eva@gmail.com');
  await escribir('Calle','Av. Central 123');
  await completarAccion(() => fireEvent.change(screen.getByLabelText('Comuna'),{target:{value:'Santiago'}}));
  expect(screen.getByRole('button',{name:/Pagar ahora.*33.980/})).not.toBeNull();
 });
 it('recorre ofertas, categoría, detalles, blog, pago aprobado, rechazo y reintento',async ()=>{
  await renderConTienda(<App/>);
  await menu('Ofertas');expect(document.querySelectorAll('del').length).toBe(3);
  await menu('Categorías');await completarAccion(() => fireEvent.click(screen.getAllByRole('button',{name:'Ver productos'})[0]));expect(screen.getByRole('heading',{name:'Vestuario'})).not.toBeNull();
  await completarAccion(() => fireEvent.click(screen.getAllByRole('button',{name:'Ver Detalle'})[0]));expect(screen.getByRole('heading',{name:/Malla de Danza|Pants Urban/})).not.toBeNull();
  await menu('Noticias & Blogs');const noticias = await screen.findAllByRole('button',{name:'Ver Caso'});await completarAccion(() => fireEvent.click(noticias[0]));expect(await screen.findByText('Beneficios del baile en la salud mental')).not.toBeNull();
  await agregarProducto();await llenarCheckout();await pagar('4111111111111111');expect(screen.getByText('¡Pago correcto!')).not.toBeNull();expect(JSON.parse(localStorage.getItem('hype_cart'))).toEqual([]);
  await agregarProducto();await llenarCheckout();await pagar('4111111111110000');expect(screen.getByText('No pudimos procesar el pago')).not.toBeNull();expect(JSON.parse(localStorage.getItem('hype_cart')).length).toBe(1);
  await completarAccion(() => fireEvent.click(screen.getByRole('button',{name:'Volver a realizar el pago'})));expect(screen.getByRole('dialog')).not.toBeNull();await pagar('4111111111111111');expect(screen.getByText('¡Pago correcto!')).not.toBeNull();expect(JSON.parse(localStorage.getItem('hype_cart'))).toEqual([]);
 });
});