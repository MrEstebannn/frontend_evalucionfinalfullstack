import { screen,fireEvent } from '@testing-library/react';
import { completarAccion,limpiarAlmacenamiento,renderVista } from '../../helpers';
import CuponesView from '../../../src/admin/views/CuponesView';
describe('admin/views/CuponesView',()=>{beforeEach(limpiarAlmacenamiento);afterAll(limpiarAlmacenamiento);
 it('muestra los cupones cargados desde el servicio',async()=>{await renderVista(CuponesView);expect(screen.getByRole('heading',{name:'Cupones'})).not.toBeNull();expect(await screen.findByText('HYPE10')).not.toBeNull();});
 it('valida código y descuento antes de guardar',async()=>{await renderVista(CuponesView);await completarAccion(()=>fireEvent.change(screen.getByLabelText('Código'),{target:{value:'x'}}));await completarAccion(()=>fireEvent.change(screen.getByLabelText('Descuento (CLP)'),{target:{value:'0'}}));await completarAccion(()=>fireEvent.click(screen.getByRole('button',{name:'Guardar'})));expect(screen.getByRole('alert').textContent).toContain('El código debe tener');});
});
