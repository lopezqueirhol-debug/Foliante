# Pruebas e2e de Foliante

Pruebas automaticas de extremo a extremo con Selenium y el runner integrado de Node.

## Requisitos

- Node.js 24 o superior.
- Google Chrome instalado.
- Backend en `http://localhost:3000` y frontend en `http://localhost:5173`, ambos encendidos.
- Base de datos sembrada con `npm run seed` en `backend/`.

## Ejecucion

    cd tests/e2e
    npm install
    npm test

Para ver el navegador durante la ejecucion, usa `HEADLESS=false` en la misma terminal.

## Variables de entorno

| Variable | Valor por defecto |
| :--- | :--- |
| FOLIANTE_URL | http://localhost:5173 |
| FOLIANTE_API_URL | http://localhost:3000 |
| FOLIANTE_EMAIL | demo1@example.com |
| FOLIANTE_PASSWORD | clave-demo-1234 |
| HEADLESS | true (usa false para ver el navegador) |

## Cobertura

| Caso | Historia | Archivo |
| :--- | :--- | :--- |
| CP-02 | HU-02 Rutas privadas | flows/cp-02-rutas-privadas.test.ts |
| CP-03 | HU-03 Login y registro | flows/cp-03-login-registro.test.ts |
| CP-04 | HU-04 Sesion expirada | flows/cp-04-sesion-expirada.test.ts |
| CP-05 | HU-05 CRUD de libros | flows/cp-05-crud-libros.test.ts |
| CP-07 | HU-07 Tarjetas del dashboard | flows/cp-07-dashboard.test.ts |
| CP-09 | HU-09 Navegacion | flows/cp-09-navegacion.test.ts |
| CP-10 | HU-10 Favoritos | flows/cp-10-favoritos.test.ts |
| CP-11 | HU-11 Filtros | flows/cp-11-filtros.test.ts |
| CP-12 | HU-12 y HU-13 Busqueda y orden | flows/cp-12-busqueda-orden.test.ts |
| CP-17 | HU-17 Tema claro y oscuro | flows/cp-17-tema.test.ts |

Las capturas de cada ejecucion se guardan en `tests/e2e/evidencias/` (no se versionan).

## Estructura

- `src/pages/`: page objects, una clase por pantalla.
- `src/flows/`: un archivo por caso de prueba, con el numero de caso en el nombre.
- `src/helpers/`: datos unicos y captura de evidencia.
