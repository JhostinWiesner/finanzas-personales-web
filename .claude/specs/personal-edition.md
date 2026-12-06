# Spec: Edición personal (personal-edition)

| Campo | Valor |
|-------|-------|
| Slug | `personal-edition` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-12-05 |
| Fuentes | Backend: `specs/personal-edition.md` (Clarificada, C-01 a C-13), `plan/personal-edition.md` (E1–E7, DTOs, mensajes de los 409). Front: `specs/auth.md`, `specs/profile.md`, `specs/admin-catalogs.md`, `specs/savings-plans.md`, `conventions.md` (§Dinero, §Errores). |

## 1. Contexto y objetivo

El proyecto deja de ser un taller de la universidad y pasa a ser una app personal de portafolio. El backend ya cambió el contrato: registro abierto a cualquier correo, moneda base obligatoria y fija desde el registro, catálogo de monedas calculado (ya no se administra), sin programas académicos, cuentas sin moneda bloqueadas en las finanzas con `409`, planes compartidos solo entre personas con la misma moneda, y datos de demo con fechas relativas y correos `@example.com`.

El frontend debe **seguir ese contrato**: quitar lo que ya no existe (programas, administración de monedas), pedir la moneda al registrarse, **mostrar todos los montos en la moneda de la sesión** (hoy siempre COP), resolver la moneda pendiente y quitar cualquier rastro de la universidad.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué cambia para él |
|-------|---------------|--------------------|
| Visitante | — | Se registra con cualquier correo y elige su moneda; ya no ve programa académico. |
| USER con moneda (`laura.perez@example.com`, `mateo.rios@example.com`) | `ROLE_USER` + `FINANCE_*`, `SAVINGS_MANAGE` | Ve todos los montos en su moneda. En el perfil ve la moneda, sin poder cambiarla. |
| Cuenta con finanzas y sin moneda | permisos financieros, sin claim `currency` | No puede usar las pantallas de finanzas hasta elegir la moneda (HU-04). |
| ADMIN (`admin@example.com`) | `ROLE_ADMIN` | Ya no tiene «Monedas» ni «Programas» en el menú; llega a «Tipos de cuenta». |
| Sin permisos (`sin.permisos@example.com`) | — | Igual que hoy: `/profile` con el aviso. No ve el formulario de moneda (CA-26 del backend). |
| Inactiva (`camilo.inactivo@example.com`) | — | Igual que hoy: «Credenciales inválidas.». |

## 3. Historias de usuario

### HU-01: Registrarme con cualquier correo y elegir mi moneda
Como visitante quiero registrarme con mi correo personal y elegir en qué moneda llevo mis finanzas.

**Criterios de aceptación**

- **CA-01** — Dado `/register`, cuando se abre, entonces el formulario tiene correo, nombre, contraseña, confirmación y **Moneda**; no tiene programa académico ni texto que pida un correo institucional.
- **CA-02** — Dado el campo Moneda, cuando se abre, entonces es un `Autocomplete` que ofrece la lista de `GET /public/currencies` como «Nombre (símbolo)», permite buscar escribiendo nombre, símbolo o código (la lista tiene más de 100 monedas), **no trae ninguna preseleccionada** (C-06 del backend) y, en `/register`, muestra la ayuda «No se puede cambiar después.», sin diálogo de confirmación.
- **CA-03** — Dada la lista de monedas cargando o con error, cuando se ve el formulario, entonces el campo muestra «Cargando monedas…» o el error con «Reintentar», y el botón «Crear cuenta» queda deshabilitado mientras no haya lista. *(loading / error)*
- **CA-04** — Dado el formulario sin moneda, cuando se envía, entonces muestra «La moneda es obligatoria.» en el campo sin llamar al API; y un `400` con error en `currencyCode` se muestra en ese mismo campo. *(error)*
- **CA-05** — Dado un registro válido con un correo de cualquier dominio (`ana@gmail.com`), cuando se envía, entonces se crea la cuenta (`201`) y el flujo sigue como hoy. El cuerpo enviado es `{ email, fullName, password, confirmPassword, currencyCode }`, sin `academicProgramId`.

### HU-02: Ver los montos en mi moneda
Como persona usuaria quiero ver todos los montos en la moneda que elegí.

**Criterios de aceptación**

