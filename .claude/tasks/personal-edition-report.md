# Informe de implementación: Edición personal (personal-edition)

| Campo | Valor |
|-------|-------|
| Slug | `personal-edition` |
| Rama | `feature/front-personal-edition` |
| Fecha de inicio | 2026-12-05 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `ConfirmDialog`, `ErrorAlert`, `LoadingButton` | `components/` | confirmación de moneda y estados de la lista |
| `useFetch`, `useForm`, `useAuth`, `useNotification` | `hooks/` | carga, formulario, logout y avisos |
| `getPublicCurrencies` | `services/catalogService.js` | lista de monedas |
| `updateSettings`, `getMe` | `services/profileService.js` | perfil y moneda pendiente |
| `hasPermission` | `utils/authorities.js` | base de `isCurrencyPending` |
| `FormDialog` | `components/` | el 409 de invitar ya se muestra ahí |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `session`, `format`, `authorities`, `homeRoute` | `utils/` | moneda de la sesión y moneda pendiente |
| `MoneyText`, `MoneyField` | `components/` | moneda de la sesión |
| `ProtectedRoute` | `router/` | prop `requiresCurrency` |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `CurrencyAutocomplete` | `CatalogSelect` no permite buscar entre más de 100 opciones |
| `CurrencyChoiceCard` | no hay pantalla para elegir la moneda pendiente |

### Contradicciones entre el código, la memoria y el backend

- Las previstas en el plan §13 (montos siempre en COP en `conventions.md`, catálogos eliminados). Al empezar, el backend en ejecución ya sirve la lista nueva de monedas y responde 404 a programas, pero su semilla conserva los correos `@icesi.edu.co`.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `259bc02` | 4 | lint + build + Edge sin interfaz: cuenta USD muestra «US$» en inicio, cuentas, movimientos, deudas, campo de saldo y diálogo de eliminar abono; `laura.perez` sigue en «$ 316.000» y campo «$»; sin errores de consola | La cuenta USD se creó por API (el registro en pantalla se prueba en T03) |
| T02 | `b3b3ed8` | 3 | lint + build + Edge: ejes «500 k», «1,5 M» sin símbolo con cuentas USD y COP (1280 y 375 px); tooltips «US$ 1.500.000,50» y «$ 200.000»; sin errores de consola | Ninguna |
| T03 | `4f177ce` | 5 | lint + build + Edge: moneda vacía con su ayuda, sin programa; «dólar», «dolar estad» y «usd» filtran; sin moneda no hay POST; `ana…@gmail.com` con USD crea la cuenta y va a /login con el body de CA-05; sin lista, «Reintentar» y botón deshabilitado (petición bloqueada en el navegador); sin errores de consola | La búsqueda ignora tildes |
| T04 | `4c5b3c4` | 5 | lint + build + Edge: cuenta USD muestra «Moneda base: Dólar estadounidense (US$)» y la nota; `sin.permisos` ve el aviso y «Sin definir» sin nota; sin preferencias ni programa | Ninguna. Hallazgo en §5: aviso de React por `alignItems` en `ProfileSummary` (anterior a este feature) |
| T05 | `360f1ff` | 4 | lint + build + Edge con `admin@example.com` + rol `USER` asignado en el MVC: login llega a /profile; las 10 rutas de finanzas y ahorro vuelven a /profile; /categories abre; API 409 «Debes elegir tu moneda base…»; Laura abre sus rutas; `sin.permisos` → /forbidden; sin errores de consola | Ninguna |
| T06 | `f7fb713` | 2 | lint + build + Edge con la cuenta pendiente: sin elegir, error y sin PUT; diálogo con «Dólar estadounidense (US$)»; cancelar no envía; guardar → PUT `{"currencyCode":"USD"}`, aviso, token borrado, /login y al entrar llega a / en US$; segunda sesión con el token anterior → 409 en la tarjeta y sesión abierta; Laura y `sin.permisos` sin tarjeta; CA-16 revisado en código; sin errores de consola | Las dos pestañas se simularon con dos navegadores y el mismo token |
| T07 | `59c9777` | 1 | lint + build + Edge, plan «Viaje a Brasil» de Laura: ayuda visible; invitar cuenta USD → «Solo puedes invitar a personas con la misma moneda base del plan.»; invitar `sin.permisos` con rol `USER` y sin moneda → «La persona invitada todavía no ha elegido su moneda base.»; diálogo abierto; sin errores de consola | El botón se llama «Invitar» |
| T08 | `941e41f` | 8 | lint + build + Edge: ADMIN llega a /admin/account-types con solo «Tipos de cuenta» en Administración; /admin/currencies y /admin/academic-programs → 404; crear, editar y eliminar un tipo de cuenta; sin errores de consola | El CRUD se probó con `admin` aún con rol `USER`; el inicio y el menú, tras quitárselo |
| T09 | `cb85022` | 7 | lint + build + búsqueda: en README, AGENTS, CONTRIBUTING y skills solo quedan «Credits» y las filas históricas de estado; correos del README iguales a la semilla | Se ajustó también la fila de la guía de patrones en AGENTS.md (D-01) |
| T10 | `987b64b` | 4 | lint + build + búsqueda en `.claude/memory/` sin Icesi, universidad, programas ni `/admin/currencies` | Se actualizaron además las filas del backlog que describían catálogos borrados |
| fix | `861036d` | 1 | lint + build + Edge: /profile sin avisos en consola; resumen centrado desde `sm` | Fuera de las tareas, pedido por Jhostin: `alignItems` pasa a `sx` en `ProfileSummary` |
| T11 | (este commit) | — | ver §3 y §4 | Recorrido en varias pasadas; ver §5 |

