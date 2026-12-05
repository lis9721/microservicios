# Backend de gestión de personal — microservicios, OAuth 2.0 y reportes en PDF

Evaluación individual · SENA · Tecnólogo en Análisis y Desarrollo de Software (Node.js) · Ficha 3406211

Backend en Node.js/Express con **tres microservicios** independientes que se consumen desde una app React Native (o Postman):

| Microservicio | Rama | Puerto local | Datos | Plataforma | Dirección pública |
|---|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | 3001 | esquema `authentication` | Render | https://srv-autenticacion-5hbt.onrender.com |
| Gestión de personal | `srv-gestion` | 3000 | esquema `personal_management` | Render | https://srv-gestion-dhws.onrender.com |
| Reportes (PDF) | `srv-reportes` | 3002 | sin base propia | Render | https://srv-reportes-wsfa.onrender.com |

> Complete las direcciones y la plataforma al desplegar. La rama `main` no se despliega.

## Arquitectura

```
 App React Native / Postman
        │  HTTPS + Authorization: Bearer <JWT>
        ├──────────────► srv-autenticacion ──► Supabase (schema authentication)
        │                    │   ├─ Google OAuth 2.0
        │                    │   ├─ Facebook OAuth 2.0
        │                    │   └─ EmailJS (correo de verificación)
        │                    └─ firma el JWT (HS256, JWT_SECRET compartido)
        ├──────────────► srv-gestion ───────► Supabase (schema personal_management)   [verifica el JWT]
        └──────────────► srv-reportes ──HTTPS──► srv-gestion  (reenvía el token)       [verifica el JWT]
                              └─ genera el PDF con pdfkit
```

- Cada servicio tiene su `package.json`, su `.env` y su `npm start`, y vive en su propia rama.
- Ningún servicio consulta las tablas de otro. Reportes obtiene los datos de gestión **por HTTPS** (`GET /api/usuarios/detalle`).
- Capas en cada servicio: `routes → middleware → controllers → services → repositories → models`.
- Errores en el mismo formato en los tres: `{ "error": "mensaje", "detalles": [] }`.

## Instalación local

Requisitos: Node.js ≥ 20.12 y un proyecto de Supabase (PostgreSQL).

1. **Base de datos.** En el SQL Editor de Supabase ejecute `parametrization/01_authentication.sql` y `parametrization/02_personal_management.sql` (crean los esquemas, las tablas y datos ficticios de ejemplo).
2. **Secreto compartido.** Genere un `JWT_SECRET` (el mismo en los tres servicios):
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. **Cada servicio** (en su rama): `cp .env.example .env`, complete los valores, `npm install` y `npm start`.
4. Verifique que cada uno responda en `GET /`.

## Despliegue

**Render** (un *Web Service* por microservicio): elija el repositorio y la rama del servicio, *Build Command* `npm install`, *Start Command* `npm start`. Para la base use el pooler de Supabase en modo *session* (puerto 5432).

**Vercel** (un proyecto por microservicio): en *Settings → Environments → Production → Branch Tracking* elija la rama del servicio y entregue el dominio de producción. Use el pooler en modo *transaction* (puerto 6543) y `DB_PREPARE=false`. El archivo `vercel.json` de cada rama enruta todo hacia `src/index.js`.

Después de desplegar: configure `PUBLIC_URL` (autenticación) y `GESTION_URL` (reportes) con las direcciones públicas, registre los *redirect URI* de Google y Facebook y cambie `APP_REDIRECT_URL` al enlace profundo de la app (`miapp://auth`) para la revisión.

## Variables de entorno

