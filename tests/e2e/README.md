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

## Reportes

    npm test
    npm run report

- `npm test` limpia `evidencias/` antes de correr (script `pretest`).
- `npm run report` genera `evidencias/reporte.html` con el resumen de la ultima
  ejecucion: total, aprobadas, fallidas, duracion y una tarjeta por caso con su
  descripcion y su captura (tambien cuando el caso falla).
- Las capturas y el reporte viven en `tests/e2e/evidencias/` y no se versionan.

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
| CP-13 | HU-03 Errores y limites de autenticacion | flows/cp-13-auth-errores.test.ts |
| CP-14 | HU-05 Validacion de libros | flows/cp-14-validacion-libros.test.ts |
| CP-15 | HU-06 Aislamiento de datos entre usuarios | flows/cp-15-aislamiento-datos.test.ts |
| CP-16 | HU-05 y HU-12 Limites de la API | flows/cp-16-limites-api.test.ts |
| CP-17 | HU-17 Tema claro y oscuro | flows/cp-17-tema.test.ts |

Cada caso cubre el camino feliz y, cuando aplica, el camino de error y los limites del
dominio (credenciales invalidas, duplicados, longitudes y rangos fuera de rango, ids
invalidos, aislamiento entre usuarios y filtros invalidos).

Los flujos CP-15 y CP-16 ejercitan la API directamente (sin navegador); el resto usa Selenium.
Los flujos se ejecutan de uno en uno para evitar interferencias sobre la misma cuenta demo.

Cada caso registra su resultado (aprobado o fallo) y guarda una captura en
`tests/e2e/evidencias/`; el reporte HTML las reune para su revision.

## Estructura

- `src/pages/`: page objects, una clase por pantalla.
- `src/flows/`: un archivo por caso de prueba, con el numero de caso en el nombre.
- `src/helpers/`: datos unicos, captura de evidencia y llamadas a la API.
- `templates/`: plantillas HTML (`reporte.html`, `tarjeta.html`) del reporte.
