# Documentación de Forge Gym

Registro de los procesos implementados. Se actualiza cuando se pide documentar el avance.

## Arquitectura

El proyecto está separado en dos aplicaciones:

| Parte | Carpeta | Tecnología | Dirección local |
| --- | --- | --- | --- |
| Frontend | `frontend` | Next.js (App Router), React, Bootstrap, Axios | http://localhost:3000 |
| Backend | `backend` | Node.js, Express, MVC, clases, MySQL (`mysql2/promise`) | http://localhost:4000 |

El frontend consume el API con Axios (`frontend/src/services/api.js`). La base es `http://localhost:4000/api` y las peticiones envían cookies (`withCredentials: true`).

Para arrancar:

```powershell
cd frontend
npm run dev
```

```powershell
cd backend
npm run dev
```

La configuración del API está en `backend/.env`. El ejemplo sin secretos está en `backend/.env.example`.

## Base de datos

- Host: `forgegym.run.place`
- Puerto: `3407`
- Base: `forge_gym`
- Usuario: `user_forge_gym`

La contraseña y `JWT_SECRET` viven solo en `backend/.env`. No se documentan aquí.

El registro de usuarios usa la tabla `usuarios` y estos catálogos:

| Tabla | Uso en el registro |
| --- | --- |
| `perfiles` | El alta pública siempre usa `1` (Cliente) |
| `estados_usuarios` | El alta pública siempre usa `2` (Activo) |
| `generos` | Se completa después |
| `tipos_identificacion` | Se completa después |
| `grupos_sanguineos` | Se completa después |

`contratos` y `facturas` apuntan a `usuarios`, pero todavía no participan en el registro ni en el login.

### Columnas que el alta inicial deja vacías

La tabla exigía identificación y género. El formulario no los pide, así que esas columnas pasaron a ser opcionales:

```sql
ALTER TABLE usuarios
  MODIFY id_tipo_identificacion INT NULL,
  MODIFY numero_identificacion VARCHAR(15) NULL,
  MODIFY id_genero INT NULL;
```

El script está en `backend/sql/001_registro_parcial.sql`.

## Proceso: registro

El visitante llena solo estos datos:

- Nombre completo (nombre y al menos un apellido)
- Correo electrónico
- Celular colombiano de 10 dígitos
- Contraseña y confirmación
- Aceptación de términos y política de datos

La aceptación se exige para enviar el formulario. No se guarda en la base.

Flujo:

1. El formulario en `frontend/src/components/Account.js` llama a `registerAccount` (`frontend/src/services/auth.js`).
2. `POST /api/auth/register` pasa por `validateRegister`.
3. Ese middleware descarta cualquier `id_perfil` o `id_estado` enviado por el cliente y deja en el cuerpo solo nombre, correo, celular y contraseña.
4. `AuthController.register` hashea la contraseña y `Usuario.create` inserta la fila.
5. La respuesta es `201` con los datos públicos del usuario. No abre sesión.
6. La pantalla cambia a **Iniciar sesión** y deja el correo escrito.

Valores fijos del alta:

| Campo | Valor |
| --- | --- |
| `id_perfil` | `1` (Cliente) |
| `id_estado` | `2` (Activo) |
| `id_tipo_identificacion` | `NULL` |
| `numero_identificacion` | `NULL` |
| `id_genero` | `NULL` |

Errores habituales: `400` si los datos no cumplen las reglas, `409` si el correo ya existe.

## Proceso: contraseña

La columna `password` es `varchar(64)`. Se usa **bcrypt** con 12 rondas (`backend/services/PasswordService.js`). El hash ocupa 60 caracteres y empieza por `$2b$`.

La clave en claro no se guarda ni se devuelve. En el login se compara con `bcrypt.compare`. La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número.

## Proceso: login y sesión

1. `POST /api/auth/login` busca el correo y compara la contraseña.
2. Si el correo no existe o la clave no coincide, responde `401` con el mensaje genérico «Correo o contraseña incorrectos.»
3. Si la clave es correcta pero `id_estado` no es Activo, responde `403`.
4. Si todo es válido, firma un JWT de 8 horas con `id_usuario` e `id_perfil`.
5. El token se guarda en la cookie `forge_session` (`httpOnly`, `SameSite=Lax`). En producción la cookie va con `Secure`.
6. `GET /api/auth/me` lee esa cookie. Si falta, expiró o la cuenta ya no está activa, responde `401`.
7. `POST /api/auth/logout` borra la cookie.

Al cargar la página, `AuthContext` llama a `/auth/me` y reparte el usuario entre la cabecera, la sección de cuenta y el carrito. Cerrar sesión desde la cabecera o desde la cuenta usa el mismo `logout`.

Límite actual: el JWT no se guarda en MySQL. Una copia del token hecha antes de cerrar sesión sigue siendo válida hasta que pasen las 8 horas.

## Rutas del API

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Estado del API y de MySQL |
| `POST` | `/api/auth/register` | No | Crea el usuario |
| `POST` | `/api/auth/login` | La crea | Abre la sesión |
| `GET` | `/api/auth/me` | Sí | Devuelve el usuario de la cookie |
| `POST` | `/api/auth/logout` | La borra | Cierra la sesión |

## Piezas principales

Backend:

- `backend/app.js` — Express, CORS con credenciales y cookies
- `backend/config/database.js` — pool de MySQL
- `backend/config/auth.js` — perfil Cliente, estado Activo y cookie
- `backend/models/Usuario.js` — alta y consulta
- `backend/controllers/AuthController.js` — registro, login, sesión y salida
- `backend/middlewares/validateAuth.js` — reglas del formulario
- `backend/middlewares/authenticate.js` — protege rutas con la cookie
- `backend/routes/auth.js` — rutas `/api/auth`

Frontend:

- `frontend/src/services/api.js` — Axios
- `frontend/src/services/auth.js` — llamadas de cuenta
- `frontend/src/context/AuthContext.js` — usuario en toda la página
- `frontend/src/components/Account.js` — formularios
- `frontend/src/components/SiteHeader.js` — ingreso o nombre de la sesión

## Fuera de este alcance

El carrito sigue en el navegador. El pago no se cobra ni se guarda. Completar identificación, género y el resto del perfil todavía no tiene pantalla ni endpoint.
