# Cobertura y comprobaciones

La suite de componentes Jasmine/Karma en Chrome Headless, con API simulada, completó 285 casos. Cobertura de sentencias 79,75 %, ramas 74,02 %, funciones 77,76 % y líneas 84,36 %. Vite compiló la distribución. Repite con `npm.cmd test`, `npm.cmd run test:coverage` y `npm.cmd run build`.

El backend compila con Maven. La prueba Spring de publicaciones usa H2 y MockMvc. Las pruebas del Gateway comprueban que los alias se traduzcan al contrato correcto. El backend también ofrece recorridos REST sobre los procesos reales y una prueba que consulta el OpenAPI de los quince puertos.

Los recorridos Playwright prueban Chrome con React, Gateway y procesos de negocio activos. Las credenciales locales se obtienen del archivo de cuentas generado por el backend. Para la evidencia de entrega registra además el motor utilizado, el reinicio y la operación que conserva los datos.