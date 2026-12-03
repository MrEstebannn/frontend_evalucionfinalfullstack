# Hype Academic · Frontend

Tienda y panel de gestión de una academia de danza. Evaluación 3 de DSY1104. La aplicación React consume la API Spring Boot en `/api/v1`.

## Ejecutar

Inicia el [backend de Hype Academic](https://github.com/MrEstebannn/backend_evalucion3fullstack) en el puerto 8080. Desde esta carpeta, con Node.js y npm:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre [la tienda](http://127.0.0.1:5173). El proxy de Vite conecta React con la API local. Conserva el mismo nombre de host durante la sesión.

## Probar los roles

- **Administrador**. Inicia sesión como `admin@duocuc.cl` y entra a **Menú → Panel Administrador**. Puedes gestionar productos, categorías, usuarios y órdenes.
- **Vendedor**. Inicia sesión como `vendedor@duocuc.cl`. Se abre el panel de consulta de productos, órdenes y sus detalles.
- **Cliente**. Usa **Inscribirse** en la tienda para crear una cuenta. Puedes comprar, cerrar sesión y volver a entrar. El carrito también admite compras como invitado.

El lanzador de Windows del backend guarda las dos claves iniciales del personal en su archivo local `data/cuentas-locales.json`.

El catálogo, el stock, las cuentas y las compras provienen de la API. El carrito permanece en el navegador. El JWT se conserva en memoria y la aplicación restaura la sesión con la cookie HttpOnly al recargar. Para simular el pago, usa datos ficticios: una tarjeta de 16 dígitos que termine en `0000` produce el rechazo de prueba.

## Verificación

```powershell
npm.cmd test
npm.cmd run build
```

Las pruebas Jasmine/Karma usan Chrome y respuestas HTTP simuladas. Para ejecutar el recorrido completo en Chrome con el frontend y el backend iniciados:

```powershell
$cuentas = Get-Content ../backend/data/cuentas-locales.json -Raw | ConvertFrom-Json
$env:HYPE_ADMIN_PASSWORD = $cuentas.administrador
$env:HYPE_SELLER_PASSWORD = $cuentas.vendedor
npm.cmd run test:e2e
```

Si los repositorios están en otras ubicaciones o configuraste tus propias claves, ajusta esas variables. La prueba crea un producto y un cliente temporales, comprueba la compra y el stock y consulta la boleta como vendedor. Al finalizar elimina sus registros de prueba.

La aplicación original de la evaluación 2 se conserva en el primer commit.