| Variable | Servicio(s) | Descripción |
|---|---|---|
| `PORT` / `SERVER_PORT` | todos | Puerto (la plataforma entrega `PORT`; `SERVER_PORT` solo para local) |
| `DATABASE_URL` | autenticación, gestión | Cadena del *pooler* de Supabase |
| `DB_PREPARE` | autenticación, gestión | `false` en Vercel (modo transaction) |
| `JWT_SECRET` | todos | Mismo valor en los tres: uno firma, los otros verifican |
| `JWT_EXPIRES_IN` | autenticación | Duración de la sesión (`1h`) |
| `PUBLIC_URL` | autenticación | Dirección pública del servicio (para los callbacks de OAuth) |
| `APP_REDIRECT_URL` | autenticación | Destino del callback con el código de un solo uso |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | autenticación | Credenciales de Google Cloud Console |
| `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` | autenticación | Credenciales de Meta for Developers |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | autenticación | EmailJS |
| `GESTION_URL`, `GESTION_TIMEOUT_MS`, `GESTION_REINTENTOS` | reportes | Dirección HTTPS de gestión, espera y reintentos |
| `CORS_ORIGIN` | todos | Orígenes permitidos (`*` o lista separada por comas) |

Los secretos solo viven en `.env` (local, ignorado por Git) y en el panel de la plataforma.

## Configuración de proveedores

**Google** (Google Cloud Console → APIs y servicios → Credenciales → ID de cliente OAuth, tipo *Aplicación web*): URI de redirección `{PUBLIC_URL}/api/auth/google/callback`. En la pantalla de consentimiento agregue su correo como usuario de prueba. Alcances: `openid email profile`.

**Facebook** (Meta for Developers → crear app → *Inicio de sesión con Facebook*): URI de redireccionamiento válido `{PUBLIC_URL}/api/auth/facebook/callback`. En modo desarrollo solo ingresan cuentas con un rol en la app. Permisos: `email`, `public_profile`.

**EmailJS**: conecte un servicio de correo (p. ej. Gmail) y cree una plantilla con *To Email* = `{{to_email}}` y variables `{{nombre}}`, `{{codigo}}`, `{{minutos}}`. En *Account → Security* active las peticiones de aplicaciones que no son un navegador. Plan gratuito: 200 envíos al mes.

**Flujo OAuth.** `GET /api/auth/google` (o `/facebook`) → proveedor → `…/callback` valida el `state` (guardado en la base de datos, un solo uso), crea o vincula la cuenta por correo y redirige a `APP_REDIRECT_URL?codigo=…` (vence en 5 min, un solo uso). El cliente llama `POST /api/auth/oauth/token` con ese código y recibe el JWT: **el JWT nunca viaja en la URL**. Si la persona cancela o el proveedor no entrega correo, se redirige con `?error=mensaje`.

## Endpoints

Todas las rutas protegidas exigen `Authorization: Bearer <token>`.

