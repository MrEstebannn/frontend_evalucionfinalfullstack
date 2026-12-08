# ERS · Hype Academic

## Especificación de requisitos de software

Hype Academic permite comprar artículos, clases y membresías de una academia de danza. La versión de Esteban incorpora cinco servicios de negocio y conserva la compra y las boletas de la entrega anterior. El objetivo acordado para el cierre del equipo es llegar a quince servicios, con el Gateway como punto de entrada adicional.

### Actores de la tienda

Actor | Acciones disponibles
--- | ---
Invitado | Consultar la tienda, registrarse, iniciar sesión y comprar indicando los datos de entrega.
Cliente | Comprar en la tienda con sus datos de cuenta. Al recargar conserva la identidad durante la vigencia de su sesión.
Vendedor | Consultar listas y detalles de productos y órdenes. El menú inicial abre Productos y la boleta es de solo lectura.
Administrador | Gestionar catálogo, stock, categorías, cuentas y órdenes. Consultar indicadores, reportes y perfil.

### Distribución del proyecto

Responsable | Servicios y alcance
--- | ---
Esteban | Autenticación y sesiones, cuentas y roles, categorías, productos e inventario. También mantiene el Gateway.
Matías | Ventas y boletas, devoluciones, cupones, despachos y reportes. Los cinco servicios comerciales están integrados.
Millaray | Clases, membresías, inscripciones, carritos y publicaciones. Integra las pantallas y cierra los cinco documentos y ambos README con la evidencia del equipo.

## Requisitos funcionales

ID | Requisito | Criterio de aceptación
--- | --- | ---
RF01 | Consultar catálogo y detalle | El listado devuelve los productos persistidos con categoría, precio, oferta, tallas y stock. El detalle corresponde al ID elegido.
RF02 | Gestionar productos y categorías | El administrador crea, consulta, actualiza y elimina. Una categoría con productos asociados conserva su registro.
RF03 | Registrar e identificar usuarios | El registro público asigna Cliente y exige un RUN único. El ingreso correcto entrega un JWT y una cookie de renovación.
RF04 | Administrar cuentas | El administrador gestiona perfiles y roles. El sistema conserva el RUN al editar y bloquea la eliminación de la cuenta que administra la sesión.
RF05 | Preparar la compra | La persona revisa las cantidades y puede aplicar un cupón válido. En compras de productos físicos selecciona retiro o despacho. La compra directa de una clase se confirma como inscripción digital, con envío $0.
RF06 | Confirmar compra y emitir boleta | El servidor conserva el precio de venta, reserva todas las unidades y entrega la boleta confirmada. Un reintento con el mismo identificador recupera la operación.
RF07 | Consultar y gestionar órdenes | El vendedor abre el detalle en modo lectura. El administrador puede cambiar el estado de la orden.
RF08 | Restaurar y cerrar la sesión | Una recarga recupera la identidad con la cookie vigente. Cerrar sesión revoca la sesión asociada.
RF09 | Restringir interfaces y acciones | El cliente usa la tienda. El vendedor ve solo productos y órdenes. El backend comprueba el permiso en cada operación protegida.

### Reglas de compra

Los importes se expresan en pesos chilenos. Los cupones HYPE10, DESCUENTO10 y SEPTIEMBRE10, con su configuración inicial, descuentan $5.000 si están activos, vigentes y el subtotal alcanza $5.000. Con un subtotal de $4.999, HYPE10 se rechaza. Con un subtotal de $5.000 y el cupón válido, se aplica el descuento completo. El retiro cuesta $0, el despacho a domicilio $3.990 y el express $6.990. El total corresponde al subtotal menos el descuento más el envío.

Una línea de compra admite de 1 a 1.000 unidades. Para artículos físicos se comprueba el stock disponible. Una talla enviada debe existir en el producto. Para clases y membresías se verifica el nombre y el máximo de unidades por pedido.

## Aceptación de la integración

