# Foliante

Aplicacion de biblioteca personal. Permite registrarse, iniciar sesion y gestionar los libros de cada usuario: crear, listar, editar, borrar, marcar favoritos, marcar como terminados, filtrar y buscar. Incluye un panel con totales y graficas de libros terminados por mes y por año, y un selector de tema (automatico, claro u oscuro).

Proyecto de la asignatura Programacion III (ITLA), desarrollado con Git Flow.

## Tecnologias

- Backend: TypeScript, Express 5, SQLite integrado de Node (`node:sqlite`), bcryptjs, jsonwebtoken.
- Frontend: TypeScript, React 19, React Router, Vite, Chart.js (`react-chartjs-2`).
- Pruebas: Selenium WebDriver con el runner integrado de Node (`node:test`).

## Requisitos

- Node.js 24 o superior (el backend usa `node:sqlite`, integrado en Node).
- npm.

## Backend

```powershell
cd backend
npm install
copy .env.example .env
```

Edita `backend/.env` y define `JWT_SECRET` con un valor largo y propio. Luego:

```powershell
npm run dev
```

La API queda en `http://localhost:3000`.

Variables de `.env`:
- `JWT_SECRET` (obligatoria): secreto para firmar los tokens. Si falta, el servidor no arranca.
- `JWT_EXPIRES_IN` (opcional, por defecto `1h`).
- `PORT` (opcional, por defecto `3000`).
- `DATABASE_PATH` (opcional, por defecto `./data/foliante.db`).

### Datos de demostracion

Para cargar usuarios y libros de ejemplo, deten el backend antes de ejecutar el comando (recomendado para evitar bloqueos de SQLite):

```powershell
cd backend
npm run seed
```

Usuarios: `demo1@example.com` y `demo2@example.com`, contraseña `clave-demo-1234`. Ver `backend/SEED.md`.

## Frontend

En otra terminal, con el backend corriendo:

```powershell
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. El frontend llama a `/api` a traves del proxy de Vite, por lo que no necesita CORS. El build de produccion agrega una Content-Security-Policy.

## Pruebas

Pruebas de extremo a extremo en `tests/e2e` (Selenium WebDriver con el runner integrado de Node). Requieren el backend y el frontend encendidos y la base sembrada.

```powershell
cd tests/e2e
npm install
npm test
```

Para generar el reporte HTML con las capturas de cada caso:

```powershell
npm run report
```

El reporte queda en `tests/e2e/evidencias/reporte.html`. Instrucciones detalladas en `tests/e2e/README.md`.

## Cambios de esquema

La base de datos se crea al arrancar. Si cambia el esquema, `CREATE TABLE IF NOT EXISTS` no altera tablas existentes, asi que hay que borrar `backend/data/foliante.db` y arrancar de nuevo. Esto borra todos los datos locales.

## Endpoints

| Metodo | Ruta | Descripcion | Auth |
|---|---|---|---|
| GET | `/api/health` | Estado del servidor | No |
| POST | `/api/auth/register` | Registrar usuario | No |
| POST | `/api/auth/login` | Iniciar sesion, devuelve `token` | No |
| GET | `/api/books` | Listar libros del usuario | Si |
| POST | `/api/books` | Crear libro | Si |
| GET | `/api/books/:id` | Obtener libro | Si |
| PUT | `/api/books/:id` | Actualizar libro | Si |
| DELETE | `/api/books/:id` | Borrar libro | Si |
| GET | `/api/books/stats/finished-by-month` | Libros terminados por mes | Si |

Autenticacion: enviar `Authorization: Bearer <token>`. Los errores siguen el formato `{ "errors": ["mensaje"] }`.

`GET /api/books` acepta los filtros `status`, `favorite`, `search` y `sort`.

## Flujo de ramas

- Ramas base: `main` y `dev`.
- Cada `feature/` o `hotfix/` nace de `dev` y se integra a `dev` mediante un PR.
- Los cambios llegan a `main` desde `dev` con un merge commit.

## Limitaciones conocidas

- El JWT se guarda en localStorage y no tiene revocacion: al cerrar sesion solo se borra del navegador.
- Si la sesion expira al guardar desde un formulario, la app redirige a `/login` sin mostrar el aviso en esa pantalla.