**srv-autenticacion**

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /api/auth/registro` | `correo`, `password`, `nombre` | 201 (envía el código; si el correo falla lo informa) · 400 · 409 |
| `POST /api/auth/verificar` | `correo`, `codigo` | 200 · 400 (inválido, usado, vencido o 5 intentos) |
| `POST /api/auth/reenviar-verificacion` | `correo` | 200 (anula el código anterior) · 502 si falla el correo |
| `POST /api/auth/login` | `correo`, `password` | 200 con token · 401 · 403 sin verificar |
| `GET /api/auth/google` · `/google/callback` | — | Redirección a Google y regreso con código |
| `GET /api/auth/facebook` · `/facebook/callback` | — | Redirección a Facebook y regreso con código |
| `POST /api/auth/oauth/token` | `codigo` | 200 con token · 401 |
| `GET /api/auth/oauth/resultado` | `codigo` | 200 muestra el código (prueba sin la app) |
| `GET /api/auth/perfil` | token | 200 datos de la cuenta, sin información sensible |

**srv-gestion** (todas con token)

| Recurso | Endpoints |
|---|---|
| Personas | `GET /api/usuarios` · `GET /api/usuarios/detalle` (todas, con teléfonos y perfiles) · `GET /api/usuarios/:id` · `POST` · `PUT /:id` · `DELETE /:id` (lógico) |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST` · `PUT /:id` · `DELETE /:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST` · `PUT /:id` · `DELETE /:id` (409 si tiene perfiles) |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET …/usuario/:usuarioId` · `POST` (409 si repite red) · `PUT` y `DELETE …/:redSocialId/:usuarioId` |

**srv-reportes**: `GET /api/reportes/personas` → PDF (`Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`). 401 sin token · 502/503 en JSON si gestión no responde.

## Patrones de diseño (implementados en el código)

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Strategy | autenticación · `src/services/oauth/EstrategiaOAuth.js`, `GoogleStrategy.js`, `FacebookStrategy.js` | Cada proveedor OAuth tiene URLs, alcances y formato de perfil distintos | `OAuthService` trabaja contra una interfaz común; agregar un proveedor no modifica el flujo |
| Factory Method | autenticación · `src/patterns/EstrategiaFactory.js` · reportes · `src/patterns/GeneradorFactory.js` | Elegir la clase concreta según el proveedor o el tipo de reporte de la ruta | Centraliza la creación y rechaza tipos no soportados con 404 |
| Adapter | autenticación · método `adaptar()` de cada estrategia | Google y Facebook devuelven perfiles con campos diferentes | Se convierten a `{ proveedor, proveedorId, correo, nombre }` y el resto del servicio usa un solo formato |
| Observer | autenticación · `src/patterns/EventosCuenta.js` (suscrito en `authService.js`) | El registro no debe conocer cómo se envía el correo | El evento `cuenta.registrada` dispara el envío; si falla, el registro informa sin caerse |
| Singleton | autenticación y gestión · `src/config/database.js` | Evitar abrir un pool de conexiones por cada petición | Una sola instancia del cliente SQL compartida |
| Repository | autenticación y gestión · `src/repositories/*.js` | Aislar el SQL de la lógica de negocio | Los controladores y services no tienen SQL; todo con parámetros |
| Facade | reportes · `src/services/ReporteFacade.js` | El reporte exige varios pasos (consultar, elegir generador, dibujar) | `generarReporte()` los oculta tras un solo método |
| Decorator | reportes · `src/patterns/decoradores.js` | La llamada a gestión puede fallar o tardar (servicio gratuito dormido) | Se envuelve con reintentos y registro de tiempos sin modificar la función original |

## Paquete de npm para el PDF

Se usa **`pdfkit`**, declarado en `dependencies` de `srv-reportes/package.json`. Instalación: `npm install pdfkit`.

## Seguridad y calidad

- Contraseñas con `crypto.scrypt` y sal; códigos de verificación y de OAuth guardados solo como hash (HMAC), con vencimiento y un solo uso; máximo 5 intentos por código.
- Mismo mensaje `401` para correo inexistente o clave errada; `403` solo si la clave es correcta y la cuenta no está verificada.
- Todas las consultas SQL con parámetros; las respuestas nunca incluyen hashes, códigos ni secretos; el detalle de los errores solo se registra en el servidor.
- Validaciones en servidor (correo, contraseña, textos, fechas reales y no futuras, teléfonos, URLs, identificadores). La edad, el estado de la persona y la verificación de la cuenta nunca se toman de lo que envía el cliente.

## Contenido del repositorio

- Rama `main`: este `README.md`, `parametrization/` (scripts SQL), `postman/` (colección) y `docs/` (`evidencias/` y `reporte_ejemplo.pdf`).
- Ramas `srv-autenticacion`, `srv-gestion`, `srv-reportes`: solo el servicio (`package.json`, `.env.example`, `.gitignore`, `vercel.json`, `src/`).

## Pendiente antes de entregar

- [x] Direcciones públicas y plataforma en la tabla de arriba
- [x] Capturas en `docs/evidencias/` (sin secretos visibles)
- [x] `docs/reporte_ejemplo.pdf` descargado del sistema desplegado
- [x] Colección de Postman apuntando a las direcciones desplegadas
