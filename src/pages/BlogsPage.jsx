import usePublicaciones from '../hooks/usePublicaciones';
import BlogCard from '../components/blogs/BlogCard';

export default function BlogsPage({ onVerBlog = () => {} }) {
  const { datos = [], error, cargando } = usePublicaciones('publicaciones');
  return (
    <div className="container my-5 pt-4" id="blogs-seccion">
      <h1 className="text-center fw-bold mb-2">Noticias y Casos Curiosos</h1>
      <h5 className="text-center text-muted mb-4 fs-6">
        Descubre artículos interesantes y datos sobre la cultura de la danza.
      </h5>
      {cargando && <p role="status">Cargando publicaciones…</p>}
      {error && <p className="alert alert-danger" role="alert">{error.message}</p>}
      {!cargando && !error && !datos.length && <p>Aún no hay publicaciones.</p>}
      <div className="row row-cols-1 row-cols-md-2 g-4">
        {datos.map((blog) => (
          <BlogCard
            key={blog.id}
            blog={blog}
            onVer={() => onVerBlog(blog.id)}
          />
        ))}
      </div>
    </div>
  );
}