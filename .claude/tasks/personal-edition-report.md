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
| T01 | `59d4fc1` | 4 | lint + build + Edge sin interfaz: cuenta USD muestra «US$» en inicio, cuentas, movimientos, deudas, campo de saldo y diálogo de eliminar abono; `laura.perez` sigue en «$ 316.000» y campo «$»; sin errores de consola | La cuenta USD se creó por API (el registro en pantalla se prueba en T03) |
| T02 | `d041af3` | 3 | lint + build + Edge: ejes «500 k», «1,5 M» sin símbolo con cuentas USD y COP (1280 y 375 px); tooltips «US$ 1.500.000,50» y «$ 200.000»; sin errores de consola | Ninguna |
| T03 | `7252815` | 5 | lint + build + Edge: moneda vacía con su ayuda, sin programa; «dólar», «dolar estad» y «usd» filtran; sin moneda no hay POST; `ana…@gmail.com` con USD crea la cuenta y va a /login con el body de CA-05; sin lista, «Reintentar» y botón deshabilitado (petición bloqueada en el navegador); sin errores de consola | La búsqueda ignora tildes |
| T04 | `94b9159` | 5 | lint + build + Edge: cuenta USD muestra «Moneda base: Dólar estadounidense (US$)» y la nota; `sin.permisos` ve el aviso y «Sin definir» sin nota; sin preferencias ni programa | Ninguna. Hallazgo en §5: aviso de React por `alignItems` en `ProfileSummary` (anterior a este feature) |
| T05 | `1748fb3` | 4 | lint + build + Edge con `admin@example.com` + rol `USER` asignado en el MVC: login llega a /profile; las 10 rutas de finanzas y ahorro vuelven a /profile; /categories abre; API 409 «Debes elegir tu moneda base…»; Laura abre sus rutas; `sin.permisos` → /forbidden; sin errores de consola | Ninguna |
| T06 | `28f455c` | 2 | lint + build + Edge con la cuenta pendiente: sin elegir, error y sin PUT; diálogo con «Dólar estadounidense (US$)»; cancelar no envía; guardar → PUT `{"currencyCode":"USD"}`, aviso, token borrado, /login y al entrar llega a / en US$; segunda sesión con el token anterior → 409 en la tarjeta y sesión abierta; Laura y `sin.permisos` sin tarjeta; CA-16 revisado en código; sin errores de consola | Las dos pestañas se simularon con dos navegadores y el mismo token |
| T07 | `866c9fb` | 1 | lint + build + Edge, plan «Viaje a Brasil» de Laura: ayuda visible; invitar cuenta USD → «Solo puedes invitar a personas con la misma moneda base del plan.»; invitar `sin.permisos` con rol `USER` y sin moneda → «La persona invitada todavía no ha elegido su moneda base.»; diálogo abierto; sin errores de consola | El botón se llama «Invitar» |
| T08 | `75377ba` | 8 | lint + build + Edge: ADMIN llega a /admin/account-types con solo «Tipos de cuenta» en Administración; /admin/currencies y /admin/academic-programs → 404; crear, editar y eliminar un tipo de cuenta; sin errores de consola | El CRUD se probó con `admin` aún con rol `USER`; el inicio y el menú, tras quitárselo |
| T09 | `df23919` | 7 | lint + build + búsqueda: en README, AGENTS, CONTRIBUTING y skills solo quedan «Credits» y las filas históricas de estado; correos del README iguales a la semilla | Se ajustó también la fila de la guía de patrones en AGENTS.md (D-01) |
| T10 | `6db7d9c` | 4 | lint + build + búsqueda en `.claude/memory/` sin Icesi, universidad, programas ni `/admin/currencies` | Se actualizaron además las filas del backlog que describían catálogos borrados |

## 5. Hallazgos y pendientes

- **Pendiente T11:** verificación final sobre una base recién iniciada. La base usada en T01–T10 quedó con cuentas de prueba, `admin@example.com` con moneda USD (sin rol `USER`) y datos creados en los recorridos.
- **Método de los recorridos:** sin herramientas de navegador, se hicieron con Edge sin interfaz controlado por scripts temporales (fuera del repositorio). Falta una mirada humana.
- **Anterior a este feature:** aviso de React en consola por la prop `alignItems` en `Stack` de `ProfileSummary` (MUI 9 espera `sx`). No se corrigió.
- **Backend:** durante la implementación el backend cambió de semilla (pasó de `@icesi.edu.co` a `@example.com`) y estuvo caído unos minutos.
