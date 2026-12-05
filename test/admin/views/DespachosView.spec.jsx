import { screen } from '@testing-library/react';
import { limpiarAlmacenamiento,renderVista } from '../../helpers';
import DespachosView from '../../../src/admin/views/DespachosView';
describe('admin/views/DespachosView',()=>{beforeEach(limpiarAlmacenamiento);afterAll(limpiarAlmacenamiento);
 it('permite al Administrador gestionar modalidades y cambiar estados',async()=>{await renderVista(DespachosView);expect(screen.getByRole('heading',{name:'Despachos'})).not.toBeNull();expect(screen.getByRole('heading',{name:'Nueva modalidad'})).not.toBeNull();expect(await screen.findByRole('combobox',{name:'Estado despacho de venta 1'})).not.toBeNull();});
 it('limita al Vendedor a consultar el seguimiento',async()=>{await renderVista(DespachosView,{vendedor:true});expect(await screen.findByText('Retiro en tienda')).not.toBeNull();expect(screen.queryByRole('heading',{name:'Nueva modalidad'})).toBeNull();expect(screen.queryByRole('button',{name:'Guardar'})).toBeNull();expect(screen.queryByRole('combobox',{name:'Estado despacho de venta 1'})).toBeNull();expect(screen.getByText('Pendiente').className).toContain('badge');});
});