- **CA-06** — Dada una sesión cuyo JWT trae `currency` (`USD`), cuando se ve cualquier monto (tablas, tarjetas, diálogos de confirmación, presupuestos, gráficas y tooltips), entonces usa el formato de esa moneda en `es-CO` («US$ 1.234,50»). La excepción son los ejes de las gráficas, que muestran solo el número compacto sin símbolo («1,5 M»). Ningún texto dice «COP» ni «pesos» fijo.
- **CA-07** — Dada la moneda `COP`, cuando se muestra un monto, entonces se ve como hoy, sin decimales («$ 1.234.568»).
- **CA-08** — Dado un campo de dinero (`MoneyField`), cuando se ve con cualquier moneda, entonces su adorno es el símbolo de la moneda de la sesión (en lugar de `$` fijo) y acepta los mismos decimales que hoy (hasta 2).
- **CA-09** — Dada una sesión sin claim `currency`, cuando algo necesita formatear un monto, entonces usa `COP` como respaldo sin romper la pantalla.

### HU-03: Ver mi moneda en el perfil
Como persona usuaria quiero ver mi moneda base en el perfil y entender que no se puede cambiar.

**Criterios de aceptación**

- **CA-10** — Dado `/profile` de una cuenta con moneda, cuando se abre, entonces el resumen muestra «Moneda base: Dólar estadounidense (US$)» desde `currencyName` y `currencySymbol` de `GET /me`, con una nota corta: «La moneda base se elige al registrarte y no se puede cambiar.».
- **CA-11** — Dado el mismo perfil, cuando se abre, entonces ya no hay formulario de preferencias, ni programa académico, ni el aviso «los montos se muestran siempre en pesos colombianos».

### HU-04: Elegir la moneda que quedó pendiente
Como persona que recibió acceso a las finanzas sin tener moneda quiero elegirla para empezar a usarlas.

**Criterios de aceptación**

- **CA-12** — Dada una sesión con algún permiso financiero (`FINANCE_READ`, `FINANCE_WRITE` o `SAVINGS_MANAGE`) y sin claim `currency`, cuando entra a `/`, `/accounts`, `/transactions`, `/recurring`, `/budgets`, `/debts`, `/debts/:debtId`, `/reports` o `/savings-plans/**`, entonces se le lleva a `/profile`, y `getHomeRoute` también la manda ahí. `/categories` queda abierta (el backend la permite sin moneda).
- **CA-13** — Dado `/profile` de esa sesión, cuando se abre, entonces muestra una tarjeta «Elige tu moneda base» con el mismo selector de CA-02, el aviso de que no se podrá cambiar y el botón «Guardar moneda».
- **CA-24** — Dada la tarjeta con una moneda elegida, cuando se pulsa «Guardar moneda», entonces un `ConfirmDialog` nombra la moneda como «Nombre (símbolo)» y avisa que no se puede cambiar después; solo al confirmar se llama `PUT /me/settings`, y al cancelar no se envía nada. Sin moneda elegida muestra «La moneda es obligatoria.» en el campo, sin diálogo ni llamada.
- **CA-14** — Dado el diálogo confirmado, cuando `PUT /me/settings` responde `200`, entonces se notifica «Moneda guardada. Inicia sesión de nuevo para empezar.», se cierra la sesión y se lleva a `/login` (el token actual no trae el claim; uno nuevo sí, CA-10 del backend).
- **CA-15** — Dado un `400` o `409` al guardar, cuando llega, entonces se muestra el `detail` (o el error del campo) en la tarjeta y la sesión sigue abierta. *(error)*
- **CA-16** — Dado un `409` con el `detail` «Debes elegir tu moneda base antes de usar las funciones financieras.» en cualquier pantalla (caso raro: la guarda de CA-12 lo evita), cuando llega, entonces se ve como cualquier otro error con su mensaje, sin cerrar la sesión. *(error)*
- **CA-17** — Dada una cuenta sin permisos financieros, cuando abre `/profile`, entonces no ve la tarjeta de CA-13.

### HU-05: Invitar solo a personas con mi moneda
Como dueño de un plan compartido quiero entender por qué no puedo invitar a alguien con otra moneda.

**Criterios de aceptación**

