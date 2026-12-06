# Tasks: Edición personal (personal-edition)

| Campo | Valor |
|-------|-------|
| Slug | `personal-edition` |
| Plan | [`plan/personal-edition.md`](../plan/personal-edition.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-personal-edition` |
| Estado | Implementado |
| Bloqueos externos | Backend `feature/rest-personal-edition`: claim `currency`, moneda al registrarse y planes en la misma moneda ya tienen commit; faltan el bloqueo de finanzas sin moneda (T05, T06, T11), el MVC para asignar roles sin catálogos (T05, T06) y el seed con correos `@example.com` (T11). |

## Progreso

- [x] T01 — Montos en la moneda de la sesión
- [x] T02 — Ejes de las gráficas sin símbolo [P]
- [x] T03 — Selector de moneda y registro
- [x] T04 — Perfil sin preferencias, con moneda base
- [x] T05 — Guarda de moneda pendiente
- [x] T06 — Elegir la moneda pendiente
- [x] T07 — Ayuda al invitar a un plan [P]
- [x] T08 — Quitar la administración de monedas y programas [P]
- [x] T09 — README, índice y skills sin la universidad [P]
- [x] T10 — Actualizar la memoria
- [x] T11 — Verificación final

**Para todas las tareas:** backend en perfil `dev`, frontend en `http://localhost:5173/finanzas-personales-front/`, contraseña `password123`. Mientras el backend no tenga el seed nuevo, las cuentas semilla siguen siendo las `@icesi.edu.co`; donde una tarea dice `laura.perez`, se usa el correo que traiga `data.sql`.

---

## T01 — Montos en la moneda de la sesión

**Cubre:** HU-02; plan §5, §6; CA-06 a CA-09; RN-03, RN-08
**Depende de:** —

**Archivos**

- `[modificar]` `src/utils/session.js`
- `[modificar]` `src/utils/format.js`
- `[modificar]` `src/components/MoneyText.jsx`
- `[modificar]` `src/components/MoneyField.jsx`

**Cambios**

- `session.js`: `getSessionCurrency()` → `readSession()?.currency ?? 'COP'`; el claim `currency` en el comentario de cabecera.
- `format.js`: `formatMoney` y `formatCompactMoney` toman por defecto `getSessionCurrency()`; nueva `getCurrencySymbol(currency)` con `formatToParts`; comentario de cabecera.
- `MoneyText`: `currency` sin valor por defecto propio; actualizar la lista de props.
- `MoneyField`: el adorno es `getCurrencySymbol()`; la escritura no cambia.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: visitante → `/register` → crear una cuenta con USD → entrar → crear una cuenta financiera con saldo 1234,5 y un movimiento → el campo muestra «US$» y acepta decimales; tabla, tarjetas, inicio y diálogo de eliminar muestran «US$ 1.234,50» (CA-06, CA-08).
- `laura.perez` → inicio, cuentas y presupuestos → «$ 1.234.568» sin decimales; campos con «$» (CA-07).

**Commit:** `feat(personal-edition): format amounts in the session currency (personal-edition T01)`

---

## T02 — Ejes de las gráficas sin símbolo [P]

**Cubre:** plan §5, §6; CA-06; C-07; RN-08
**Depende de:** T01

**Archivos**

- `[modificar]` `src/utils/format.js`
- `[modificar]` `src/pages/reports/components/IncomeExpenseChart.jsx`
- `[modificar]` `src/pages/reports/components/SavingsEvolutionChart.jsx`

**Cambios**

- Reemplazar `formatCompactMoney` por `formatCompactNumber(value)` (compacto, sin símbolo, `null` como 0).
- `Y_AXIS` de las dos gráficas usa `formatCompactNumber`; ancho y tooltips sin cambio.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/reports` → ejes «1,5 M» sin símbolo, tooltips con «$» (CA-06).
- Cuenta en USD con movimientos y un aporte → `/reports` a 1280 y 375 px → ejes sin símbolo ni cortes, tooltips con «US$».

**Commit:** `feat(personal-edition): drop currency symbol from chart axes (personal-edition T02)`

---

## T03 — Selector de moneda y registro

**Cubre:** HU-01; plan §6, §8, §9; CA-01 a CA-05; C-03, C-05; RN-01, RN-02
**Depende de:** T01

**Archivos**

- `[nuevo]` `src/components/CurrencyAutocomplete.jsx`
- `[modificar]` `src/utils/format.js`
- `[modificar]` `src/pages/auth/components/RegisterFields.jsx`
- `[modificar]` `src/pages/auth/RegisterPage.jsx`
- `[modificar]` `src/services/authService.js` (solo comentario)

**Cambios**

- `formatCurrencyName(name, symbol)` → «Dólar estadounidense (US$)».
- `CurrencyAutocomplete` con las props de plan §6: búsqueda por nombre, símbolo o código; «Cargando monedas…»; `ErrorAlert` con «Reintentar»; «No hay monedas que coincidan.»; `onChange` con la forma `{ target: { name, value } }`.
- `RegisterFields`: quitar programa, `CatalogSelect` y las props `currencyValue` y `programs`; usar el selector con la ayuda «No se puede cambiar después.».
- `RegisterPage`: quitar `DEFAULT_CURRENCY`, el valor derivado y los programas; `currencyCode` obligatorio («La moneda es obligatoria.»); body `{ email, fullName, password, confirmPassword, currencyCode }`; botón deshabilitado sin lista.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (visitante, plan §12 pasos 1–5): campos sin programa y moneda vacía (CA-01, CA-02); «dólar» y «usd» filtran; sin backend se ve el error con «Reintentar» y el botón deshabilitado (CA-03); enviar sin moneda no hace petición (CA-04); `ana@gmail.com` con USD → 201, body correcto en Red y llegada a `/login` (CA-05).

**Commit:** `feat(personal-edition): require base currency on sign up (personal-edition T03)`

---

## T04 — Perfil sin preferencias, con moneda base

**Cubre:** HU-03; plan §6, §11; CA-10, CA-11; RN-04, RN-06, RN-10
**Depende de:** T03

**Archivos**

- `[modificar]` `src/pages/profile/components/ProfileSummary.jsx`
- `[modificar]` `src/pages/profile/ProfilePage.jsx`
- `[modificar]` `src/services/profileService.js` (solo comentarios)
- `[eliminar]` `src/pages/profile/components/PreferencesForm.jsx`
- `[eliminar]` `src/components/CatalogSelect.jsx`

**Cambios**

- Resumen: quitar «Programa académico»; campo «Moneda base» con `formatCurrencyName` (o «Sin definir») y, si hay moneda, la nota «La moneda base se elige al registrarte y no se puede cambiar.».
- Quitar `PreferencesForm` de la página y borrarlo; borrar `CatalogSelect`, que queda sin consumidores.
- Comentarios de `ProfilePage` y `profileService` según el contrato E3 y E4.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: cuenta en USD → `/profile` → «Moneda base: Dólar estadounidense (US$)» y la nota; sin preferencias, programa ni aviso de COP (CA-10, CA-11).
- `sin.permisos` → `/profile` → aviso de siempre, «Sin definir», sin nota.

**Commit:** `feat(personal-edition): show read-only base currency in profile (personal-edition T04)`

---

## T05 — Guarda de moneda pendiente

**Cubre:** HU-04; plan §2, §5, §10; CA-09, CA-12; C-02; RN-05, RN-09
**Depende de:** — · Bloqueada por: backend (bloqueo de finanzas sin moneda y asignación de roles en el MVC)

**Archivos**

- `[modificar]` `src/utils/authorities.js`
- `[modificar]` `src/utils/homeRoute.js`
- `[modificar]` `src/router/ProtectedRoute.jsx`
- `[modificar]` `src/router/router.jsx`

**Cambios**

- `isCurrencyPending(user)`: sesión con `FINANCE_READ`, `FINANCE_WRITE` o `SAVINGS_MANAGE` y sin `user.currency`.
- `getHomeRoute`: si está pendiente → `/profile`.
- `ProtectedRoute`: prop `requiresCurrency` (`false`), evaluada después del rol y los permisos → `/profile`.
- `router.jsx`: `requiresCurrency` en el grupo de finanzas y en `savings-plans`; `categories` sin cambio.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: en el MVC asignar `USER` a la cuenta ADMIN semilla; entrar en React → llega a `/profile`; `/`, `/accounts`, `/reports` y `/savings-plans` vuelven a `/profile`; `/categories` abre (CA-12). Perfil y categorías sin errores en consola (CA-09).
- `laura.perez` → todas sus rutas abren como antes. `sin.permisos` → `/accounts` sigue yendo a `/forbidden`.

**Commit:** `feat(personal-edition): redirect accounts without base currency (personal-edition T05)`

---

## T06 — Elegir la moneda pendiente

**Cubre:** HU-04; plan §6 a §11; CA-13 a CA-17, CA-24; C-01, C-05; RN-04
**Depende de:** T03, T04, T05 · Bloqueada por: backend (igual que T05)

**Archivos**

- `[nuevo]` `src/pages/profile/components/CurrencyChoiceCard.jsx`
- `[modificar]` `src/pages/profile/ProfilePage.jsx`

**Cambios**

- Tarjeta con título, `Alert` informativo, `CurrencyAutocomplete` y «Guardar moneda» (textos de plan §11), con `useForm` y `useFetch`.
- Enviar sin moneda → error en el campo; con moneda → `ConfirmDialog` (`primary`); confirmar → `updateSettings({ currencyCode })`.
- 200 → notificar, `logout()` y `navigate('/login', { replace: true })`; error → cerrar el diálogo y mostrar campo y `detail` en la tarjeta.
- `ProfilePage` la muestra si `isCurrencyPending(user)`, bajo los avisos.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (cuenta pendiente de T05, plan §12 pasos 13, 14 y 16): sin elegir → «La moneda es obligatoria.» sin petición; elegir y cancelar → nada se envía (CA-13, CA-24); con dos pestañas, guardar en la primera → aviso, `/login` y al entrar llega a `/` con montos en esa moneda (CA-14); guardar en la segunda → `detail` del 409 en la tarjeta con la sesión abierta (CA-15).
- `sin.permisos` y `laura.perez` → `/profile` sin tarjeta (CA-17).
- CA-16 por revisión de código: ningún manejo nuevo cierra la sesión ante un 409.

**Commit:** `feat(personal-edition): let pending accounts choose a base currency (personal-edition T06)`

---

## T07 — Ayuda al invitar a un plan [P]

**Cubre:** HU-05; plan §6, §9; CA-18, CA-19; RN-07
**Depende de:** T03 (para crear la cuenta en USD)

**Archivos**

- `[modificar]` `src/pages/savings-plans/components/InviteParticipantDialog.jsx`

**Cambios**

- Línea `body2` `text.secondary` sobre los campos: «Solo puedes invitar a personas que usen tu misma moneda.».

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → plan compartido → «Invitar participante» → se ve la ayuda (CA-19); invitar a la cuenta en USD → diálogo abierto con «Solo puedes invitar a personas con la misma moneda base del plan.» (CA-18).
- Con la cuenta pendiente de T05 (si está disponible) → «La persona invitada todavía no ha elegido su moneda base.».

**Commit:** `feat(personal-edition): explain same-currency invitations (personal-edition T07)`

---

## T08 — Quitar la administración de monedas y programas [P]

**Cubre:** HU-06; plan §2, §4, §6; CA-20 a CA-22
**Depende de:** T03, T04 (dejan de usar los programas)

**Archivos**

- `[modificar]` `src/router/router.jsx`
- `[modificar]` `src/layouts/navItems.js`
- `[modificar]` `src/utils/homeRoute.js`
- `[modificar]` `src/services/catalogService.js`
- `[modificar]` `src/pages/admin/components/CatalogManager.jsx`
- `[modificar]` `src/pages/admin/components/CatalogFormDialog.jsx`
- `[eliminar]` `src/pages/admin/CurrenciesPage.jsx`
- `[eliminar]` `src/pages/admin/AcademicProgramsPage.jsx`

**Cambios**

- Quitar las dos rutas, los dos ítems de menú y los iconos `PaidIcon` y `SchoolIcon`.
- `getHomeRoute` del ADMIN → `/admin/account-types`; comentario.
- `catalogService`: dejar `getPublicCurrencies` y los tipos de cuenta; comentario de cabecera.
- Comentarios de `CatalogManager` y `CatalogFormDialog` sin monedas ni programas; quitar `readOnlyOnEdit`.

Son 8 archivos porque borrar las páginas obliga a quitar en el mismo commit sus rutas, menú y servicios para que compile.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: ADMIN → login → llega a `/admin/account-types`; menú sin «Monedas» ni «Programas» (CA-20); `/admin/currencies` y `/admin/academic-programs` → «no encontrada» (CA-21); crear, editar y eliminar un tipo de cuenta (CA-22).

**Commit:** `refactor(personal-edition): remove currency and program administration (personal-edition T08)`

---

## T09 — README, índice y skills sin la universidad [P]

**Cubre:** plan §11 (documentación); CA-23; C-04
**Depende de:** —

**Archivos**

- `[modificar]` `README.md`
- `[modificar]` `AGENTS.md`
- `[modificar]` `CONTRIBUTING.md`
- `[modificar]` `.claude/skills/*/SKILL.md` y `.claude/skills/*/templates/*.md` (solo donde mencionen la universidad, el curso, programas o `@icesi.edu.co`)

**Cambios**

- `README`: cuentas `@example.com`; moneda base en funciones y perfil; ejemplo de `.env` con la URL relativa y el proxy de Vite. «Credits» se conserva.
- `AGENTS.md`: descripción del proyecto y de las memorias sin la universidad.
- `CONTRIBUTING.md`: quitar monedas y programas de la lista de páginas.
- Skills: correo `@example.com` y «requisito de calidad» en lugar de «del taller».

**Validación**

- `npm run lint` y `npm run build` en verde.
- Búsqueda de `icesi`, `universidad`, `taller` y `programa` en `README.md`, `AGENTS.md`, `CONTRIBUTING.md` y `.claude/skills/` → solo «Credits» y la fila histórica de estado de features.
- Los correos del `README` coinciden con CA-21 del backend.

**Commit:** `docs(personal-edition): remove university references (personal-edition T09)`

---

## T10 — Actualizar la memoria

**Cubre:** plan §11, §13 (cambios a la memoria, D-01); CA-23
**Depende de:** T01 a T08

**Archivos**

- `[modificar]` `.claude/memory/prd.md`
- `[modificar]` `.claude/memory/architecture.md`
- `[modificar]` `.claude/memory/conventions.md`
- `[modificar]` `.claude/memory/professor-s14-s16.md`

**Cambios**

- `prd.md`: propósito sin la universidad; usuarios y cuentas semilla `@example.com` y cuenta pendiente; «Alcance del taller (rúbrica)» → «Requisitos de calidad», conservando dónde se cumple cada uno.
- `architecture.md`: claim `currency`; `isCurrencyPending` y `requiresCurrency`; rutas de administración y ruta de inicio; mapa de recursos; `VITE_API_URL` relativa con proxy; quitar `location.state?.from` de la tabla de rutas.
- `conventions.md`: §Dinero (moneda de la sesión, `COP` de respaldo, ejes con `formatCompactNumber`, `getSessionCurrency`); §Autorización y verificación sin catálogos borrados ni usuarios antiguos.
- `professor-s14-s16.md`: solo la cabecera, sin universidad ni profesor (D-01); patrones intactos.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Búsqueda de `icesi`, `universidad`, `programa` y `/admin/currencies` en `.claude/memory/` → sin resultados (en `professor-s14-s16.md` solo se revisa la cabecera).
- Cada ruta y utilidad citada en `architecture.md` existe en `src/`.

**Commit:** `docs(personal-edition): update project memory (personal-edition T10)`

---

## T11 — Verificación final

**Cubre:** todo el feature
**Depende de:** T01 a T10 · Bloqueada por: backend completo (incluido el seed nuevo)

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [x] Recorrido completo del plan (§12, pasos 1–18) sobre una base recién iniciada, con USER (COP y USD), ADMIN, la cuenta pendiente y `sin.permisos`.
- [x] `camilo.inactivo@example.com` → «Credenciales inválidas.».
- [x] Errores del API vistos en pantalla según `architecture.md` (400 por campo, 403, 404, 409).
- [x] Calidad visual en registro, perfil, tarjeta, diálogo e invitación, a 375 y 1280 px: estilos del tema, todo botón con acción, hover/foco/deshabilitado/carga, navegación clara.
- [x] Búsqueda en `src/` de `COP` (solo el respaldo y la regla de decimales), `pesos`, `academicProgram` y las funciones borradas.
- [x] Toda HU y RN de la spec está cubierta (tabla de trazabilidad del plan).
- [x] Informe `tasks/personal-edition-report.md`; estados de spec, plan, tasks y `AGENTS.md` → `Implementado`.

**Commit:** `chore(personal-edition): verify feature (personal-edition T11)`
