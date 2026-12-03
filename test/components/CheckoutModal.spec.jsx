import { completarAccion } from '../helpers';
import { screen, fireEvent } from '@testing-library/react';
import CheckoutPage from '../../src/pages/CheckoutPage';
import { limpiarAlmacenamiento, renderConTienda } from '../helpers';
describe('pages/CheckoutPage',()=>{
 const ITEMS=[{id:'a1',idProducto:105,nombre:'Toalla Microfibra Hype',precio:12000,cantidad:2}];
 beforeEach(()=>{limpiarAlmacenamiento();localStorage.setItem('hype_cart',JSON.stringify(ITEMS));});afterAll(limpiarAlmacenamiento);
 it('muestra el resumen y las opciones de entrega',async ()=>{await renderConTienda(<CheckoutPage/>);expect(screen.getByText('Toalla Microfibra Hype × 2')).not.toBeNull();expect(screen.getByLabelText(/Despacho express/)).not.toBeNull();});
 it('oculta y no valida la dirección para retiro en tienda',async ()=>{const continuar=jasmine.createSpy('continuar');await renderConTienda(<CheckoutPage onContinuar={continuar}/>);await completarAccion(() => fireEvent.click(screen.getByLabelText(/Retiro en tienda/)));await completarAccion(() => fireEvent.change(screen.getByLabelText('Nombre'),{target:{value:'Pedro'}}));await completarAccion(() => fireEvent.change(screen.getByLabelText('Apellidos'),{target:{value:'Soto'}}));await completarAccion(() => fireEvent.change(screen.getByLabelText('Correo Electrónico'),{target:{value:'pedro@gmail.com'}}));await completarAccion(() => fireEvent.click(screen.getByRole('button',{name:/Pagar ahora/})));expect(continuar).toHaveBeenCalled();expect(screen.queryByLabelText('Calle')).toBeNull();});
 it('sin carrito ofrece volver a la tienda',async ()=>{localStorage.removeItem('hype_cart');const {unmount}=await renderConTienda(<CheckoutPage/>);expect(screen.getByText('Tu carrito está vacío.')).not.toBeNull();unmount();});
});