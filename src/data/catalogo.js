export const REGIONES_Y_COMUNAS = [
  {
    region: 'Región Metropolitana de Santiago',
    comunas: [
      'Alhué', 'Buin', 'Calera de Tango', 'Cerrillos', 'Cerro Navia', 'Colina',
      'Conchalí', 'Curacaví', 'El Bosque', 'El Monte', 'Estación Central',
      'Huechuraba', 'Independencia', 'Isla de Maipo', 'La Cisterna', 'La Florida',
      'La Granja', 'La Pintana', 'La Reina', 'Lampa', 'Las Condes', 'Lo Barnechea',
      'Lo Espejo', 'Lo Prado', 'Macul', 'Maipú', 'María Pinto', 'Melipilla',
      'Ñuñoa', 'Padre Hurtado', 'Paine', 'Pedro Aguirre Cerda', 'Peñaflor',
      'Peñalolén', 'Pirque', 'Providencia', 'Pudahuel', 'Puente Alto', 'Quilicura',
      'Quinta Normal', 'Recoleta', 'Renca', 'San Bernardo', 'San Joaquín',
      'San José de Maipo', 'San Miguel', 'San Pedro', 'San Ramón', 'Santiago',
      'Talagante', 'Tiltil', 'Vitacura',
    ],
  },
];

export const CATEGORIAS_PRODUCTO = ['Vestuario', 'Calzado', 'Accesorios'];
export const OPCIONES_ENTREGA = [{ id: 'domicilio', nombre: 'Despacho a domicilio', precio: 3990 }, { id: 'express', nombre: 'Despacho express', precio: 6990 }, { id: 'retiro', nombre: 'Retiro en tienda', precio: 0 }];
export const TIPOS_USUARIO = ['Cliente', 'Vendedor', 'Administrador'];


export const ITEMS_MENU = [
  { etiqueta: 'Clases', tipo: 'ancla', destino: 'clases' },
  { etiqueta: 'Tipos de membresía', tipo: 'ancla', destino: 'membresias' },
  { etiqueta: 'Tienda & Productos', tipo: 'seccion', destino: 'productos' },
  { etiqueta: 'Categorías', tipo: 'seccion', destino: 'categorias' },
  { etiqueta: 'Ofertas', tipo: 'seccion', destino: 'ofertas' },
  { etiqueta: 'Nosotros', tipo: 'seccion', destino: 'nosotros' },
  { etiqueta: 'Noticias & Blogs', tipo: 'seccion', destino: 'blogs' },
  { etiqueta: 'Formulario de Contacto', tipo: 'seccion', destino: 'contacto' },
  { etiqueta: 'Panel Administrador', tipo: 'seccion', destino: 'admin' },
  { etiqueta: 'Contacto Info', tipo: 'ancla', destino: 'contacto-info' },
];
