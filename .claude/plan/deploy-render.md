# Plan: Despliegue en Render y arranque en frío

| Campo | Valor |
|-------|-------|
| Slug | `deploy-render` |
| Spec | [`specs/deploy-render.md`](../specs/deploy-render.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-deploy-render` |
| Estado | Implementado |
| Última actualización | 2026-12-07 |

## 1. Resumen y trazabilidad

El despliegue es configuración: `base` por variable, Static Site en Render y documentación. El arranque en frío vive en un módulo único, `api/serverWake.js`: guarda el estado del calentamiento fuera de React, observa las peticiones con sus propios interceptores y marca los errores ocurridos mientras el servidor despertaba. Con esa marca, `apiError` elige el mensaje y `useFetch` repite la carga. Ninguna página cambia.

| HU | Dónde | Componentes | Endpoints |
|----|-------|-------------|-----------|
| HU-01 | `vite.config.js`, Render, `README.md` | — | — |
| HU-02 | `AuthLayout`, `AppLayout`, `api/serverWake.js`, `useServerWake`, `useFetch`, `apiError` | `ServerWakeNotice` | E1 |

| Criterios | Cubiertos por |
|-----------|---------------|
| CA-01 | `vite.config.js` |
| CA-02 a CA-04 | Configuración de Render (§11) |
| CA-05 | `README.md` |
| CA-06, CA-09, CA-14 | `api/serverWake.js` |
| CA-07, CA-08, CA-11 | `ServerWakeNotice` |
| CA-10 | `api/serverWake.js` (marca), `hooks/useFetch.js` (cargas) y `utils/apiError.js` (mensaje y severidad de los envíos) |
| CA-12 | `VITE_SERVER_WAKE` |
| CA-13 | `hooks/useFetch.js` |

## 2. Rutas y navegación

No cambian `router.jsx` ni `navItems.js`: `basename` ya sale de `import.meta.env.BASE_URL`.

## 3. Endpoints consumidos

| # | Verbo y ruta | Request | Response | Éxito | Errores |
|---|--------------|---------|----------|-------|---------|
| E1 | `GET /public/currencies` (público, ya usado por `auth`) | — | `{ code, name, symbol }[]`; el calentamiento ignora el cuerpo | 200 | 502, 503, 504, red o más de 60 s: se reintenta |

El backend no cambia. Solo se configuran en Render `CORS_ALLOWED_ORIGINS` y `APP_WEB_URL`.

## 4. Servicios

Ningún archivo de `services/` cambia. El calentamiento llama `api.get('/public/currencies', { timeout: 60000 })` desde `api/serverWake.js`: es infraestructura, no datos de una pantalla.

### `api/serverWake.js` (nuevo)

| Export | Qué hace |
|--------|----------|
| `subscribeServerWake(listener)` → `unsubscribe` | Avisa cada cambio de estado. |
| `getServerWakeStatus()` → `'up' \| 'checking' \| 'waking' \| 'ready' \| 'failed'` | Estado actual. |
| `ensureServerAwake()` | Inicia un ciclo solo si está activado, no hay uno en curso, el estado no es `failed` y nunca hubo respuesta o pasaron 15 min desde la última. |
| `retryServerWake()` | Botón «Reintentar»: inicia un ciclo nuevo. |
| `onServerReady(callback)` → `unsubscribe` | Ejecuta `callback` una vez cuando el servidor responde (en un microtask si ya respondió). |

| Estado | Significa | Pasa a |
|--------|-----------|--------|
| `up` | Nada que mostrar (inicial). | `checking` con `ensureServerAwake()` |
| `checking` | Ciclo en curso, menos de 3 s. | `up` si responde; `waking` a los 3 s |
| `waking` | Ciclo en curso, aviso visible. | `ready` si responde; `failed` a los 6 min |
| `ready` | «Listo», visible 4 s. | `up` |
| `failed` | Se rindió. | `checking` con «Reintentar»; `ready` si alguna petición responde |

Reglas del módulo:

- **Activación:** `import.meta.env.VITE_SERVER_WAKE === 'true'`. Apagado, no registra interceptores y el estado queda en `up` (CA-12, RN-05).
- **Reintentos:** esperas de 5, 10, 20 y luego 30 s tras cada fallo; un temporizador aparte corta a los 6 min.
- **Sin respuesta útil:** error sin `response` (red, CORS o timeout; no las canceladas) o estado 502, 503 o 504. Cualquier otra respuesta significa que el servidor está arriba.
- **Interceptor de request:** llama `ensureServerAwake()` (CA-14). El estado cambia a `checking` antes de lanzar el propio ping, así no hay recursión.
- **Interceptor de response:** toda respuesta útil, del ping o de cualquier petición, anota la hora y termina el ciclo. Un fallo sin respuesta útil durante `checking` o `waking` se marca con `error.failedWhileWaking = true`.
- Al rendirse (6 min), los errores marcados reciben además `wakeGaveUp = true`: vuelven a su mensaje habitual, pero siguen repitiéndose si «Reintentar» funciona.
- `hasWakeGivenUp()` → `true` en estado `failed`.
- Al terminar o reiniciar un ciclo se limpian sus temporizadores y se ignora el resultado de los pings anteriores.

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useServerWake` | nuevo | `useServerWake()` → `{ status, retry }` | `useSyncExternalStore` sobre el módulo y `ensureServerAwake()` al montar. Lo usan los dos layouts (CA-06). |
| `useFetch` | existente, se amplía | sin cambios | Si el error vigente trae `failedWhileWaking`, un `useEffect` registra `onServerReady(reload)` y lo limpia al desmontar o cambiar la petición (CA-13). Mientras el calentamiento no se rinda, devuelve `loading: true` y `error: null` (CA-10). |

`useFetch` es la única vía de carga de la app (no hay otros `useEffect` que pidan datos), así que CA-13 queda cubierto sin tocar páginas. Los envíos no pasan por él y no se repiten.

## 6. Componentes

**Reutilizables usados:** `Alert`, `LinearProgress`, `Button`, `Box` de MUI. `ErrorAlert` no cambia: toma el mensaje de `getErrorMessage`.

**Nuevo**

| Componente | Ubicación | Props | Por qué no basta uno existente |
|------------|-----------|-------|-------------------------------|
| `ServerWakeNotice` | `components/` | `status`, `waitingText`, `onRetry` | `ErrorAlert` solo muestra errores de carga; este aviso tiene tres estados y una región `role="status"`. |

Cada layout llama a `useServerWake()` y pasa los datos por props (el componente no lee el módulo).

**Cambios en layouts**

| Layout | Cambio |
|--------|--------|
| `AuthLayout` | El `Paper` queda dentro de un `Box` (`width: '100%'`, `maxWidth: 420`) con el aviso encima. El hook se llama antes del `return` de redirección (regla de hooks). |
| `AppLayout` | Aviso en `main`, entre el `Toolbar` espaciador y el `Outlet`. Actualizar su comentario («No llama al API»). |

## 7. Estado y flujo de datos

| Pieza | Estado | Después |
|-------|--------|---------|
| `api/serverWake.js` | estado, hora de la última respuesta, temporizadores (en memoria; al recargar la página se calienta de nuevo) | al responder: notifica a los suscriptores |
| Layouts | ninguno propio | muestran el aviso según `status` |
| `useFetch` | ninguno nuevo | `reload()` conserva `data` anterior; los formularios no se remontan, así que lo escrito se mantiene |

No se agrega contexto: el módulo es la fuente única y React lo lee con `useSyncExternalStore`.

## 8. Formularios

No hay formularios nuevos ni campos distintos.

## 9. Errores y estados

| Acción / carga | Situación | Cómo se ve |
|----------------|-----------|------------|
| Calentamiento | menos de 3 s | nada |
| Calentamiento | 3 s a 6 min | `Alert` `info` + `LinearProgress`, texto del layout (CA-07) |
| Calentamiento | responde tras mostrarse | `Alert` `success` 4 s (CA-08) |
| Calentamiento | 6 min sin respuesta | `Alert` `error` + «Reintentar» (CA-09) |
| Carga | fallo marcado, sin rendirse | estado de carga normal de la pantalla; no hay `ErrorAlert` |
| Carga | fallo marcado, tras rendirse | `ErrorAlert` habitual |
| Envío | fallo marcado | «El servidor todavía está arrancando. Intenta de nuevo en un momento.» con severidad `warning`, en el `Alert` del formulario o en la notificación |
| Cualquier petición | resto de errores | sin cambios |

En `apiError`, la marca se revisa antes que `error.response`. `getMessageSeverity(message, severity)` devuelve `warning` para el mensaje de arranque; lo usan `NotificationProvider`, `FormDialog` y los `Alert` de formulario, así las páginas no cambian su lógica de errores.

## 10. Permisos en la interfaz

Ninguno: el aviso es igual para anónimos y para cualquier rol.

## 11. Diseño y configuración

### Aviso

- Un `Box role="status"` **siempre montado** (para que el lector anuncie el cambio) y dentro el `Alert` con `role="none"` y `mb: 2`. Con `up` o `checking` queda vacío (CA-11).
- Severidades `info`, `success`, `error` del tema; cada una con su icono y texto. `LinearProgress` con `aria-label="Arrancando el servidor"`.
- Textos: los de CA-07 (uno por layout, pasado como `waitingText`), CA-08 y CA-09.

### `vite.config.js`

```js
import process from 'node:process';
// ...
base: process.env.BASE_PATH || '/finanzas-personales-front/',
```

El `import` evita el `no-undef` de ESLint sin cambiar su configuración. Actualizar el comentario del archivo.

### `.nvmrc` (nuevo, en la raíz)

Contiene `22`. Render, nvm y quien clone el repositorio toman de ahí la versión (Vite 8 pide 20.19+ o 22.12+). No se agrega `NODE_VERSION` en Render, que tendría prioridad sobre el archivo.

### Render (lo hace la persona)

| Ajuste | Valor |
|--------|-------|
| Tipo / nombre / rama | Static Site · `squared` · `main`, Auto-Deploy activado |
| Build command | `npm ci && npm run build` |
| Publish directory | `dist` |
| Variables | `BASE_PATH=/`, `VITE_API_URL=https://squared-api-t2hw.onrender.com/finanzas-personales/rest`, `VITE_SERVER_WAKE=true`. La versión de Node **no** se pone aquí: sale de `.nvmrc` |
| Redirects/Rewrites | `/*` → `/index.html`, tipo *Rewrite* |
| Backend (Web Service) | `CORS_ALLOWED_ORIGINS=https://squared.onrender.com`, `APP_WEB_URL=https://squared.onrender.com/` (o la URL que Render asigne) |

### Documentación

- `README.md` §Deployment (en inglés): subsección de Render con la tabla anterior y la de Tomcat como alternativa.
- `.env.example`: `VITE_SERVER_WAKE` comentada, apagada por defecto.
- `README.md`: mencionar `.nvmrc` donde ya se indica la versión de Node.

## 12. Verificación

Además de `npm run lint` y `npm run build`. Para probar el calentamiento en local se llama al backend sin el proxy de Vite, así «apagado» es un error de red como en Render. En PowerShell:

```powershell
$env:VITE_SERVER_WAKE='true'
$env:VITE_API_URL='http://localhost:8080/finanzas-personales/rest'
npm run dev
```

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | — | `npm run build` sin variables | `dist/index.html` usa `/finanzas-personales-front/` | CA-01 |
| 2 | — | Build con `$env:BASE_PATH='/'` | `dist/index.html` usa `/` | CA-01 |
| 3 | — | Calentamiento activo, backend encendido, abrir login | un `GET /public/currencies` extra, ningún aviso | CA-06, CA-07 |
| 4 | — | Backend apagado, abrir `/register`, escribir nombre y correo | aviso a los 3 s con el texto de formulario; lista de monedas con el mensaje de arranque | CA-07, CA-10 |
| 5 | — | Encender el backend | «Listo» 4 s; la lista de monedas se carga sola y lo escrito sigue | CA-08, CA-13 |
| 6 | — | Backend apagado, enviar el login | mensaje de arranque y botón disponible; el envío no se repite al encender | CA-10, CA-13 |
| 7 | `laura.perez` | Con sesión guardada y backend apagado, recargar `/accounts` | texto «tus datos aparecerán…»; al encender, las cuentas aparecen solas | CA-07, CA-13 |
| 8 | — | Dejar el backend apagado 6 min | reintentos a 5, 10, 20 y cada 30 s (pestaña Network); error con «Reintentar», que reinicia | CA-09 |
| 9 | `laura.perez` | Con la app cargada, adelantar 15 min el reloj del equipo, apagar el backend y navegar | vuelve el ciclo y el aviso | CA-14, RN-01 |
| 10 | — | Revisar el aviso en el árbol de accesibilidad | región `status`, sin `alert` | CA-11 |
| 11 | — | Quitar las variables, backend apagado | sin aviso; «No se pudo conectar con el servidor.» | CA-12 |
| 12 | — | Aviso en 375 y 1280 px, tema claro y oscuro | sin desbordes y legible | CA-07 |
| 13 | `laura.perez` | En Render: abrir el sitio, entrar, recargar `/transactions` y abrir `/savings-plans/<id>` directo | la ruta carga; sin errores de CORS | CA-02, CA-03, CA-04 |
| 14 | — | En Render tras 15 min sin tráfico, abrir el sitio | aviso real hasta que el backend responde | CA-07, CA-08 |
| 15 | cuenta inicial de producción | Panel MVC → «Ir a la aplicación web» | abre el sitio | CA-04 |
| 16 | — | Leer el README | pasos completos | CA-05 |
| 17 | — | Revisar el log de build de Render | usa Node 22, tomado de `.nvmrc` | CA-02 |

**En el informe** (`tasks/deploy-render-report.md`) se anota qué hizo Render en el paso 14 mientras despertaba: retuvo la petición, devolvió 502/503 u otra cosa.

En producción no hay cuentas semilla: los pasos 13 y 15 usan las cuentas reales de la instancia (la inicial `ADMIN` + `USER` del backend).

## 13. Riesgos y decisiones

**Decisiones**

- **Marca en el error** en vez de que `apiError` consulte el estado: el mensaje no cambia solo al volver a renderizar y `utils/` sigue sin depender del módulo.
- **Módulo con `useSyncExternalStore`**, no un Context: lo usan también los interceptores, que están fuera de React.
- **Interceptores propios en `serverWake.js`**: `axiosClient.js` no cambia y no hay import circular.
- **Sin `render.yaml`**: la spec pide configurar el panel y documentarlo.
- **`.nvmrc`**, no `NODE_VERSION` en el panel (queda versionado con el código) ni `engines` (un rango como `>=20.19` admite versiones que Vite 8 no soporta).

**Riesgos**

- No está comprobado cómo responde Render a una petición mientras despierta (retenerla, 502/503 sin CORS u otro código). Las tres primeras formas quedan cubiertas; si respondiera otra cosa, el paso 14 lo revela y habría que volver a la spec.
- Una petición que Render retenga y falle **después** de que el ping ya respondió no se marca ni se repite sola: queda el «Reintentar» normal.
- Sin conexión a internet, durante los primeros 6 min el mensaje dirá que el servidor está arrancando (consecuencia aceptada de CA-09 y CA-10).
- En Git Bash, `BASE_PATH=/` se convierte en una ruta de Windows: usar PowerShell para el paso 2.
- Publicar requiere un PR de `dev` a `main`, que hace la persona.

**Cambios a la memoria** (confirmados el 2026-12-07; se aplican al implementar)

- `architecture.md`: `api/serverWake.js` en la tabla de capas, el mensaje de arranque en la tabla de errores, `useServerWake`, la recarga automática de `useFetch` y el despliegue en Render con sus variables.
