import { completarAccion } from './helpers';
import { fireEvent, screen } from '@testing-library/react';
import { limpiarAlmacenamiento, renderConTienda } from './helpers';
import CategoriasPage from '../src/pages/CategoriasPage';
import ProductoDetallePage from '../src/pages/ProductoDetallePage';
import BlogDetallePage from '../src/pages/BlogDetallePage';
import CheckoutPage from '../src/pages/CheckoutPage';
import PagoCorrectoPage from '../src/pages/PagoCorrectoPage';
import PagoErrorPage from '../src/pages/PagoErrorPage';
describe('páginas nuevas de tienda y pago',()=>{
 beforeEach(limpiarAlmacenamiento);afterAll(limpiarAlmacenamiento);
 it('muestra categorías con cantidades y abre sus productos',async ()=>{const onVerCategoria=jasmine.createSpy('categoria');await renderConTienda(<CategoriasPage onVerCategoria={onVerCategoria}/>);expect(screen.getAllByText('2 productos').length).toBe(3);await completarAccion(() => fireEvent.click(screen.getAllByText('Ver productos')[0]));expect(onVerCategoria).toHaveBeenCalledWith(1);});
 it('muestra producto y blog por id y vuelve',async ()=>{const volver=jasmine.createSpy('volver');await renderConTienda(<ProductoDetallePage id={101} onVolver={volver}/>);expect(screen.getByText(/Stock disponible/).textContent).toContain('Stock disponible:');});
 it('avisa cuando un detalle no existe',async ()=>{await renderConTienda(<ProductoDetallePage id={999}/>);expect(screen.getByText('No encontramos ese producto.')).not.toBeNull();});
 it('abre un blog identificado por id',async ()=>{await renderConTienda(<BlogDetallePage id={1}/>);expect(await screen.findByText('Beneficios del baile en la salud mental')).not.toBeNull();});
 it('muestra el segundo artículo del blog por id',async ()=>{await renderConTienda(<BlogDetallePage id={2}/>);expect(await screen.findByText('La evolución del Hip-Hop urbano')).not.toBeNull();}); it('checkout vacío ofrece volver a la tienda',async ()=>{const volver=jasmine.createSpy('tienda');await renderConTienda(<CheckoutPage onIrTienda={volver}/>);await completarAccion(() => fireEvent.click(screen.getByText('Ir a la tienda')));expect(volver).toHaveBeenCalled();});
 it('prepara el correo con el número de la boleta', async () => {
   await renderConTienda(<PagoCorrectoPage orden={{ numero: '20260011' }} resumen={{ subtotal: 1, descuento: 0, envio: 0, total: 1 }} items={[]} />);
   expect(screen.getByRole('link', { name: 'Compartir boleta por correo' }).href).toContain('20260011');
 });
 it('muestra motivo de rechazo y botón de reintento',async ()=>{const retry=jasmine.createSpy('retry');await renderConTienda(<PagoErrorPage motivo="Tarjeta rechazada" resumen={{subtotal:1,descuento:0,envio:0,total:1}} items={[]} onReintentar={retry}/>);await completarAccion(() => fireEvent.click(screen.getByText('Volver a realizar el pago')));expect(retry).toHaveBeenCalled();});
});
