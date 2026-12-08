# Spec: Despliegue en Render y arranque en frío (deploy-render)

| Campo | Valor |
|-------|-------|
| Slug | `deploy-render` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-12-07 |
| Fuentes | Backend `prod-deploy` (README §Deployment: plan Free de Render, 0,1 CPU, arranque medido de 259 s, primer login ~11 s); `vite.config.js`, `.env.production`, `src/api/axiosClient.js`, `src/utils/apiError.js`, `router/router.jsx`, `layouts/AuthLayout.jsx`, `layouts/AppLayout.jsx`, `pages/auth/LoginPage.jsx`, `RegisterPage.jsx`; `specs/auth.md`. |

## 1. Contexto y objetivo

El backend ya está en línea en Render (`https://squared-api-t2hw.onrender.com/finanzas-personales`), con PostgreSQL en Neon. Falta publicar el frontend y que funcione bien con una limitación del plan gratis: **el backend se duerme tras 15 minutos sin tráfico y tarda unos 4–5 minutos en despertar**.

Objetivos:

1. Publicar la SPA como **Render Static Site** (nombre `squared`) en la raíz (`/`), sin romper el despliegue actual en Tomcat bajo `/finanzas-personales-front/`.
2. Que las rutas internas sobrevivan a una recarga.
3. Que un visitante o el dueño entienda que el servidor está despertando, en lugar de ver un formulario que no responde o un error de conexión.

## 2. Actores y visibilidad

| Actor | Qué cambia |
|-------|------------|
| Visitante del portafolio | Abre la URL pública; si el backend dormía, ve el aviso de arranque mientras llena el login o el registro. |
| Persona con sesión guardada | Vuelve tras un rato; si el backend dormía, ve el aviso sobre la app mientras cargan los datos. |
| Desarrollo local y Tomcat | Sin cambios: `npm run dev` y el WAR siguen bajo `/finanzas-personales-front/`, sin calentamiento ni aviso (CA-12). |

## 3. Historias de usuario

### HU-01: Publicar la app en Render
Como dueño del proyecto quiero que cada cambio fusionado en `main` se publique solo.

**Criterios de aceptación**

- **CA-01** — Dado `vite.config.js`, cuando se compila, entonces `base` sale de la variable de entorno `BASE_PATH` y, si no viene, sigue siendo `/finanzas-personales-front/`. Router (`basename`) y el redireccionamiento del 401 ya usan `import.meta.env.BASE_URL`, así que no cambian.
- **CA-02** — Dado el Static Site `squared` de Render, conectado a `main` con despliegue automático y con las variables de entorno `BASE_PATH=/`, `VITE_API_URL=https://squared-api-t2hw.onrender.com/finanzas-personales/rest` y la que activa el calentamiento (CA-06; su nombre lo fija el plan), cuando se fusiona un PR en `main`, entonces corre `npm ci && npm run build` y publica un `dist/` que usa esa URL del API. (Vite da prioridad a las variables del entorno sobre `.env.production`, que se queda con la ruta relativa para Tomcat.)
- **CA-03** — Dada una ruta interna (`/transactions`, `/savings-plans/3`), cuando se recarga o se abre directo, entonces Render sirve `index.html` (regla *Rewrite* `/*` → `/index.html`) y React Router muestra la página.
- **CA-04** — Dado el backend, cuando el frontend queda publicado, entonces `CORS_ALLOWED_ORIGINS` del Web Service es el origen del Static Site (`https://squared.onrender.com`, sin ruta) y `APP_WEB_URL` su URL (`https://squared.onrender.com/`), de modo que el enlace «Ir a la aplicación web» del panel MVC funcione. Si `squared` está ocupado, se usa en ambas la URL que Render asigne. (Configuración en Render, no código.)
- **CA-05** — Dado el `README.md`, cuando se lee la sección Deployment, entonces explica Render Static Site (variables, comandos, despliegue automático desde `main`, regla de reescritura, variables CORS del backend) y conserva Tomcat como alternativa.

### HU-02: Saber que el servidor está despertando
Como visitante quiero saber que la app no está rota sino arrancando, y cuánto puede tardar.

**Criterios de aceptación**

