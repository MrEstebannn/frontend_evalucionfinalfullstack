# Manual de Hype Academic

## Visitante y cliente

1. Abre la tienda, navega a Productos y añade artículos. Puedes comprar productos físicos como invitado.
2. Inicia sesión o regístrate. Si tu cesta de invitado contiene artículos, se combina con la cuenta. Para una misma variante se conserva la mayor cantidad. Las compras de clases y planes se vinculan a la cuenta. Compra una clase por separado. Si quedan cupos, el pago confirmado genera la inscripción automáticamente. Si se agotaron, la compra se rechaza.
3. En Nuestras clases, elige una clase y continúa al pago. El checkout muestra «Inscripción digital» con envío $0. Confirma el pago y revisa tu boleta y tu plaza en Mis inscripciones. Para adquirir un plan, abre Tipos de membresía y revisa su vigencia en Mis membresías. El retiro y el despacho se eligen al comprar productos físicos. El monto definitivo viene de Ventas.
4. En Mis membresías revisa el estado y la fecha de término. Básica permite dos reservas semanales y Estándar cuatro. Premium ofrece reservas sin límite semanal, sujetas a cupos. En Mis inscripciones selecciona una clase, reserva y verifica el estado Confirmada. Si necesitas liberar tu cupo, elige Cancelar inscripción.
5. En Noticias & Blogs abre un artículo publicado. En Nosotros puedes reproducir la guía de reserva sin conexión externa y abrir la clase de The Royal Ballet.

## Administrador

1. Ingresa con la cuenta local del administrador y abre Panel Administrador desde el menú lateral.
2. En Clases de danza, Planes de membresía o Publicaciones, llena la ficha y guarda. Desde el listado puedes editar, retirar o eliminar según la pantalla. La casilla Visible en la tienda controla la publicación.
3. Abre Inscripciones para consultar titulares y estado. La capacidad vigente puede aumentar. Para ofrecer menos cupos, retira la oferta y crea otra. Las reservas confirmadas siguen en el historial. Los horarios iniciales son de demostración y pueden ajustarse antes de publicar la oferta real.
4. En Órdenes / Boletas abre la venta. Consulta el monto devuelto y las unidades disponibles por línea física. Selecciona Registrar devolución, indica la cantidad y confirma. Si hay un error recuperable, reintenta con los mismos datos.
5. Abre Reportes, elige el rango y descarga el CSV. Compara ventas brutas, devoluciones y ventas netas.

## Vendedor

Tras iniciar sesión, el menú muestra Productos y Órdenes / Boletas. Abre una orden para consultar su boleta y su monto devuelto. El registro de devoluciones, la administración de catálogos y el reporte corresponden al administrador.
## Evidencia visual

**Figura 1. Publicaciones en el panel de administración**

<img alt="Mantenedor de publicaciones en Chrome de escritorio" src="capturas/publicaciones-administrador.png" width="900" style="border:1px solid #000" />

Nota. La cuenta administradora guarda un borrador, cambia su contenido y lo publica.

**Figura 2. Artículo publicado en un teléfono**

<img alt="Detalle de una noticia en Chrome con tamaño de teléfono" src="capturas/noticia-visitante-movil.png" width="390" style="border:1px solid #000" />

Nota. Un visitante abre el detalle y ve la edición guardada después de recargar.
**Figura 3. Inscripción confirmada como cliente**

<img alt="Cuenta cliente y reserva confirmada" src="capturas/inscripcion-cliente.png" width="900" style="border:1px solid #000" />

Nota. La cuenta recuperó su cesta tras recargar y reservó un cupo con su membresía pagada.

**Figura 4. Boleta consultada por el administrador**

<img alt="Boleta con una unidad por devolver y $10.000 devueltos" src="capturas/boleta-caso-pauta.png" width="900" style="border:1px solid #000" />

Nota. La boleta conserva el saldo de una unidad y el monto devuelto de $10.000 al recargar.

**Figura 5. Reporte comercial del caso principal**

<img alt="Reporte con $20.000 brutos, $10.000 devueltos y $10.000 netos" src="capturas/reporte-caso-pauta.png" width="900" style="border:1px solid #000" />

Nota. React consulta el rango de la prueba y el CSV devuelve las mismas cifras.

**Figura 6. Boleta de solo lectura del vendedor**

<img alt="Vista de vendedor con el saldo de boleta y sin registro de devolución" src="capturas/boleta-vendedor.png" width="900" style="border:1px solid #000" />

Nota. El vendedor consulta la boleta; el registro de devoluciones se realiza como administrador.

## Defensa del equipo

| Minutos | Responsable | Demostración |
| --- | --- | --- |
| 0–4 | Esteban | Inicio de sesión, creación de usuario y operaciones de catálogo e inventario a través del Gateway. |
| 4–9 | Matías | Compra, reintento, stock, devolución y cifras en reporte y CSV. |
| 9–14 | Millaray | Carrito recuperado, plan vigente, reserva y cancelación, CRUD de noticias y móvil. |
| 14–15 | Equipo | Puertos Swagger, evidencias y versiones de entrega. |
| 15–20 | Equipo | Preguntas sobre los commits, roles, validaciones, pruebas y persistencia. |

Para defender tu aporte, abre el formulario de reserva y muestra la etiqueta asociada y la selección requerida. Explica cómo el Gateway convierte reservas en inscripciones, Identidad valida la sesión y la transacción reserva un cupo. Muestra el caso Jasmine de recuperación de cesta y un commit propio. Para la vista responsiva, compara el artículo móvil con el mantenedor de escritorio.