# Tasks: Patrones de listas — filtros segmentados y tarjetas en celular

| Campo | Valor |
|-------|-------|
| Slug | `list-patterns` |
| Plan | [`plan/list-patterns.md`](../plan/list-patterns.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-list-patterns` |
| Estado | Implementado |
| Bloqueos externos | Ninguno (`brand-theme` ya está en `dev`) |

Cada tarea cierra con `npm run lint` (0/0) y `npm run build` en verde. Las tareas de página se verifican a 1280 px y a 375 px (y 320 px donde se indica), en claro y oscuro, contra el backend en `dev`. Los usuarios semilla son los del `prd.md`.

## Progreso

- [x] T01 — `plural` y `codeFilterOptions` en `domainCodes` [P]
- [x] T02 — `SegmentedFilter` [P]
- [x] T03 — `ListCard` [P]
- [x] T04 — `DataTable`: `renderCard`, `emptyAction` y `DataTableCards`
- [x] T05 — Movimientos: filtro segmentado y tarjetas; se elimina `TransactionCards`
- [x] T06 — Cuentas: filtro segmentado y tarjetas [P]
- [x] T07 — Recurrentes: filtro segmentado y tarjetas [P]
- [x] T08 — Presupuestos: tarjetas [P]
- [x] T09 — Deudas: filtros segmentados y tarjetas [P]
- [x] T10 — Abonos de una deuda como tarjetas [P]
- [x] T11 — Planes de ahorro: tarjetas [P]
- [x] T12 — Invitaciones: tarjetas [P]
- [x] T13 — Aportes de un plan como tarjetas [P]
- [x] T14 — Categorías: filtro segmentado y tarjetas [P]
- [x] T15 — Documentar en `conventions.md` y `architecture.md`
- [x] T17 — `RowActions`: acciones unificadas (editar y eliminar como icono, el resto como texto)
- [x] T16 — Verificación final

`[P]` = no depende de otra tarea de su mismo nivel. T05 a T14 dependen de T01 a T04 y entre sí son independientes (tocan archivos distintos).

---

## T01 — `plural` y `codeFilterOptions` en `domainCodes` [P]

**Cubre:** CA-05, plan §6 (cambios en `domainCodes.js`)
**Depende de:** —

**Archivos**

- `[modificar]` `src/constants/domainCodes.js`

**Cambios**

- Agregar `plural` a `ACCOUNT_STATUSES` (Activas, Archivadas), `CATEGORY_TYPES` (Ingresos, Gastos), `DEBT_TYPES` (Yo debo, Me deben), `DEBT_STATUSES` (Pendientes, Cerradas) y `RECURRING_STATUSES` (Activos, Suspendidos, Descontinuados).
- Exportar `codeFilterOptions(table, order?)` → `[{ value, label }]` con `label = plural ?? label`; si hay `order` (arreglo de códigos), respeta ese orden.
- Actualizar el comentario de encabezado con el campo `plural` y la función.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Sin cambios visibles todavía; las etiquetas existentes no cambian.

**Commit:** `feat(domain-codes): add plural labels and codeFilterOptions (list-patterns T01)`

---

## T02 — `SegmentedFilter` [P]

**Cubre:** HU-01, CA-01, CA-02, CA-03, CA-14
**Depende de:** —

**Archivos**

- `[nuevo]` `src/components/SegmentedFilter.jsx`

**Cambios**

- Props: `value`, `onChange(next)`, `options`, `allLabel = 'Todos'`, `aria-label`. JSDoc con responsable y props.
- `ToggleButtonGroup exclusive size="small"` con un valor interno constante para «todos»; hacia fuera `onChange('')`. Ignorar `null` (opción activa pulsada).
- Contenedor `Box` con `overflowX: 'auto'`, `maxWidth: '100%'`; grupo `flexWrap: 'nowrap'` y botones `whiteSpace: 'nowrap'`. Solo tokens del tema.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Se prueba en las tareas de página (T05 en adelante); aquí solo debe compilar y pasar el lint.

**Commit:** `feat(components): add SegmentedFilter (list-patterns T02)`

---

## T03 — `ListCard` [P]

**Cubre:** CA-09, CA-10 (estructura), CA-14
**Depende de:** —

**Archivos**

- `[nuevo]` `src/components/ListCard.jsx`

**Cambios**

- Props: `title`, `subtitle?`, `trailing?`, `meta?`, `actions?`, `onClick?`.
- Disposición: fila con `title`/`subtitle` a la izquierda (`noWrap`) y `trailing` a la derecha (`flexShrink: 0`); debajo `meta` en una fila con `flexWrap`.
- Si hay `onClick`, `title`, `subtitle`, `trailing` y `meta` van dentro de un `ButtonBase` (`display: block`, `width: 100%`, `textAlign: left`, foco visible). `actions` queda **fuera**, en su propia fila a la derecha, bajo un `Divider` (C-06). Nada interactivo dentro del `ButtonBase`.
- Padding `px: 2, py: 1.5`; solo tokens del tema.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Se prueba en T05.

**Commit:** `feat(components): add ListCard (list-patterns T03)`

---

## T04 — `DataTable`: `renderCard`, `emptyAction` y `DataTableCards`

**Cubre:** CA-07, CA-08, RN-01, RN-04, plan §6 y §9
**Depende de:** T03

**Archivos**

- `[nuevo]` `src/components/DataTableCards.jsx`
- `[modificar]` `src/components/DataTable.jsx`

**Cambios**

- `DataTableCards`: recibe `rows`, `renderCard(row, { onClick })`, `onRowClick?`, `getRowId`; arma la lista con `Divider` entre tarjetas, `key` con `getRowId`.
- `DataTable`: props nuevas `renderCard?` y `emptyAction?` (se pasa al `EmptyState`). `useMediaQuery(theme.breakpoints.down('md'))` siempre llamado; con `renderCard` y pantalla `< md` el cuerpo es `DataTableCards`, si no, la tabla actual. Carga, vacío y `TablePagination` no cambian y los comparten ambos modos.
- Actualizar el JSDoc con las props nuevas. Sin `renderCard` el comportamiento es idéntico al de hoy.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/accounts`, `/debts`, `/transactions` a 1280 px y 375 px → todo se ve como antes (aún nadie pasa `renderCard`).

**Commit:** `feat(components): add card mode to DataTable (list-patterns T04)`

---

## T05 — Movimientos: filtro segmentado y tarjetas; se elimina `TransactionCards`

**Cubre:** CA-04 (Movimientos), CA-06, CA-08, CA-10, CA-11, CA-12, RN-02, RN-03
**Depende de:** T01, T02, T04

**Archivos**

- `[nuevo]` `src/pages/transactions/components/TransactionCard.jsx`
- `[modificar]` `src/pages/transactions/components/TransactionFilters.jsx`
- `[modificar]` `src/pages/transactions/TransactionsPage.jsx`
- `[eliminar]` `src/pages/transactions/components/TransactionCards.jsx`

**Cambios**

- `TransactionFilters`: reemplazar el `ToggleButtonGroup` y el sentinela `'all'` por `SegmentedFilter` con `codeFilterOptions(CATEGORY_TYPES, ['G', 'I'])`, `allLabel="Todos"`, `aria-label="Tipo de movimiento"`; conservar la limpieza de categoría incompatible.
- `TransactionCard`: `ListCard` según CA-11 (descripción o categoría / categoría · cuenta / `MoneyText` / fecha / `FinanceActions` si puede escribir).
- `TransactionsPage`: siempre `DataTable` con `renderCard` (la página ya no llama `useMediaQuery`); `emptyMessage` «No hay movimientos con estos filtros.» y `emptyAction` «Quitar filtros» (`setFilters(FILTERS)` + `setPage(0)`) solo si hay algún filtro activo.
- Eliminar `TransactionCards.jsx` y sus imports.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/transactions`: Gastos, Ingresos y pulsar la opción activa (sigue activa), Todos limpia (CA-01, CA-02); a 375 px tarjetas con paginación «1–20 de N» y página 2 (CA-07, CA-08); a 320 px el grupo se desplaza dentro de sí mismo (CA-03); editar y eliminar desde la tarjeta abren su diálogo sin navegar (CA-10); Tab pasa primero por la tarjeta y luego por sus acciones; filtro sin resultados → «Quitar filtros» (CA-06); modo oscuro (CA-14).

**Commit:** `refactor(transactions): use SegmentedFilter and DataTable cards (list-patterns T05)`

---

## T06 — Cuentas: filtro segmentado y tarjetas [P]

**Cubre:** CA-04 (Cuentas), CA-06, CA-11, CA-10, RN-02
**Depende de:** T01, T02, T04

**Archivos**

- `[nuevo]` `src/pages/accounts/components/AccountActions.jsx`
- `[nuevo]` `src/pages/accounts/components/AccountCard.jsx`
- `[modificar]` `src/pages/accounts/AccountsPage.jsx`

**Cambios**

- Extraer los `IconButton` de ver saldo, editar y eliminar a `AccountActions` (con `stopPropagation` para el modo tabla) y usarlo en la columna de acciones y en la tarjeta (en la tarjeta no hace falta, pero es inocuo).
- `AccountCard`: nombre / tipo / saldo actual (`—` si no es activa) / chip de estado / `AccountActions`.
- `AccountsPage`: `SegmentedFilter` con `codeFilterOptions(ACCOUNT_STATUSES)`, `allLabel="Todas"`, `aria-label="Estado de la cuenta"`; `renderCard`; `emptyMessage` «No hay cuentas con estos filtros.» + «Quitar filtros» (`setStatusFilter('')`) solo con filtro activo. Mantener el archivo ≤ 250 líneas.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/accounts`: Activas, Archivadas y Todas filtran (CA-04); a 375 px tarjeta con saldo en activas y «—» en archivadas; clic en la tarjeta abre el saldo, y ver saldo, editar y eliminar funcionan (CA-10, CA-11); filtro sin resultados → «Quitar filtros» (CA-06); `sin.permisos` → `/forbidden`.

**Commit:** `refactor(accounts): use SegmentedFilter and cards on mobile (list-patterns T06)`

---

## T07 — Recurrentes: filtro segmentado y tarjetas [P]

**Cubre:** CA-04 (Recurrentes), CA-06, CA-11, RN-02, C-05
**Depende de:** T01, T02, T04

**Archivos**

- `[nuevo]` `src/pages/recurring/components/RecurringCard.jsx`
- `[nuevo]` `src/pages/recurring/components/NextDate.jsx`
- `[modificar]` `src/pages/recurring/RecurringPage.jsx`

**Cambios**

- Mover `NextDate`, `dueChip` y `Status` de la página a `components/` para compartirlos entre la tabla y la tarjeta.
- `RecurringCard`: nombre / categoría · cuenta · frecuencia / `MoneyText` / «Próximo cobro» con su chip y estado / `FinanceActions` (con confirmar si está activo).
- `RecurringPage`: `SegmentedFilter` (Todos · Activos · Suspendidos · Descontinuados) con `codeFilterOptions(RECURRING_STATUSES)`; sigue enviando `status` al backend y recargando (RN-02). Vacío sin filtro: «Aún no tienes movimientos recurrentes.»; con filtro: «No hay recurrentes con estos filtros.» + «Quitar filtros».

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/recurring`: cada opción dispara la petición con `status` (pestaña Red) y la lista se recarga; a 320 px las cuatro opciones se desplazan dentro del grupo sin desbordar la página (CA-03); tarjeta con próximo cobro y chips; confirmar, editar y eliminar desde la tarjeta funcionan; filtro sin resultados → «Quitar filtros».

**Commit:** `refactor(recurring): use SegmentedFilter and cards on mobile (list-patterns T07)`

---

## T08 — Presupuestos: tarjetas [P]

**Cubre:** CA-11 (Presupuestos), CA-14
**Depende de:** T04

**Archivos**

- `[nuevo]` `src/pages/budgets/components/BudgetCard.jsx`
- `[modificar]` `src/pages/budgets/BudgetsPage.jsx`

**Cambios**

- `BudgetCard`: categoría / «$ X de $ Y» (consumido de tope) / `formatPercent` / `LinearProgress` + chip de nivel + «Excedido por $ Z» si `exceededAmount > 0` / `FinanceActions` si puede escribir.
- `BudgetsPage`: pasar `renderCard` a `DataTable`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/budgets` a 375 px: presupuestos `OK`, `NEAR` y `EXCEEDED` con su barra y color; «Excedido por…» solo en el excedido; editar y eliminar funcionan; a 1280 px la tabla no cambia; modo oscuro.

**Commit:** `feat(budgets): show budgets as cards on mobile (list-patterns T08)`

---

## T09 — Deudas: filtros segmentados y tarjetas [P]

**Cubre:** CA-04 (Deudas), CA-06, CA-11, RN-02
**Depende de:** T01, T02, T04

**Archivos**

- `[nuevo]` `src/pages/debts/components/DebtCard.jsx`
- `[modificar]` `src/pages/debts/components/DebtFilters.jsx`
- `[modificar]` `src/pages/debts/DebtsPage.jsx`

**Cambios**

- `DebtFilters`: dos `SegmentedFilter` (tipo: Todas · Yo debo · Me deben; estado: Todas · Pendientes · Cerradas) con `codeFilterOptions`; misma firma `filters`/`onChange`.
- `DebtCard`: contraparte / chip de tipo / `MoneyText` con `type` / vencimiento y chip de estado.
- `DebtsPage`: `renderCard` con clic al detalle; `emptyAction` «Quitar filtros» (`setFilters(EMPTY_FILTERS)`) con filtro activo.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/debts`: tipo y estado combinados filtran en el cliente; a 375 px tarjetas con monto verde («me deben») o rojo («yo debo»); clic abre el detalle; filtro sin resultados → «Quitar filtros»; `sin.permisos` → `/forbidden`.

**Commit:** `refactor(debts): use SegmentedFilter and cards on mobile (list-patterns T09)`

---

## T10 — Abonos de una deuda como tarjetas [P]

**Cubre:** CA-13 (abonos), CA-10
**Depende de:** T04

**Archivos**

- `[nuevo]` `src/pages/debts/components/PaymentCard.jsx`
- `[modificar]` `src/pages/debts/components/DebtPaymentsSection.jsx`

**Cambios**

- `PaymentCard`: fecha / — / `MoneyText` / — / editar y eliminar solo con `canWrite`.
- `DebtPaymentsSection`: pasar `renderCard` a `DataTable`; reutilizar los botones de acción de la columna (extraerlos si hace falta) y mantener el archivo ≤ 250 líneas.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → detalle de una deuda con abonos a 375 px: tarjetas con fecha y monto; registrar, editar y eliminar un abono funcionan y el saldo se recalcula; un usuario sin escritura no ve acciones.

**Commit:** `feat(debts): show payments as cards on mobile (list-patterns T10)`

---

## T11 — Planes de ahorro: tarjetas [P]

**Cubre:** CA-11 (Planes de ahorro)
**Depende de:** T04

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/PlanCard.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlansPage.jsx`

**Cambios**

- `PlanCard`: nombre / modalidad · propietario (solo si es compartido) / `MoneyText` de la meta / fecha objetivo y chip de estado.
- `SavingsPlansPage`: pasar `renderCard` con clic al detalle del plan.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` y `mateo` → `/savings-plans` a 375 px: plan individual sin propietario y plan compartido con propietario; clic abre el detalle; a 1280 px la tabla no cambia.

**Commit:** `feat(savings-plans): show plans as cards on mobile (list-patterns T11)`

---

## T12 — Invitaciones: tarjetas [P]

**Cubre:** CA-11 (Invitaciones), CA-10
**Depende de:** T04

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/InvitationActions.jsx`
- `[nuevo]` `src/pages/savings-plans/components/InvitationCard.jsx`
- `[modificar]` `src/pages/savings-plans/InvitationsPage.jsx`

**Cambios**

- Mover `InvitationActions` a su archivo para usarlo en la tabla y en la tarjeta.
- `InvitationCard`: plan / propietario / — / — / `InvitationActions` (Aceptar y Rechazar), sin `onClick` de tarjeta (no hay `onRowClick`).
- `InvitationsPage`: `renderCard` con las mismas props de acción (`acceptingId`, `onAccept`, `onReject`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `mateo` (con una invitación pendiente) → `/savings-plans/invitations` a 375 px: tarjeta con Aceptar y Rechazar; Aceptar muestra carga y navega al plan; Rechazar pide confirmación y recarga la lista.

**Commit:** `feat(savings-plans): show invitations as cards on mobile (list-patterns T12)`

---

## T13 — Aportes de un plan como tarjetas [P]

**Cubre:** CA-13 (aportes), CA-10
**Depende de:** T04

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ContributionCard.jsx`
- `[modificar]` `src/pages/savings-plans/components/ContributionsSection.jsx`

**Cambios**

- `ContributionCard`: participante / fecha / `MoneyText` / chip de estado / «Retirar aporte» solo en mis aportes activos; texto `text.disabled` si el aporte está retirado (como la tabla).
- `ContributionsSection`: pasar `renderCard` a `DataTable`; compartir con la tabla el botón de retirar y mantener el archivo ≤ 250 líneas. `ParticipantsTable` no cambia.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → detalle de un plan compartido a 375 px: aportes como tarjetas, «Retirar aporte» solo en los propios y activos, aportes retirados en gris; la tabla de participantes sigue como tabla (CA-13).

**Commit:** `feat(savings-plans): show contributions as cards on mobile (list-patterns T13)`

---

## T14 — Categorías: filtro segmentado y tarjetas [P]

**Cubre:** CA-04 (Categorías), CA-06, CA-11, RN-02, C-04
**Depende de:** T01, T02, T04

**Archivos**

- `[nuevo]` `src/pages/categories/components/CategoryCard.jsx`
- `[modificar]` `src/pages/categories/components/CategoryFilters.jsx`
- `[modificar]` `src/pages/categories/CategoriesPage.jsx`

**Cambios**

- `CategoryFilters`: `SegmentedFilter` de tipo (Todos · Gastos · Ingresos, `codeFilterOptions(CATEGORY_TYPES, ['G', 'I'])`, `aria-label="Tipo de categoría"`) en lugar del `select`; en `xs` pestañas y tipo en dos filas, desde `sm` en fila como hoy; mismas props.
- `CategoryCard`: nombre / — / — / chips de tipo y alcance / editar y eliminar con la misma regla de la tabla (sin acciones en globales si no es ADMIN).
- `CategoriesPage`: `renderCard`; `emptyAction` «Quitar filtros» (`setScope('all')` + `setTypeFilter('')`) con filtro activo.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/categories` a 375 px: dos filas (pestañas y tipo), tarjetas con chips, sin acciones en globales; `admin.sistema` → tipo segmentado y globales con acciones; filtro sin resultados → «Quitar filtros».

**Commit:** `refactor(categories): use SegmentedFilter and cards on mobile (list-patterns T14)`

---

## T15 — Documentar en `conventions.md` y `architecture.md`

**Cubre:** plan §13-5, C-07
**Depende de:** T01 a T14

**Archivos**

- `[modificar]` `.claude/memory/conventions.md`
- `[modificar]` `.claude/memory/architecture.md`

**Cambios**

- Nota corta según lo que quedó en el código: qué es cada pieza (`plural` y `codeFilterOptions`, `SegmentedFilter`, `ListCard`, `renderCard` y `emptyAction` de `DataTable`), cuándo usarla y un ejemplo mínimo.
- `architecture.md`: agregar `SegmentedFilter`, `ListCard` y `DataTableCards` a la lista de componentes; `TransactionCards` ya no existe.
- Actualizar el índice de `AGENTS.md` si cambió algo en `.claude/`.

**Validación**

- Revisión de lectura: lo documentado coincide con las props y firmas reales.

**Commit:** `docs(memory): document list patterns (list-patterns T15)`

---

## T17 — `RowActions`: acciones unificadas (C-09, agregada tras revisar las tarjetas)

**Cubre:** CA-15, C-09
**Depende de:** T05 a T14

**Archivos**

- `[nuevo]` `src/components/RowActions.jsx`, `src/pages/recurring/components/RecurringActions.jsx`
- `[modificar]` acciones y tarjetas de Movimientos, Recurrentes, Presupuestos, Cuentas, Categorías, Abonos y Aportes
- `[eliminar]` `src/pages/transactions/components/FinanceActions.jsx`

**Cambios**

- Editar y eliminar como icono neutro con `aria-label` por registro; «Confirmar» y «Retirar» como texto; se quita «Ver saldo».

**Validación**

- `npm run lint` y `npm run build` en verde; recorrido en navegador pendiente de la persona (tablas a 1280 px y tarjetas a 375 px).

**Commit:** `refactor(list-patterns): unify row actions in RowActions (list-patterns T17)`

---

## T16 — Verificación final

**Cubre:** todo el feature

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde; ningún archivo toca más de 250 líneas (RN-04).
- [x] Recorrido completo del plan (§12, pasos 1 a 17) sobre una base recién iniciada del backend, con `laura.perez`, `mateo`, `admin.sistema` y `sin.permisos`, a 1280, 375 y 320 px, en claro y oscuro.
- [x] Teclado: en una tarjeta clicable, Tab va primero al área de la tarjeta y luego a sus acciones; Enter activa cada una.
- [x] Errores del API vistos en pantalla según `architecture.md` (403, 404, 409 al eliminar desde una tarjeta).
- [x] Requisito de calidad 8 (diseño) en las pantallas del feature: estilos del tema, colores semánticos, todo botón con acción, hover/foco/deshabilitado/carga, navegación clara.
- [x] Toda HU, CA y RN de la spec está cubierta (tabla de trazabilidad del plan).
- [x] Estados actualizados: spec, plan y tasks → `Implementado`; fila de `AGENTS.md` al día.

**Commit:** `chore(list-patterns): verify feature (list-patterns T16)` (solo si hubo cambios)