- **CA-06** — Dado el calentamiento activado por su variable de entorno, cuando se monta `AuthLayout` (login y registro) o `AppLayout`, entonces se lanza una petición a un endpoint público y barato de la API (`GET /public/currencies`) sin esperar a que la persona haga nada, para que el backend empiece a despertar.
- **CA-07** — Dada esa petición, cuando pasan más de 3 segundos sin que el servidor responda, entonces aparece un aviso visible arriba del contenido (`Alert` de información con `LinearProgress` indeterminado). Si responde antes de 3 s, no aparece nada. El texto depende de la pantalla:
  - Login y registro: «El servidor estaba en reposo y está arrancando. Puede tardar hasta 5 minutos la primera vez; puedes ir llenando el formulario.»
  - Dentro de la app: «El servidor estaba en reposo y está arrancando. Puede tardar hasta 5 minutos la primera vez; tus datos aparecerán cuando responda.»
- **CA-08** — Dado el aviso, cuando el servidor responde (cualquier estado distinto de `502`, `503` o `504`), entonces cambia a «Listo, el servidor ya responde.» (`severity="success"`) y se oculta solo a los 4 segundos.
- **CA-09** — Dada la petición de calentamiento, cuando responde `502`, `503` o `504`, hay un error de red o pasan 60 s sin respuesta, entonces se reintenta tras 5 s, 10 s, 20 s y luego cada 30 s, con el aviso visible. A los 6 minutos del primer intento, el aviso pasa a error: «El servidor no respondió. Revisa tu conexión a internet e intenta de nuevo.», con el botón «Reintentar», que reinicia el ciclo.
- **CA-10** — Dado el servidor despertando (el calentamiento sigue sin respuesta y no se ha rendido), cuando una petición falla con `502`, `503`, `504` o error de red:
  - Si es una **carga de datos**, no se muestra `ErrorAlert`: la pantalla se queda en su estado de carga y el aviso explica la espera, porque CA-13 la vuelve a pedir sola.
  - Si es un **envío** (login, registro, crear, editar, eliminar y demás acciones), se muestra «El servidor todavía está arrancando. Intenta de nuevo en un momento.» con severidad `warning`, no `error`, y el botón que lo envió queda disponible.

  Fuera del arranque los errores se ven como siempre; si el calentamiento se rinde (CA-09), las cargas que esperaban muestran su error habitual.
- **CA-11** — Dado el aviso, cuando lo lee un lector de pantalla, entonces se anuncia con `role="status"` (no interrumpe) y el texto no depende solo del color.
- **CA-12** — Dado el desarrollo local o el despliegue en Tomcat (sin la variable de activación), cuando se usa la app, entonces no hay petición de calentamiento ni aviso, y los mensajes de error son los de siempre, aunque el backend esté apagado.
- **CA-13** — Dada una carga de datos que falló mientras el servidor despertaba (lista de monedas del registro, datos de una página), cuando el servidor responde, entonces se vuelve a pedir sola, sin que la persona pulse «Reintentar» y sin borrar lo escrito en los formularios. Los envíos (login, registro, crear, editar, eliminar) no se repiten solos.
- **CA-14** — Dada una pestaña abierta con 15 minutos o más sin respuestas del API, cuando la persona vuelve a usar la app, entonces se lanza otra vez el calentamiento, con el mismo aviso y las mismas reglas (CA-07 a CA-10 y CA-13).

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Hay como máximo un calentamiento en curso, compartido por los dos layouts. Se hace al cargar la app y solo se repite tras 15 minutos sin respuestas del API (CA-14) o con «Reintentar»; navegar entre páginas no lo repite. | C-02 |
| RN-02 | El calentamiento no usa `/actuator/health`: está fuera de `/rest/**` y su cadena de seguridad no tiene CORS. | backend `prod-deploy` |
| RN-03 | Los mensajes de error, incluido el de arranque, y su severidad (CA-10) se resuelven en `utils/apiError.js`. | `architecture.md` §Errores, C-03, C-10 |
| RN-04 | Ningún valor de despliegue (URLs, rutas) queda escrito en el código: sale de variables de entorno. | `conventions.md` |
| RN-05 | El calentamiento, su aviso y el mensaje de arranque solo existen donde la variable de entorno los activa (Render). | C-07 |

## 5. Datos que se muestran

Solo los mensajes de CA-07 a CA-10; no hay datos del dominio nuevos.

## 6. Pantallas y acciones

