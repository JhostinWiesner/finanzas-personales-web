# Tasks: Despliegue en Render y arranque en frío

| Campo | Valor |
|-------|-------|
| Slug | `deploy-render` |
| Plan | [`plan/deploy-render.md`](../plan/deploy-render.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-deploy-render` |
| Estado | En progreso (falta T06: pasos en Render) |
| Bloqueos externos | T06: los pasos 13 a 15 y 17 del plan necesitan el Static Site creado en Render y el PR a `main` (los hace la persona). |

## Progreso

- [x] T01 — Base configurable y versión de Node
- [x] T02 — Módulo de calentamiento y mensaje de arranque
- [x] T03 — Hook `useServerWake` y recarga automática en `useFetch`
- [x] T04 — Aviso en login, registro y app
- [x] T05 — Documentación y memoria [P]
- [ ] T06 — Verificación final
- [x] T07 — Cargas en espera y envíos sin tono de error (C-10)

---

## T01 — Base configurable y versión de Node

**Cubre:** §11 `vite.config.js` y `.nvmrc`; CA-01
**Depende de:** —

**Archivos**

- `[modificar]` `vite.config.js`
- `[nuevo]` `.nvmrc`

**Cambios**

- `base: process.env.BASE_PATH || '/finanzas-personales-front/'`, con `import process from 'node:process'`; actualizar el comentario.
- `.nvmrc` con `22`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Sin variables, `dist/index.html` usa `/finanzas-personales-front/`; con `BASE_PATH=/` (PowerShell), usa `/` (plan §12 pasos 1 y 2).

**Commit:** `build(deploy-render): read base path from BASE_PATH and pin Node 22 (deploy-render T01)`

---

## T02 — Módulo de calentamiento y mensaje de arranque

**Cubre:** §4, §9; CA-06, CA-09, CA-10, CA-12, CA-14, RN-01, RN-02, RN-03, RN-05
**Depende de:** —

**Archivos**

- `[nuevo]` `src/api/serverWake.js`
- `[modificar]` `src/utils/apiError.js`

**Cambios**

- Estado, reintentos, temporizadores, interceptores y exports de la tabla del plan §4; todo apagado si `VITE_SERVER_WAKE` no es `'true'`.
- `getErrorMessage` devuelve el mensaje de arranque si `error.failedWhileWaking`.

**Validación**

- `npm run lint` y `npm run build` en verde. El módulo se ve en pantalla desde T03 y T04.

**Commit:** `feat(deploy-render): add server wake-up module (deploy-render T02)`

---

## T03 — Hook `useServerWake` y recarga automática en `useFetch`

**Cubre:** §5, §7; CA-06, CA-13
**Depende de:** T02

**Archivos**

- `[nuevo]` `src/hooks/useServerWake.js`
- `[modificar]` `src/hooks/useFetch.js`

**Cambios**

- `useServerWake()` → `{ status, retry }` con `useSyncExternalStore`; llama `ensureServerAwake()` al montar.
- `useFetch`: si el error vigente trae `failedWhileWaking`, registra `onServerReady(reload)` y lo limpia.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (calentamiento activo, plan §12): abrir `/register` con el servidor sin responder → mensaje de arranque en la lista de monedas; al responder, la lista se carga sola y lo escrito sigue (CA-10, CA-13).

**Commit:** `feat(deploy-render): retry failed loads once the server responds (deploy-render T03)`

---

## T04 — Aviso en login, registro y app

**Cubre:** §6, §11 aviso; CA-07, CA-08, CA-09, CA-11
**Depende de:** T03

**Archivos**

- `[nuevo]` `src/components/ServerWakeNotice.jsx`
- `[modificar]` `src/layouts/AuthLayout.jsx`
- `[modificar]` `src/layouts/AppLayout.jsx`

**Cambios**

- Componente con `status`, `waitingText`, `onRetry` y región `role="status"` siempre montada.
- Cada layout usa `useServerWake()` y pasa su texto de CA-07.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: plan §12 pasos 3 a 11.

**Commit:** `feat(deploy-render): show cold start notice in auth and app layouts (deploy-render T04)`

---

## T05 — Documentación y memoria [P]

**Cubre:** §11 documentación, §13 memoria; CA-05
**Depende de:** —

**Archivos**

- `[modificar]` `README.md`
- `[modificar]` `.env.example`
- `[modificar]` `.claude/memory/architecture.md`

**Cambios**

- README: Render Static Site (con la tabla del plan §11), Tomcat como alternativa y `.nvmrc`.
- `.env.example`: `VITE_SERVER_WAKE` comentada.
- `architecture.md`: módulo, mensaje de arranque, hook, recarga automática y despliegue.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Leer el README: variables, comandos, reescritura y CORS del backend (CA-05).

**Commit:** `docs(deploy-render): document Render deployment and server wake-up (deploy-render T05)`

---

## T06 — Verificación final

**Cubre:** todo el feature

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [x] Recorrido del plan §12, pasos 1 a 12 y 16, contra el backend real.
- [x] Recorrido con USER, ADMIN y `sin.permisos` con el calentamiento activo: sin aviso con el backend encendido.
- [x] Requisito de calidad 8 en el aviso: 375 y 1280 px, tema claro y oscuro.
- [ ] Plan §12 pasos 13 a 15 y 17 en Render; anotar en el informe qué hace Render mientras despierta.
- [x] Toda HU y RN de la spec está cubierta.
- [ ] Estados actualizados: spec, plan y tasks → `Implementado`.

**Commit:** `chore(deploy-render): verify feature (deploy-render T06)`

---

## T07 — Cargas en espera y envíos sin tono de error (C-10)

**Cubre:** CA-10, CA-13, RN-03; plan §4, §5, §9
**Depende de:** T04

**Archivos**

- `[modificar]` `src/api/serverWake.js`, `src/hooks/useFetch.js`, `src/utils/apiError.js`
- `[modificar]` `src/context/NotificationProvider.jsx`, `src/components/FormDialog.jsx`
- `[modificar]` `src/pages/auth/LoginPage.jsx`, `src/pages/auth/RegisterPage.jsx`
- `[modificar]` `src/pages/profile/components/{CurrencyChoiceCard,PasswordForm,ProfileDataForm}.jsx`
- `[modificar]` `.claude/memory/architecture.md`

**Cambios**

- `useFetch`: cargando y sin error mientras la carga marcada espera al servidor.
- `serverWake`: al rendirse, los errores marcados vuelven a su mensaje habitual.
- `getMessageSeverity` y su uso en notificaciones y `Alert` de formulario.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: con el servidor sin responder, ninguna pantalla muestra error de carga; login y un diálogo de crear muestran el aviso en `warning`; al rendirse o fuera del arranque, los errores salen como siempre.

**Commit:** `fix(deploy-render): keep loads pending and soften submit errors while waking (deploy-render T07)`
