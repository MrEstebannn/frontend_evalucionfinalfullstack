# Cobertura y comprobaciones

La revisión del 8 de diciembre se comprobó con el código del backend ec3fb06 y del frontend 5e9a2d2. Más abajo se conserva el registro de las verificaciones anteriores.

La suite de componentes Jasmine/Karma en Chrome Headless, con API simulada, completó 285 casos. Cobertura de sentencias 79,93 %, ramas 74,78 %, funciones 78,01 % y líneas 84,35 %. Vite compiló la distribución. Repite con `npm.cmd test`, `npm.cmd run test:coverage` y `npm.cmd run build`.

El backend compila con Maven. La prueba Spring de publicaciones usa H2 y MockMvc. Las pruebas del Gateway comprueban que los alias se traduzcan al contrato correcto. El backend también ofrece recorridos REST sobre los procesos reales y una prueba que consulta el OpenAPI de los quince puertos.

Los recorridos Playwright prueban Chrome con React, Gateway y procesos de negocio activos. Las credenciales locales se obtienen del archivo de cuentas generado por el backend. Para la evidencia de entrega registra además el motor utilizado, el reinicio y la operación que conserva los datos.
## Resultados sobre procesos reales

- H2 2.3.232 con los quince procesos y Gateway permitió leer los 15 contratos Swagger.
- El recorrido oficial comprobó stock 5 → 3 → 4, bruto $20.000, devolución $10.000 y venta neta $10.000. La prueba repitió los identificadores de compra y devolución y verificó el CSV.
- El recorrido de academia comprobó vigencia por compra pagada, reintento de compra, último cupo, clase llena, cancelación con titularidad, recuperación de cesta tras una nueva sesión y ciclo de publicación.
- Playwright con Chrome de escritorio y tamaño de teléfono comprobó la publicación y la persistencia al recargar el detalle.
## Verificación con MySQL

MySQL Community Server 8.4.13 ejecutó los quince perfiles de negocio y el Gateway. Los quince Swagger respondieron con contratos propios. En el esquema limpio, la boleta 00000001 mostró $20.000 brutos, stock 4, $10.000 devueltos y $10.000 netos después de devolver una unidad. Se apagó y arrancó MySQL, se repitieron los mismos identificadores y los valores permanecieron iguales.

Chrome, con procesos MySQL activos, comprobó la boleta del administrador al recargar, la boleta de lectura del vendedor y el valor publicado por Reportes en pantalla y CSV. Los recorridos de academia confirmaron publicaciones persistidas, una membresía activa, recuperación de cesta tras recargar y la confirmación y cancelación del cupo desde React. Las adquisiciones iniciales del escenario automatizado de academia se preparan por API; las operaciones de cesta y reserva se ejecutan desde el navegador.
## Comprobación de cierre

La versión final pasó 285 pruebas Jasmine/Karma, 8 pruebas Spring, 5 pruebas del Gateway y 15 comprobaciones de Swagger sobre MySQL 8.4.13. En ese motor la prueba de academia verificó GET, POST, PUT y DELETE de la cesta. Comprobó además dos reservas con Básica, el rechazo de una tercera y la recuperación de disponibilidad al cancelar.

Chrome comprobó los cuatro verbos desde React, la recuperación de la cesta, la confirmación y cancelación, y las publicaciones en móvil. A 390 y 1366 píxeles comprobó la reproducción de la guía local, el marco y el enlace del video externo, el vínculo de contacto y la asociación entre campo y error de validación. React compiló después de integrar la guía local.
## Verificación del 7 de diciembre de 2026

Sobre procesos reales con H2 persistente, dos clientes intentaron comprar en paralelo una clase de un cupo a $5.000. Una solicitud recibió 201 con boleta Pagada y una inscripción, la otra recibió 409. Reintentar la compra exitosa conservó la misma boleta y la única plaza. Se borró INACTIVO y se reinició solo Cupones. El código siguió ausente. La API rechazó example.cl con 400. En Chrome, la cuenta vendedora entró con su correo actualizado y su menú solo mostró Productos y Órdenes / Boletas. El recorrido de MySQL descrito anteriormente corresponde a la compra física y devolución verificadas en la etapa anterior.
## Verificación del 8 de diciembre de 2026

- Chrome comprobó los dos escenarios de academia y el menú del vendedor. La búsqueda del encabezado Mis inscripciones usa coincidencia exacta. En el checkout de clase no aparece el despacho. El importe del botón coincide con la boleta de Ventas y el envío es cero.
- Con los procesos reales en H2 persistente, el administrador canceló una orden de clase. La inscripción pasó a cancelada y otro cliente adquirió la plaza. Repetir la cancelación conservó el resultado.
- En la API se creó un producto de $1.500,75. El detalle conservó ese precio, dos unidades sumaron $3.001,50 y una devolución reintegró $1.500,75.
- Ambas cuentas de demostración ingresaron con claves de 10 caracteres. Una solicitud con 11 caracteres devolvió HTTP 400.