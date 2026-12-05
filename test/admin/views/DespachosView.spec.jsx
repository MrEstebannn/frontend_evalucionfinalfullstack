import { screen } from '@testing-library/react';
import { limpiarAlmacenamiento,renderVista } from '../../helpers';
import DespachosView from '../../../src/admin/views/DespachosView';
describe('admin/views/DespachosView',()=>{beforeEach(limpiarAlmacenamiento);afterAll(limpiarAlmacenamiento);
 it('presenta la tabla adaptable de seguimiento y su estado vacío',async()=>{await renderVista(DespachosView);expect(screen.getByRole('heading',{name:'Despachos'})).not.toBeNull();expect(screen.getByText('No hay despachos registrados.')).not.toBeNull();});
});
