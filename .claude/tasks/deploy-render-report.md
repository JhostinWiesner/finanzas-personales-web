# Informe de implementación: Despliegue en Render y arranque en frío

| Campo | Valor |
|-------|-------|
| Slug | `deploy-render` |
| Rama | `feature/front-deploy-render` |
| Fecha de inicio | 2026-12-07 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `api` | `api/axiosClient.js` | ping e interceptores del calentamiento |
| `ErrorAlert`, `CurrencyAutocomplete` | `components/` | muestran el mensaje de arranque sin cambios |
| `basename` y redirección del 401 | `router.jsx`, `axiosClient.js` | ya usan `BASE_URL` |

### Se extiende

| Elemento | Ubicación | Cambio |
|----------|-----------|--------|
| `useFetch` | `hooks/` | repite la carga que falló mientras el servidor despertaba |
| `getErrorMessage` | `utils/apiError.js` | mensaje de arranque |
| `AuthLayout`, `AppLayout` | `layouts/` | aviso |

### Se crea nuevo

| Elemento | Motivo |
|----------|--------|
| `api/serverWake.js` | no había estado compartido entre interceptores y React |
| `useServerWake`, `ServerWakeNotice` | no había aviso con estos estados |

### Contradicciones e impacto en el plan

- Ninguna.

## 2. Bitácora

| Tarea | Commit | Verificación | Desviaciones |
|-------|--------|--------------|--------------|
| T01 | `b68450d` | lint, build y `dist/index.html` con y sin `BASE_PATH` | Ninguna |
| T02 | `33e08fe` | lint y build | Ninguna |
| T03 | `d0b886f` | lint, build y registro en navegador | Ninguna |
| T04 | `caaed72` | lint, build y plan §12 pasos 3 a 12 | Ninguna |
| T05 | `b5bc85d` | lint, build y lectura del README | Ninguna |
| T06 | — | parcial: faltan los pasos en Render | Pendiente |

## 3. Resultado

Recorridos en Edge sin interfaz (`playwright-core`, instalado fuera del repositorio) contra el backend real en `dev`. El servidor dormido se simuló cortando, reteniendo o respondiendo 503 en el navegador; los tiempos largos, con el reloj simulado. Además se probó con el backend apagado y encendido de verdad (se recuperó solo a los 33 s).

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings |
| `npm run build` | OK, también con las variables de Render (queda el aviso previo de tamaño del bundle) |
| Plan §12, pasos 1 a 12 y 16 | OK |
| USER, ADMIN y `sin.permisos` con el backend encendido | OK, sin aviso |
| Petición retenida más de 60 s | OK: el ping se corta y se reintenta; al liberarse, carga |
| 375 y 1280 px, claro y oscuro | OK, sin desbordes |
| Plan §12, pasos 13 a 15 y 17 (Render) | **Pendiente** |
| Comportamiento de Render mientras despierta | **Pendiente de observar**: ¿retiene la petición, responde 502/503 u otra cosa? |

## 4. Trazabilidad final

| HU / RN | Dónde | Paso de verificación |
|---------|-------|----------------------|
| HU-01 | `vite.config.js`, `.nvmrc`, `README.md` | §12 1, 2, 16 (13 a 15 y 17 pendientes) |
| HU-02 | `serverWake.js`, `useServerWake`, `ServerWakeNotice`, `useFetch`, `apiError` | §12 3 a 12 |
| RN-01 a RN-05 | `serverWake.js`, `apiError.js` | §12 3, 8, 9, 11 |

## 5. Hallazgos y pendientes

- Una carga que falló durante un ciclo conserva el texto «todavía está arrancando» aunque después el aviso pase a «no respondió». Se actualiza al reintentar.
- Mientras el servidor responde con error (no cuando retiene la petición) se ven a la vez el aviso informativo y el error rojo de la carga con «Reintentar». Cumple CA-07 y CA-10.
- En `npm run dev`, `StrictMode` duplica las cargas; el calentamiento no se duplica.
- Pendiente de la persona: PR a `dev` y a `main`, crear el Static Site y las variables del backend.

## 6. Cambios en la memoria

- `architecture.md`: `serverWake.js`, `useServerWake`, mensaje de arranque y secciones «Arranque en frío» y «Despliegue».
