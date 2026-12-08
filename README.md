# Hype Academic · Frontend de la evaluación final

Tienda y panel de gestión de la academia de danza. React usa el Gateway local para consultar el catálogo, ingresar, realizar ventas y administrar registros.

## Abrir la tienda

Inicia primero el [backend de la evaluación final](https://github.com/MrEstebannn/backend_evalucionfinalfullstack). En la terminal del frontend ejecuta:

~~~
npm.cmd ci
npm.cmd run dev
~~~

Abre http://127.0.0.1:5173. Vite sirve /api/v1 en el mismo origen y lo reenvía al Gateway en 8080. Si el Gateway está en otro puerto, configura GATEWAY_URL antes de iniciar Vite. Usa siempre el mismo nombre de host para conservar la cookie de sesión.

## Verificar las cuentas y la compra

La cuenta admin@duoc.cl gestiona productos, categorías y usuarios. vendedor@duoc.cl consulta productos y boletas. El registro de la tienda crea clientes. El lanzador del backend genera las claves del personal en data/cuentas-locales.json de esa instalación. La tienda también permite comprar como invitado. Si inventario no responde al confirmar una compra, reintenta con los mismos datos. Durante la sesión de esa pestaña se conservan el UUID y una huella del pedido para recuperar la confirmación sin descontar stock de nuevo. Para demostrar un rechazo del pago simulado utiliza datos de prueba que terminen en 0000.

## Pruebas

~~~
npm.cmd test
npm.cmd run test:coverage
npm.cmd run build
~~~

Para Playwright, inicia los servicios y React. Si ambas carpetas son hermanas como en el espacio de VS Code del equipo, ejecuta en PowerShell:

~~~
$cuentas = Get-Content -Raw ../backend_evalucionfinalfullstack/data/cuentas-locales.json | ConvertFrom-Json
$env:HYPE_ADMIN_PASSWORD = $cuentas.administrador
$env:HYPE_SELLER_PASSWORD = $cuentas.vendedor
npm.cmd run test:e2e
~~~

La suite usa Chrome. En el panel de stock crítico comprueba una reposición por el alias de inventario y repite la solicitud para verificar que la cantidad aumenta una sola vez. Un recorrido compra un producto, comprueba el stock y consulta la boleta como vendedor. El otro usa los cuatro verbos de los tres mantenedores desde el panel de administración. Las pruebas Jasmine/Karma utilizan respuestas simuladas.

## Documentos y coordinación

La [especificación de requisitos vigente](docs/ERS.md) recoge los criterios de aceptación. Los contratos Swagger, el manual por rol y la evidencia de pruebas se enlazan en la sección Entrega y academia.

Los alias públicos incluyen sesion, cuentas, articulos, familias, existencias, ventas, devoluciones, cupones, despachos y reportes bajo /api/v1. El carrito valida cupones en backend; checkout carga las modalidades y tarifas actuales desde Despachos. Administrador gestiona cupones y modalidades. El administrador cambia estados de despacho y registra devoluciones. El vendedor consulta el monto devuelto en el detalle de la boleta. El cliente puede consultar sus propias devoluciones mediante el contrato REST. Reportes consume JSON filtrado por período y descarga CSV generado por backend. `TiendaContext` mantiene `registrarDevolucion(id, {solicitudId, linea, cantidad})`. El OpenAPI con ejemplos y el caso completo están en el repositorio backend.

## Entrega y academia

Clona ambos repositorios en carpetas hermanas y abre la carpeta superior en VS Code. Arranca el backend con `./iniciar.ps1` en PowerShell y luego ejecuta `npm.cmd ci` y `npm.cmd run dev` en el frontend. La tienda abre en http://127.0.0.1:5173.

- [ERS](docs/ERS.md)
- [Manual de usuario](docs/MANUAL.md)
- [Cobertura de pruebas](docs/COBERTURA.md)
- [Documentación de APIs](https://github.com/MrEstebannn/backend_evalucionfinalfullstack/blob/main/docs/API.md)
- [APIs e Integración](https://github.com/MrEstebannn/backend_evalucionfinalfullstack/blob/main/docs/APIs%20e%20integraci%C3%B3n.md)
El vendedor accede a Productos y Órdenes / Boletas, con sus detalles. Los dominios admitidos son duoc.cl, profesor.duoc.cl y gmail.com. El [ERS imprimible](docs/ERS.pdf) se genera desde el documento vigente.

El acceso usa contraseñas de 4 a 10 caracteres. Para las cuentas de demostración, usa las claves de data/cuentas-locales.json que deja el backend después del arranque. El checkout de una clase muestra inscripción digital sin despacho. Los productos físicos conservan las modalidades de entrega.