ID | Función | Criterio de aceptación
--- | --- | ---
RF10 | Alias y roles | El navegador usa el Gateway. Productos, categorías y usuarios admiten los cuatro verbos CRUD desde el panel con una cuenta autorizada.
RF11 | Devolución comercial | Registrar la línea, el monto y la cantidad devuelta en la boleta y reponer las unidades una sola vez.
RF12 | Reporte de ventas netas | Una compra de $20.000 con devolución de $10.000 queda en $10.000 netos en el reporte y el CSV.
RF13 | Movimientos de stock | Una reposición suma unidades una sola vez. Las reservas se confirman por lote y el reintegro respeta el saldo original.
RF14 | Recuperación de compras | Si inventario se desconecta, la compra queda pendiente. Al reconectar, el mismo UUID produce una boleta y un descuento de stock.
RF15 | Servicios de la academia | Verificar cupos, membresías, recuperación de carritos y publicación de contenido desde la tienda.

### Requisitos de calidad

ID | Condición | Evidencia para aceptar
--- | --- | ---
RNF01 | Seguridad de credenciales | Contraseñas con BCrypt. Las respuestas públicas de cuenta omiten el hash. El JWT se conserva en memoria y la renovación usa una cookie HttpOnly y SameSite Strict.
RNF02 | Consistencia de inventario | Inventario bloquea los productos en orden y aplica el lote completo en una transacción. Una línea rechazada conserva el stock original de todo el lote.
RNF03 | Reintentos de compra | Reenviar el mismo UUID de solicitud para el mismo titular recupera la orden registrada sin volver a descontar stock.
RNF04 | Contrato e interoperabilidad | El frontend usa fetch bajo /api/v1. Swagger publica las operaciones y las estructuras JSON. Los errores se comunican mediante estados HTTP.
RNF05 | Reproducción de pruebas | Maven ejecuta las pruebas de integración sobre H2 aislado. Jasmine/Karma prueba React. Playwright verifica la compra completa con los servidores activos.

## Ampliación de academia

| Requisito | Actor | Aceptación |
| --- | --- | --- |
| Administrar clases de danza | Administrador, visitante | La oferta publicada se carga desde Agenda. Gestionar horarios, precio y capacidad. Retirar conserva las reservas. |
| Administrar y consultar membresías | Administrador, cliente | Mantener planes y mostrar una vigencia por línea de compra pagada, aunque se repita su confirmación. |
| Reservar y cancelar | Cliente, administrador | Una compra de la clase o un plan vigente habilitan una reserva por cliente y clase. La solicitud repetida conserva el cupo y la cancelación lo libera. Para planes limitados, la cancelación libera también una reserva de la semana. |
| Conservar la cesta | Invitado, cliente | Local para invitado y persistente por cuenta. Al entrar se fusiona por variante conservando la mayor cantidad. La tienda usa GET para leer, POST para agregar, PUT para cantidades y DELETE para quitar. |
| Administrar publicaciones | Administrador, visitante | Los borradores se gestionan en el panel. La tienda muestra las publicaciones después de recargar. |
| Consultar saldo de la boleta | Administrador, vendedor | La boleta muestra el monto confirmado y las unidades físicas pendientes de devolución. Solo el administrador puede registrar el reintegro. |

El alcance completo incluye Identidad, Cuentas, Categorías, Productos, Inventario, Ventas, Devoluciones, Cupones, Despachos, Reportes, Clases, Membresías, Inscripciones, Carritos y Publicaciones. El Gateway es adicional y conserva los alias que utiliza React.
RF16. La compra directa de una clase confirma la boleta solo después de registrar un cupo. Una clase llena devuelve 409. La compra se procesa de forma individual para confirmar un solo cupo por orden.

## Diagramas de navegación

### Figura 1. Flujo general y acceso por rol

![Figura 1. Flujo general y acceso por rol](figuras/navegacion-general.png)

**Nota.** El visitante navega por la tienda. El inicio de sesión habilita las vistas y acciones de cada rol.

### Figura 2. Navegación de la tienda y validaciones

![Figura 2. Navegación de la tienda y validaciones](figuras/navegacion-tienda.png)

**Nota.** Registro, inicio de sesión, contacto y checkout validan los campos y muestran mensajes si falta información o hay errores.

### Figura 3. Navegación del panel por rol

![Figura 3. Navegación del panel por rol](figuras/navegacion-panel.png)

**Nota.** El administrador registra devoluciones y consulta reportes. El vendedor consulta productos y las boletas en modo lectura.
