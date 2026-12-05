import { render, screen, fireEvent } from '@testing-library/react';
import BlogsPage from '../../src/pages/BlogsPage';
import { publicaciones } from '../fixtures/publicaciones';
import { simularApi } from '../fixtures/api';

describe('pages/BlogsPage', () => {
  beforeEach(() => simularApi());
  const botonesVer = () => screen.findAllByRole('button', { name: 'Ver Caso' });

  it('muestra los artículos del Gateway', async () => {
    render(<BlogsPage />);
    expect(screen.getByRole('heading', { name: 'Noticias y Casos Curiosos' })).not.toBeNull();
    expect((await botonesVer()).length).toBe(publicaciones.length);
    publicaciones.forEach((blog) => expect(screen.queryByText(blog.titulo)).not.toBeNull());
  });

  it('envía el identificador del artículo seleccionado a la navegación', async () => {
    const onVerBlog = jasmine.createSpy('onVerBlog');
    render(<BlogsPage onVerBlog={onVerBlog} />);
    fireEvent.click((await botonesVer())[1]);
    expect(onVerBlog).toHaveBeenCalledWith(publicaciones[1].id);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});