| Pieza | Cambio |
|-------|--------|
| `vite.config.js` | `base` desde `BASE_PATH`. |
| `components/ServerWakeNotice.jsx` (nuevo) | Aviso de CA-07 a CA-09, con el texto de cada layout. |
| Módulo de calentamiento (p. ej. `utils/serverWake.js` o un hook) | Petición con reintentos (RN-01) y señal de «servidor listo» para repetir las cargas fallidas (CA-13). |
| `layouts/AuthLayout.jsx`, `layouts/AppLayout.jsx` | Muestran el aviso. |
| `utils/apiError.js` | Mensaje de CA-10. |
| `README.md` | Sección Deployment (CA-05). |

## 7. Dependencias

- Backend `prod-deploy` desplegado en Render (hecho).
- Ningún paquete nuevo.

## 8. Fuera de alcance

- Dominio propio, cabeceras de seguridad del sitio estático y analítica.
- Mantener el backend despierto con pings programados (va contra el propósito del plan gratis).
- Cambiar de plataforma del backend.

## 9. Preguntas abiertas

Ninguna.

## 10. Clarificaciones

### Ronda 1 — 2026-12-07

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿Qué pasa con las cargas que fallaron cuando el servidor ya responde? | A) Recarga automática · B) «Reintentar» a mano · C) No pedir hasta que responda | A: se recupera sola sin perder lo escrito. | CA-13 |
| C-02 | ¿Y una pestaña abierta cuando el backend se vuelve a dormir? | A) Repetir tras 15 min · B) Aviso ante cualquier petición lenta · C) Solo al cargar | A: cubre el caso sin falsas alarmas por un login lento. | CA-14, RN-01 |
| C-03 | ¿Cuándo se muestra el mensaje de arranque en un error? | A) Solo si está despertando · B) Siempre ante 502/503/504/red · C) Solo login y registro | A: vale en toda pantalla y no engaña cuando el problema es otro. | CA-10, RN-03 |
| C-04 | ¿El aviso va también dentro de la app? (P-02) | A) Ambos, texto propio · B) Ambos, mismo texto · C) Solo login y registro | A: una sesión guardada también puede encontrar el backend dormido. | CA-07 |

### Ronda 2 — 2026-12-07

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-05 | ¿Nombre del Static Site? (P-01) | A) `squared` · B) `squared-app` · C) `squared-finanzas` | A: el más corto; si está ocupado se usa la URL que Render asigne. | CA-02, CA-04 |
| C-06 | ¿Despliegue automático o manual? (P-03) | A) Automático · B) Manual | A: a `main` solo se llega por PR. | HU-01, CA-02, CA-05 |
| C-07 | ¿El calentamiento va en todos los entornos? | A) Activarlo por variable · B) Siempre | A: local y Tomcat no se duermen y el aviso engañaría. | CA-06, CA-12, RN-05 |
| C-08 | ¿Corte de cada intento y duración del «Listo»? | A) 60 s y 4 s · B) Sin corte y 4 s | A: un intento colgado no detiene el ciclo. | CA-08, CA-09 |

### Ronda 3 — 2026-12-07

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-09 | ¿Texto del aviso tras 6 minutos? | A) Con revisión de red · B) «No se pudo conectar con el servidor.» | A: sugiere qué revisar. | CA-09 |

**Cambios aplicados a la spec**

- CA-06 a CA-10 y CA-12 precisados; nuevos CA-13 (recarga automática) y CA-14 (nuevo calentamiento tras 15 min).
- RN-01 y RN-03 ajustadas; nueva RN-05 (activación por variable).
- CA-02, CA-04 y CA-05: nombre `squared` y despliegue automático desde `main`.

**Cambios pendientes fuera de la spec** (confirmados el 2026-12-07; se aplican al implementar)

- `architecture.md`: mensaje de arranque en la tabla de errores, calentamiento y despliegue en Render.
- `.env.example` y `README.md`: la variable de activación.

### Ronda 4 — 2026-12-07

Ajuste pedido por la persona al ver la implementación.

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-10 | ¿Cómo se ve un fallo mientras el servidor despierta? | A) El mensaje de arranque como error en cargas y envíos · B) Las cargas siguen cargando y los envíos avisan sin tono de error | B: el aviso ya explica la espera y la carga se repite sola; un recuadro rojo hacía parecer que algo se rompió. Reemplaza la forma de mostrarlo de C-03, no cuándo aplica. | CA-10, RN-03 |