- **CA-18** — Dado el diálogo «Invitar participante», cuando el backend responde `409` («Solo puedes invitar a personas con la misma moneda base del plan.» o «La persona invitada todavía no ha elegido su moneda base.»), entonces el diálogo sigue abierto y muestra ese `detail` tal cual. *(error)*
- **CA-19** — Dado el mismo diálogo, cuando se abre, entonces una línea de ayuda dice «Solo puedes invitar a personas que usen tu misma moneda.».

### HU-06: Sin catálogo de monedas, sin programas y sin universidad
Como persona administradora quiero que el menú solo tenga lo que todavía se administra.

**Criterios de aceptación**

- **CA-20** — Dado el ADMIN, cuando inicia sesión, entonces llega a `/admin/account-types` y el menú de administración ya no tiene «Monedas» ni «Programas».
- **CA-21** — Dadas las rutas `/admin/currencies` y `/admin/academic-programs`, cuando se abren, entonces muestran la página «no encontrada» (`*`).
- **CA-22** — Dado el código, cuando se revisa, entonces no existen `CurrenciesPage`, `AcademicProgramsPage` ni las funciones de servicio de programas, de `GET /public/currencies/{code}` ni de escritura de monedas; `CatalogManager` sigue sirviendo a «Tipos de cuenta».
- **CA-23** — Dadas las pantallas, el `README` y la documentación vigente de `.claude` (memoria e índice), cuando se revisan, entonces ningún texto menciona Icesi, la universidad, programas ni correos `@icesi.edu.co`; las cuentas de demo son las `@example.com` del backend. Se conservan la nota de origen del `README` (crédito al equipo) y los documentos históricos de `.claude` (specs, planes, tareas, informes y explicaciones anteriores).

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | `GET /public/currencies` → `[{ code, name, symbol }]`, sin token, ordenada por nombre, nombres en español. Se pide una vez por pantalla con `useFetch`. | backend E2, CA-05 |
| RN-02 | Registro: `POST /public/auth/register` con `currencyCode` obligatorio; `400` con error en `currencyCode` si falta o no está en la lista. | backend E1, CA-06–CA-08 |
| RN-03 | La moneda de la sesión es el claim `currency` del JWT, leído en `utils/session.js` junto a `sub`, `accountId`, `name` y `authorities`. | backend E5, CA-10 |
| RN-04 | La moneda base no se cambia: `PUT /me/settings` con moneda ya fijada → `409` «La moneda base ya está definida y no se puede cambiar.». El front no ofrece cambiarla. | backend CA-11, C-01 |
| RN-05 | Una cuenta sin moneda recibe `409` en cuentas, movimientos, recurrentes, presupuestos, deudas, planes y reportes; `/me`, categorías, tipos de cuenta y `/public` funcionan. | backend CA-27, CA-28 |
| RN-06 | `GET /me` trae `currencyCode`, `currencyName`, `currencySymbol` (en `null` sin moneda) y ya no trae `academicProgramId` ni `academicProgramName`. | backend E3, CA-09, CA-13 |
| RN-07 | Los planes compartidos solo admiten participantes con la misma moneda; los `409` traen su `detail` y el front lo muestra tal cual. | backend E7, CA-32–CA-34 |
| RN-08 | `formatMoney` y `formatCompactMoney` toman por defecto la moneda de la sesión (`COP` si no hay); COP sin decimales, las demás con los decimales de `Intl`. En los ejes de las gráficas el número compacto va sin símbolo. | `conventions.md` §Dinero, C-07 |
| RN-09 | La guarda de moneda pendiente cubre las rutas cuyo API responde `409` sin moneda; `/profile` y `/categories` quedan fuera. | backend CA-27, CA-28, C-02 |
| RN-10 | La moneda se muestra como dato propio solo en el perfil; la barra superior no cambia. | C-06 |

## 5. Datos que se muestran

| Dato | Fuente | Formato |
|------|--------|---------|
| Opción de moneda | `GET /public/currencies` | «Dólar estadounidense (US$)» |
| Moneda base en el perfil | `GET /me` → `currencyName`, `currencySymbol` | «Dólar estadounidense (US$)» |
| Montos | todos los endpoints de finanzas | `formatMoney(value)` con la moneda de la sesión |

## 6. Pantallas y acciones