Los hashes son los vigentes tras quitar la coautoría de los tres primeros commits del feature (el contenido no cambió).

## 3. Resultado

Backend reiniciado con la semilla nueva (2026-12-05), perfil `dev`.

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings |
| `npm run build` | OK (sigue el aviso previo de tamaño del bundle) |
| Recorrido con USER (COP y USD) | OK: registro (§12 1–5), montos en US$ en inicio, cuentas, movimientos, presupuestos, deudas, ahorro y diálogo; Laura en COP sin decimales; invitación pendiente de Mateo; ejes sin símbolo; perfil |
| Recorrido con ADMIN | OK: inicio en /admin/account-types, menú sin Monedas ni Programas, rutas borradas → 404, crear y eliminar un tipo de cuenta |
| Cuenta con moneda pendiente | OK: 11 rutas de finanzas y ahorro → /profile, /categories abre; validación, confirmación, cancelar, guardar, nuevo login y 409 con el token anterior |
| Recorrido con `sin.permisos` | OK: aviso, sin tarjeta, /accounts → /forbidden y API 403 |
| `camilo.inactivo` | «Credenciales inválidas.» |
| Errores del API en pantalla (400/403/404/409) | OK: correo mal formado bajo su campo; 403; deuda inexistente → «No encontramos este recurso»; correo repetido, tipo de cuenta en uso, moneda ya definida e invitaciones |
| Consola del navegador | Sin errores ni avisos de la app en el recorrido de rutas de Laura, la cuenta en USD y la cuenta pendiente (se descartó ruido de una extensión de Edge) |
| Diseño (requisito 8) | Sin desbordamiento horizontal a 375 y 1280 px en registro, perfil, tarjeta, diálogo, invitación y reportes; capturas a 375 px revisadas. Hover y foco no se revisaron a mano |
| Búsqueda en `src/` | Solo el respaldo `COP`, la regla de decimales y comentarios de `format`; sin funciones borradas |

## 4. Trazabilidad final

| HU / RN | Página / componente | Endpoint(s) | Paso de verificación (plan §12) |
|---------|---------------------|-------------|---------------------------------|
| HU-01, RN-01, RN-02 | `RegisterPage`, `CurrencyAutocomplete` | E1, E2 | 1–5 |
| HU-02, RN-03, RN-08 | `utils/session`, `utils/format`, `MoneyText`, `MoneyField`, gráficas | claim de E5 | 6–9 |
| HU-03, RN-04, RN-06, RN-10 | `ProfileSummary` | E3 | 10 |
| HU-04, RN-05, RN-09 | `ProtectedRoute`, `CurrencyChoiceCard` | E4, E6 | 11, 13, 14, 16 |
| HU-05, RN-07 | `InviteParticipantDialog` | E7 | 12, 15 |
| HU-06 | router, menú, documentación | — | 17, 18 |

CA-09 se vio con la cuenta pendiente; CA-16 se revisó en el código (solo el 401 cierra la sesión).

## 5. Hallazgos y pendientes

- **Método:** sin herramientas de navegador, los recorridos se hicieron con Edge sin interfaz y scripts temporales fuera del repositorio. Falta una mirada humana.
- **T11 en varias pasadas:** el script se detuvo tres veces (esperas y capturas de pantalla) y se retomó. Una lectura de ruta anterior a que React montara mostró «/ → /» en la cuenta pendiente; se repitió con otra cuenta pendiente y las rutas redirigieron.
- **Simulaciones:** la lista de monedas caída (paso 3) se hizo bloqueando la petición en el navegador; las dos pestañas (paso 14), con dos navegadores y el mismo token; parte de los datos de la cuenta en USD (paso 6 y 7) se creó por API.
- **Base de desarrollo:** quedó con cuentas y datos de prueba y con `admin@example.com` con rol `USER` y moneda COP; reiniciar el backend la restablece.
- **Pendiente fuera de este repositorio:** corregir en la spec del backend (§7) «el frontend la toma del perfil».
- **Pendiente antes del PR:** unir `feature/front-ux-forms` a `dev`.

## 6. Cambios en la memoria

- `prd.md`, `architecture.md`, `conventions.md` y `professor-s14-s16.md` (solo cabecera), en T10.
