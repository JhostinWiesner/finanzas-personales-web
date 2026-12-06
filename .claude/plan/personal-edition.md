# Plan: Edición personal (personal-edition)

| Campo | Valor |
|-------|-------|
| Slug | `personal-edition` |
| Spec | [`specs/personal-edition.md`](../specs/personal-edition.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-personal-edition` |
| Estado | Implementado |
| Última actualización | 2026-12-05 |

## 1. Resumen y trazabilidad

La moneda de la sesión se lee del claim `currency` en `utils/session.js` y pasa a ser el valor por defecto de `utils/format`, así las ~30 pantallas que muestran montos cambian sin tocarlas. La moneda pendiente es una regla pura (`isCurrencyPending`) que usan `ProtectedRoute` y `getHomeRoute`. Un `CurrencyAutocomplete` compartido sirve al registro y al perfil. El resto es borrar programas, administración de monedas y textos de la universidad. Sin dependencias nuevas.

| HU | Página | Componentes / módulos | Endpoints |
|----|--------|-----------------------|-----------|
| HU-01 | `RegisterPage` | `RegisterFields`, `CurrencyAutocomplete`, `LoadingButton` | E1, E2 |
| HU-02 | Todas las que muestran montos | `utils/session`, `utils/format`, `MoneyText`, `MoneyField`, gráficas | E5 (claim) |
| HU-03 | `ProfilePage` | `ProfileSummary` | E3 |
| HU-04 | `ProfilePage`, rutas de finanzas y ahorro | `CurrencyChoiceCard`, `CurrencyAutocomplete`, `ConfirmDialog`, `ProtectedRoute`, `isCurrencyPending`, `getHomeRoute` | E2, E3, E4, E6 |
| HU-05 | `SavingsPlanDetailPage` | `InviteParticipantDialog` | E7 |
| HU-06 | `router`, menú, `README`, `.claude` | borrados de §6 | — |

## 2. Rutas y navegación

| Ruta | Página | Wrapper | Cambio en menú (`navItems.js`) |
|------|--------|---------|--------------------------------|
| `/`, `/accounts`, `/transactions`, `/recurring`, `/budgets`, `/debts`, `/debts/:debtId`, `/reports` | sin cambio | `permissions={[FINANCE_READ]} requiresCurrency` | sin cambio |
| `/savings-plans/**` | sin cambio | `permissions={[SAVINGS_MANAGE]} requiresCurrency` | sin cambio |
| `/categories` | sin cambio | sin cambio (sin guarda, RN-09) | sin cambio |
| `/profile` | `ProfilePage` | solo sesión | sin cambio |
| `/admin/account-types` | `AccountTypesPage` | `roles={[ADMIN]}` | queda como único ítem de «Administración» |
| `/admin/currencies`, `/admin/academic-programs` | **se eliminan** (caen en `*`) | — | se quitan «Monedas» y «Programas» (y los iconos `PaidIcon`, `SchoolIcon`) |

**`ProtectedRoute`** gana la prop `requiresCurrency` (`false`). Orden: sin sesión → `/login`; sin rol o permiso → `/forbidden`; con `requiresCurrency` y `isCurrencyPending(user)` → `<Navigate to="/profile" replace />`; si no, `<Outlet />`.

**`getHomeRoute`**: `isCurrencyPending(user)` → `/profile`; `FINANCE_READ` → `/`; ADMIN → `/admin/account-types`; si no, `/profile`. `AuthLayout` y `ErrorPageContent` no cambian de código (ya usan esta función o los permisos).

El menú no se filtra por moneda pendiente: la spec no lo pide y al pulsar un ítem la guarda devuelve a `/profile`, donde está la tarjeta.

## 3. Endpoints consumidos

Base: `VITE_API_URL`. Contrato: backend `plan/personal-edition.md`.

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| E1 | `POST /public/auth/register` | `{ email, fullName, password, confirmPassword, currencyCode }` | `ProfileResponse` | 201 | 400, 409 |
| E2 | `GET /public/currencies` | — | `[{ code, name, symbol }]` | 200 | red / 500 |
| E3 | `GET /me` | — | `{ id, email, fullName, photo, registrationDate, roles, currencyCode, currencyName, currencySymbol }` | 200 | 401 |
| E4 | `PUT /me/settings` | `{ currencyCode }` | `ProfileResponse` | 200 | 400, 401, 409 |
| E5 | `POST /public/auth/login` | sin cambio | `{ accessToken }`, claim `currency` si hay moneda | 200 | 401 |
| E6 | operaciones financieras | sin cambio | sin cambio | — | + 409 «Debes elegir tu moneda base antes de usar las funciones financieras.» |
| E7 | `POST /savings-plans/{planId}/participants` | sin cambio | sin cambio | 201 | + 409 por moneda distinta o ausente |

## 4. Servicios

| Archivo | Cambio |
|---------|--------|
| `catalogService.js` | Queda `getPublicCurrencies()` (E2) y las cuatro funciones de tipos de cuenta. Se borran `createCurrency`, `updateCurrency`, `removeCurrency`, `getPublicAcademicPrograms`, `createAcademicProgram`, `updateAcademicProgram`, `removeAcademicProgram`. Comentario de cabecera actualizado. |
| `authService.js` | Sin cambio de código; el comentario describe el body de E1. |
| `profileService.js` | Sin cambio de código; comentarios de `getMe` y `updateSettings` (body de E4). |
| `savingsPlanService.js` | Sin cambios. |

## 5. Hooks y utilidades

| Hook | Nuevo / existente | Uso |
|------|-------------------|-----|
| `useFetch` | existente | lista de monedas en el registro y en la tarjeta; `getMe` en el perfil |
| `useForm` | existente | `CurrencyChoiceCard` |
| `useAuth`, `useNotification` | existentes | tarjeta (logout y aviso) |

No hay hooks nuevos.

| Utilidad | Firma | Comportamiento |
|----------|-------|----------------|
| `session.js` → nueva | `getSessionCurrency()` | `readSession()?.currency ?? 'COP'` (CA-09, RN-03) |
| `format.js` → cambia | `formatMoney(value, currency = getSessionCurrency())` | COP sin decimales; las demás con los de `Intl` |
| `format.js` → reemplaza a `formatCompactMoney` | `formatCompactNumber(value)` | compacto sin símbolo («1,5 M», «134 k») para los ejes (C-07) |
| `format.js` → nueva | `getCurrencySymbol(currency = getSessionCurrency())` | parte `currency` de `Intl.NumberFormat('es-CO').formatToParts` («$», «US$») |
| `format.js` → nueva | `formatCurrencyName(name, symbol)` | «Dólar estadounidense (US$)»; la usan el selector, el diálogo y el resumen del perfil |
| `authorities.js` → nueva | `isCurrencyPending(user)` | hay sesión, tiene `FINANCE_READ`, `FINANCE_WRITE` o `SAVINGS_MANAGE` y no trae `user.currency` |
| `homeRoute.js` | ver §2 | — |

## 6. Componentes

**Reutilizables usados**

| Componente | Props que se pasan |
|------------|--------------------|
| `ConfirmDialog` | `open`, `title="Confirmar moneda base"`, `message`, `confirmLabel="Guardar moneda"`, `confirmColor="primary"`, `loading`, `onConfirm`, `onCancel` |
| `ErrorAlert` | `error`, `onRetry` (lista de monedas) |
| `LoadingButton` | `type="submit"`, `loading`, `disabled` mientras no haya lista |

**Nuevos**

| Componente | Ubicación | Props | Por qué no basta uno existente |
|------------|-----------|-------|-------------------------------|
| `CurrencyAutocomplete` | `components/` (auth y profile) | `name`, `label`, `value` (código o `''`), `onChange` (como `useForm`: `{ target: { name, value } }`), `currencies` (`{ data, loading, error, reload }`), `error?`, `hint?`, `disabled` | `CatalogSelect` no permite buscar entre 100+ opciones (C-03) |
| `CurrencyChoiceCard` | `pages/profile/components/` | ninguna | tarjeta de HU-04: formulario, confirmación, guardado y logout |

`CurrencyAutocomplete`: `Autocomplete` de MUI; el valor mostrado se busca por código en `currencies.data` (`null` si no hay); `getOptionLabel` = `formatCurrencyName`; `getOptionKey` = `code`; `filterOptions` con `createFilterOptions` sobre nombre, símbolo y código (CA-02); `noOptionsText` «No hay monedas que coincidan.». Cargando: deshabilitado y `helperText` «Cargando monedas…». Con error: `ErrorAlert` con «Reintentar» encima (CA-03). El `helperText` muestra `error ?? hint`.

**Modificados**

| Archivo | Cambio |
|---------|--------|
| `RegisterFields.jsx` | Quita el programa y `CatalogSelect`; usa `CurrencyAutocomplete` con la ayuda «No se puede cambiar después.». Pierde las props `currencyValue` y `programs`. |
| `RegisterPage.jsx` | Quita `DEFAULT_CURRENCY`, el valor derivado y el catálogo de programas. |
| `ProfilePage.jsx` | Quita `PreferencesForm`; muestra `CurrencyChoiceCard` si `isCurrencyPending(user)`, justo bajo los avisos (antes del resumen). |
| `ProfileSummary.jsx` | Quita el programa; campo «Moneda base» y, si hay moneda, la nota «La moneda base se elige al registrarte y no se puede cambiar.». |
| `MoneyText.jsx` | `currency` sin valor por defecto propio (lo pone `formatMoney`). |
| `MoneyField.jsx` | El adorno usa `getCurrencySymbol()`. La escritura (hasta 2 decimales) no cambia (CA-08). |
| `IncomeExpenseChart.jsx`, `SavingsEvolutionChart.jsx` | `Y_AXIS` usa `formatCompactNumber`; el ancho de 64 px se mantiene. Tooltips sin cambio. |
| `InviteParticipantDialog.jsx` | Línea de ayuda «Solo puedes invitar a personas que usen tu misma moneda.» sobre los campos. El 409 ya se muestra en el diálogo. |
| `CatalogManager.jsx`, `CatalogFormDialog.jsx` | Comentarios sin monedas ni programas; se quita `readOnlyOnEdit`, que solo usaba Monedas. |
| `router.jsx`, `navItems.js`, `ProtectedRoute.jsx` | §2 |

**Se eliminan:** `pages/admin/CurrenciesPage.jsx`, `pages/admin/AcademicProgramsPage.jsx`, `pages/profile/components/PreferencesForm.jsx` y `components/CatalogSelect.jsx` (sin consumidores).

## 7. Estado y flujo de datos

| Página / componente | Carga | Estado local | Después de cada acción |
|---------------------|-------|--------------|------------------------|
| `RegisterPage` | `getPublicCurrencies()`, `[]` | `values`, `fieldErrors`, `formError`, `submitting` | 201 → notificación y `/login` (como hoy) |
| `ProfilePage` | `getMe()`, `[]` | — | sin cambio |
| `CurrencyChoiceCard` | `getPublicCurrencies()`, `[]` | `useForm({ currencyCode: '' })`, `confirming`, `submitting`, `formError` | enviar → valida y abre el diálogo; cancelar → cierra sin llamar; confirmar y 200 → `notify`, `logout()`, `navigate('/login', { replace: true })`; error → cierra el diálogo y lo muestra en la tarjeta |

La moneda no se guarda en `AuthContext`: es el claim `user.currency`, y los formateadores la leen del token con `getSessionCurrency()`. Cambiar de cuenta obliga a pasar por login, así que las pantallas se vuelven a montar.

## 8. Formularios

**Crear cuenta**

| Campo (`name`) | Input | Inicial | Validación del cliente | Opciones |
|----------------|-------|---------|------------------------|----------|
| `fullName`, `email`, `password`, `confirmPassword` | sin cambio | `''` | sin cambio | — |
| `currencyCode` | `CurrencyAutocomplete` | `''` | obligatorio — «La moneda es obligatoria.» | E2 |

**Elegir moneda base**

| Campo (`name`) | Input | Inicial | Validación del cliente | Opciones |
|----------------|-------|---------|------------------------|----------|
| `currencyCode` | `CurrencyAutocomplete` | `''` | obligatorio — «La moneda es obligatoria.» | E2 |

## 9. Errores y estados

| Acción / carga | Estado / código | Cómo se ve |
|----------------|-----------------|------------|
| Lista de monedas (registro y tarjeta) | cargando / error | campo deshabilitado «Cargando monedas…» / `ErrorAlert` con «Reintentar»; botón de envío deshabilitado |
| Registro | 400 con `errors` / 409 | como hoy; `currencyCode` cae en el `helperText` del selector |
| Guardar moneda | enviando | diálogo con `loading`, «Cancelar» deshabilitado |
| Guardar moneda | 400 | `helperText` de `currencyCode` (si viene) y `Alert` con `detail`; sesión abierta (CA-15) |
| Guardar moneda | 409 | `Alert` con `detail` en la tarjeta; sesión abierta |
| Guardar moneda | 401 | interceptor de `axiosClient` |
| Cualquier pantalla | 409 por moneda pendiente | manejo actual de 409 / `ErrorAlert`; no cierra sesión (CA-16, sin código nuevo) |
| Invitar | 409 | `Alert` del `FormDialog` con `detail`; diálogo abierto (CA-18) |

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| `CurrencyChoiceCard` | `isCurrencyPending(user)` (CA-13, CA-17) |
| Rutas de finanzas y ahorro | permiso y, además, no `isCurrencyPending` |
| Ítem y ruta «Tipos de cuenta» | `hasRole(user, ADMIN)` (sin cambio) |

## 11. Diseño

- **Registro:** nombre, correo, contraseña, confirmación y «Moneda»; mismo `Stack spacing={2}`.
- **Tarjeta:** `Card variant="outlined"`, título «Elige tu moneda base» (`h6`), `Alert severity="info"` «Necesitas una moneda base para usar tus finanzas. No podrás cambiarla después.», selector y botón `contained` «Guardar moneda» alineado a la izquierda.
- **Diálogo:** título «Confirmar moneda base», mensaje «Vas a usar <Nombre (símbolo)> como moneda base. No se puede cambiar después.», botones «Cancelar» y «Guardar moneda» (`primary`).
- **Éxito:** «Moneda guardada. Inicia sesión de nuevo para empezar.».
- **Resumen del perfil:** «Moneda base» y la nota en `body2`, `text.secondary`.
- **Invitar:** ayuda en `body2`, `text.secondary`.

**Documentación (CA-23)**

| Archivo | Cambio |
|---------|--------|
| `README.md` | Cuentas de demo `@example.com`; funciones (moneda base, perfil sin preferencias, administración); ejemplo de `.env` con la URL relativa y el proxy de Vite. La sección «Credits» se conserva. |
| `.claude/memory/prd.md` | Propósito sin Icesi; usuarios y semillas; «Alcance del taller (rúbrica)» pasa a «Requisitos de calidad» (misma tabla de dónde se cumple); backlog sin cambios de historia. |
| `.claude/memory/architecture.md`, `conventions.md` | ver §13 |
| `AGENTS.md`, `CONTRIBUTING.md` | Descripción del proyecto sin la universidad; quitar monedas y programas de la lista de páginas. |
| `.claude/skills/` | Correo `@example.com` y «requisito del taller» en plantillas y `SKILL.md`. |
| `.claude/memory/professor-s14-s16.md` | Solo la cabecera, sin universidad ni profesor (D-01) |

## 12. Verificación manual

Backend en `feature/rest-personal-edition` **completo** (incluido el seed nuevo), perfil `dev` recién iniciado; frontend en `http://localhost:5173/finanzas-personales-front/`. Contraseña `password123`. En cada tarea, además, `npm run lint` y `npm run build`.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | visitante | Abrir `/register` | campos de CA-01, moneda vacía con su ayuda, sin programa | CA-01, CA-02 |
| 2 | visitante | Escribir «dólar», luego «usd» | filtra en ambos casos | CA-02 |
| 3 | visitante | Backend apagado → abrir `/register`; encender y «Reintentar» | error y botón deshabilitado; luego carga | CA-03 |
| 4 | visitante | Enviar sin moneda | «La moneda es obligatoria.», sin petición en Red | CA-04 |
| 5 | visitante | Registrar `ana@gmail.com` con USD | 201; body de CA-05; va a `/login` | CA-05 |
| 6 | `ana` | Crear una cuenta con saldo 1234,5 y un movimiento | adorno «US$»; montos «US$ 1.234,50» en tabla, tarjetas e inicio | CA-06, CA-08 |
| 7 | `ana` | Presupuesto, deuda, abono, plan y aporte; abrir un diálogo de eliminar | todo en US$ | CA-06 |
| 8 | `laura.perez` | Inicio, listados y reportes | «$ 1.234.568» sin decimales; ejes sin símbolo; tooltips con «$» | CA-06, CA-07 |
| 9 | `ana` | Reportes | ejes sin símbolo, tooltips con «US$», sin cortes a 375 px | CA-06 |
| 10 | `ana` | Abrir `/profile` | «Moneda base: Dólar estadounidense (US$)» y la nota; sin preferencias ni programa; sin tarjeta | CA-10, CA-11 |
| 11 | `admin` en el MVC | Asignar el rol `USER` a `admin@example.com` (`/mvc/admin/users`); entrar en React | llega a `/profile`; `/`, `/accounts`, `/savings-plans` vuelven a `/profile`; `/categories` abre | CA-12 |
| 12 | `laura.perez` | Invitar a `admin@example.com` a un plan compartido | diálogo abierto con «La persona invitada todavía no ha elegido su moneda base.» | CA-18, CA-19 |
| 13 | `admin` (pendiente) | «Guardar moneda» sin elegir; elegir y cancelar | error en el campo; cancelar no envía nada | CA-13, CA-24 |
| 14 | `admin` (pendiente) | Dos pestañas: guardar en una y después en la otra | primera: aviso, `/login` y al entrar llega a `/`; segunda: `detail` del 409 en la tarjeta, sesión abierta | CA-14, CA-15 |
| 15 | `laura.perez` | Invitar a `ana@gmail.com` | «Solo puedes invitar a personas con la misma moneda base del plan.» | CA-18 |
| 16 | `sin.permisos` | Abrir `/profile` | aviso de siempre, sin tarjeta | CA-17 |
| 17 | `admin` (base reiniciada) | Login; abrir `/admin/currencies` y `/admin/academic-programs`; usar «Tipos de cuenta» | llega a `/admin/account-types`; menú sin Monedas ni Programas; 404; CRUD funciona | CA-20, CA-21 |
| 18 | — | Búsqueda en `src/`, `README`, memoria e índice de `icesi`, `universidad`, `programa`, `COP`, `pesos` y funciones borradas | solo el respaldo `COP` en código, «Credits» y lo que D-01 permita | CA-06, CA-22, CA-23 |

CA-09 (sesión sin claim) se ve en el paso 11: el perfil y categorías no formatean con errores. CA-16 no se puede provocar con la guarda activa; se revisa por código.

## 13. Riesgos y decisiones

- **Moneda por defecto en `utils/format`** en vez de pasar la prop `currency` por ~30 archivos o crear un contexto. Costo: `formatMoney` deja de ser pura (lee el token); se documenta en `conventions.md`.
- **`formatCompactNumber` reemplaza a `formatCompactMoney`**: su único uso son los ejes, que ya no llevan símbolo (C-07). RN-08 de la spec la nombra por el nombre anterior.
- **Símbolo del navegador vs. del backend:** los montos usan `Intl` («EUR 1.234,50») y el nombre de la moneda usa `currencySymbol` del JDK, que puede diferir («€»). Se acepta: la spec fija ambas fuentes.
- **Monedas sin decimales o con tres** (JPY, KWD): se muestran según `Intl`, pero el backend guarda 2 decimales y `MoneyField` acepta 2. Fuera de alcance (backend §8).
- **Token sin claim pero moneda ya guardada** (elegida en otra pestaña o token anterior al cambio): la tarjeta aparece y al guardar muestra el 409 (CA-15); la persona sale con «Cerrar sesión». No se agrega lógica extra porque la spec no la pide.
- **El estado «moneda pendiente» solo se crea desde el MVC**; no hay cuenta semilla que lo tenga.
- **Estado del backend:** al escribir este plan faltaban el commit de los planes en la misma moneda y el seed nuevo (`data.sql` aún tiene correos de Icesi). La verificación de §12 espera a que termine.
- **`feature/front-ux-forms` no está en el `dev` local**; esta rama ya contiene sus dos commits. Conviene unirla a `dev` antes del PR para que el diff sea solo de este feature.
- **D-01 (decidida el 2026-12-05) — `memory/professor-s14-s16.md`** trata de Icesi y de la sustentación, lo que chocaba con CA-23. Se conservan los patrones técnicos y el nombre del archivo (lo enlazan documentos históricos) y se reescribe solo la cabecera sin universidad ni profesor. Descartado: dejarlo intacto o borrarlo.

**Cambios a la memoria (se aplican al implementar, si se aprueba este plan)**

- `architecture.md`: claim `currency` en «Sesión y token»; `isCurrencyPending` y `requiresCurrency` en «Rutas»; quitar las rutas de administración borradas; ruta de inicio nueva; mapa de recursos (`auth` y `profile` sin programas, `admin-catalogs` solo `/account-types`); `VITE_API_URL` relativa con proxy de Vite en desarrollo (ya en el código); la tabla de rutas aún menciona `location.state?.from`, que contradice la decisión `session-simplify` y se corrige.
- `conventions.md` §Dinero: moneda de la sesión (`COP` de respaldo), ejes con `formatCompactNumber`, y `getSessionCurrency` como única lectura de la sesión desde `utils/format`. §Autorización: los catálogos del ADMIN son los tipos de cuenta.