| Pantalla | Cambio |
|----------|--------|
| `/register` | Sin programa; Moneda obligatoria (`Autocomplete`), sin preselección y con la ayuda «No se puede cambiar después.». |
| `/profile` | Resumen con moneda base (solo lectura) y sin programa; tarjeta «Elige tu moneda base» (con confirmación) solo para la sesión de HU-04; se elimina `PreferencesForm` tal como está. |
| Rutas de finanzas y ahorro | Guarda de moneda pendiente (CA-12); `/categories` sin guarda. |
| Administración | Se eliminan Monedas y Programas (página, ruta, menú y servicios); `getHomeRoute` del ADMIN → `/admin/account-types`. |
| Planes de ahorro → Invitar | Ayuda de CA-19; `409` en el diálogo. |
| Todas las que muestran montos | Moneda de la sesión (HU-02). |
| `README` / `.claude` | Cuentas de demo `@example.com`; sin Icesi salvo la nota de origen y los documentos históricos. |

## 7. Dependencias

- Backend `feature/rest-personal-edition` implementado (claim `currency`, `GET /public/currencies` nuevo, `PUT /me/settings` solo con `currencyCode`).
- `feature/front-ux-forms` (MoneyField) unido a `dev` antes de empezar.

## 8. Fuera de alcance

- Conversión entre monedas o TRM (feature futuro `currency-conversion`).
- Cambiar la moneda base después de elegirla.
- Que deudas y aportes muevan el dinero de las cuentas (features futuros).
- Despliegue gratuito y capturas del README.

## 9. Preguntas abiertas

Ninguna.

## 10. Clarificaciones

### Ronda 1 — 2026-12-05

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | Tras elegir la moneda pendiente, ¿cómo se obtiene el claim? (P-01) | A) Cerrar sesión · B) Seguir y leer la moneda de `GET /me` | Cerrar sesión: es un caso raro y el token nuevo ya trae el claim. | HU-04, CA-14 |
| C-02 | ¿La guarda de moneda pendiente incluye `/categories`? | A) No · B) Sí | No: el backend permite categorías sin moneda (CA-28). | CA-12, RN-09, §6 |
| C-03 | ¿Qué selector de moneda se usa? (P-02) | A) `Autocomplete` · B) `CatalogSelect` | `Autocomplete` con búsqueda, compartido por el registro y el perfil. | CA-02, CA-13 |
| C-04 | ¿Hasta dónde se quita la mención a la universidad? | A) Conservar crédito e historia · B) Quitar el crédito · C) Quitar todo | Se conservan la nota de origen del `README` y los documentos históricos, en línea con C-11 del backend. | CA-23, §6 |

### Ronda 2 — 2026-12-05

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-05 | ¿Cómo se protege la elección irreversible de moneda? | A) Diálogo en el perfil y ayuda en el registro · B) Solo texto | `ConfirmDialog` en el perfil; ayuda bajo el campo en el registro. | CA-02, CA-13, CA-14, CA-24 |
| C-06 | ¿La moneda se muestra en la barra superior? (P-03) | A) Solo en el perfil · B) También en la barra | Solo en el perfil. | CA-10, RN-10 |
| C-07 | ¿Cómo caben los símbolos largos en los ejes? (P-04) | A) Eje sin símbolo · B) Ensanchar el eje | Eje con número compacto sin símbolo; tooltips y totales lo llevan. | CA-06, RN-08 |

**Cambios aplicados a la spec**

- CA-02, CA-06, CA-12, CA-13, CA-14 y CA-23 reescritos; CA-24 (confirmación) agregado en HU-04.
- CA-08 redactado de nuevo para que sea verificable, sin cambiar su alcance.
- RN-08 ajustada; RN-09 y RN-10 agregadas; §6 actualizada; preguntas P-01 a P-04 cerradas.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` §Dinero: los montos usan la moneda de la sesión (ya no siempre `COP`); ejes sin símbolo. §Autorización y §Diseño: revisar menciones a catálogos eliminados.
- `architecture.md`: claim `currency`, guarda de moneda pendiente, rutas y ruta de inicio del ADMIN, mapa de recursos por feature.
- `prd.md`: propósito, usuarios y cuentas semilla sin Icesi, ni monedas ni programas.
- SDD del backend (`specs/personal-edition.md` §7): la frase «el frontend la toma del perfil» ya no aplica; el front pide iniciar sesión de nuevo.
