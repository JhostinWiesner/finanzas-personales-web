# Plan: Patrones de listas — filtros segmentados y tarjetas en celular

| Campo | Valor |
|-------|-------|
| Slug | `list-patterns` |
| Spec | [`specs/list-patterns.md`](../specs/list-patterns.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-list-patterns` |
| Estado | Implementado |
| Última actualización | 2026-12-06 |

## 1. Resumen y trazabilidad

Dos componentes nuevos en `components/` (`SegmentedFilter`, `ListCard`) y un modo tarjetas dentro de `DataTable` (prop `renderCard`, subcomponente `DataTableCards`). Cada página aporta una tarjeta propia en `pages/<feature>/components/<X>Card.jsx` que solo compone `ListCard`. Las acciones de fila se extraen a un componente que usan la tabla y la tarjeta, para no duplicarlas. No hay endpoints, servicios, hooks ni rutas nuevos: los filtros y la paginación siguen como hoy (RN-02).

| HU | Páginas | Componentes | Endpoints |
|----|---------|-------------|-----------|
| HU-01 (CA-01 a CA-06) | Movimientos, Cuentas, Deudas, Categorías, Recurrentes | `SegmentedFilter`, `domainCodes.codeFilterOptions`, `DataTable` (`emptyAction`) | ninguno nuevo |
| HU-02 (CA-07 a CA-14) | Movimientos, Cuentas, Recurrentes, Presupuestos, Deudas (+ abonos), Planes (+ aportes), Invitaciones, Categorías | `DataTable` (`renderCard`), `DataTableCards`, `ListCard`, una `<X>Card` por página | ninguno nuevo |

## 2. Rutas y navegación

Sin cambios en `router.jsx` ni en `navItems.js`.

## 3. Endpoints consumidos

Los mismos de cada listado. Sin cambios de contrato ni de backend.

## 4. Servicios

Sin cambios.

## 5. Hooks

Ninguno nuevo. `DataTable` usa `useMediaQuery(theme.breakpoints.down('md'))` de MUI, igual que `TransactionsPage` hoy (RN-01). Se llama siempre (los hooks no pueden ser condicionales) y solo se aplica si hay `renderCard`.

## 6. Componentes

**Nuevos reutilizables (`components/`)**

| Componente | Props | Por qué no basta uno existente |
|------------|-------|--------------------------------|
| `SegmentedFilter` | `value` (`''` = todos), `onChange(next)`, `options: [{ value, label }]`, `allLabel` (`'Todos'`), `'aria-label'` | Hoy cada página usa `TextField select`; Movimientos tiene un `ToggleButtonGroup` suelto con el sentinela `'all'`. |
| `ListCard` | `title`, `subtitle?`, `trailing?`, `meta?`, `actions?`, `onClick?` | Una sola estructura de tarjeta (CA-09); `TransactionCards` mezcla estructura y datos. |
| `DataTableCards` | `rows`, `renderCard(row, { onClick })`, `onRowClick?`, `getRowId` | Mantiene `DataTable` bajo el límite de 250 líneas (RN-04). Solo lo importa `DataTable`. |

**Cambios en existentes**

| Componente | Cambio |
|------------|--------|
| `DataTable` | Props nuevas `renderCard?(row, { onClick })` y `emptyAction?` (nodo que se pasa al `EmptyState`). Si `renderCard` y pantalla `< md`: el cuerpo es `DataTableCards` en vez de `TableContainer`. Carga, vacío y `TablePagination` se quedan donde están (una sola fuente, CA-08). |
| `constants/domainCodes.js` | `plural` en `ACCOUNT_STATUSES`, `CATEGORY_TYPES`, `DEBT_TYPES`, `DEBT_STATUSES` y `RECURRING_STATUSES`; función `codeFilterOptions(table, order?)` → `[{ value, label: plural ?? label }]`. Nota de encabezado y `conventions.md` actualizados (ver §13). |

**`SegmentedFilter` (comportamiento)**

- `ToggleButtonGroup exclusive size="small"` con `value={value === '' ? ALL : value}` y un valor interno constante `ALL` (que no sale del componente); `onChange` ignora `null` (CA-02) y emite `''` para «todos» (CA-01).
- Envuelto en un `Box` con `overflowX: 'auto'` y `maxWidth: '100%'`; el grupo no se parte (`flexWrap: 'nowrap'`, botones `whiteSpace: 'nowrap'`), así a 320 px se desplaza dentro de sí mismo (CA-03).

**`ListCard` (estructura)**

```
┌──────────────────────────────────────┐
│ title (noWrap, …)          trailing  │   Stack fila; trailing flexShrink 0, alineado a la derecha
│ subtitle (text.secondary, noWrap)    │
│ meta (fila flexWrap)                 │
│                          [actions]   │   Stack fila, justify flex-end
└──────────────────────────────────────┘
```

- El bloque `title`/`subtitle`/`meta` va dentro de un `ButtonBase` (`display: block`, `width: 100%`, `textAlign: left`, foco visible del tema) **solo si hay `onClick`**; `actions` queda **fuera** del `ButtonBase`, como hermano. Así no hay botones dentro de un botón (HTML inválido) y las acciones no disparan el clic de la tarjeta sin depender de `stopPropagation` (CA-10); las acciones que ya lo llaman lo conservan en la tabla.
- Solo tokens del tema (`text.secondary`, `divider`, `action.hover`); sin colores sueltos (CA-14).

**Tarjetas por página (`pages/<feature>/components/`)**

| Archivo | `title` / `subtitle` / `trailing` / `meta` / `actions` (CA-11) |
|---------|------------------------------------------------------------------|
| `transactions/components/TransactionCard.jsx` | descripción o categoría / categoría · cuenta / `MoneyText` con `type` / fecha / `FinanceActions` si puede escribir |
| `accounts/components/AccountCard.jsx` | nombre / tipo / saldo actual (`—` si no es activa) / chip de estado / `AccountActions` (ver, editar, eliminar) |
| `recurring/components/RecurringCard.jsx` | nombre / categoría · cuenta · frecuencia / `MoneyText` / «Próximo cobro» + chip de vencimiento + chip de estado / `FinanceActions` (con confirmar si activo) |
| `budgets/components/BudgetCard.jsx` | categoría / «$ X de $ Y» (consumido de tope) / `formatPercent` / `LinearProgress` + chip de nivel + «Excedido por $ Z» si `exceededAmount > 0` / `FinanceActions` |
| `debts/components/DebtCard.jsx` | contraparte / chip de tipo / `MoneyText` con `type` / «Vence …» + chip de estado / — |
| `debts/components/PaymentCard.jsx` (abonos) | fecha / — / `MoneyText` / — / editar y eliminar |
| `savings-plans/components/PlanCard.jsx` | nombre / modalidad · propietario si es compartido / `MoneyText` de la meta / fecha objetivo + chip de estado / — |
| `savings-plans/components/ContributionCard.jsx` (aportes) | participante / fecha / `MoneyText` / chip de estado / «Retirar aporte» en mis aportes activos; texto `text.disabled` si está retirado (igual que la tabla) |
| `savings-plans/components/InvitationCard.jsx` | plan / propietario / — / — / `InvitationActions` (Aceptar / Rechazar) |
| `categories/components/CategoryCard.jsx` | nombre / — / — / chips de tipo y alcance / editar y eliminar (misma regla de la tabla: sin acciones en globales si no es ADMIN) |

Los helpers que hoy viven dentro de cada página y que la tarjeta necesita (`renderCodeChip`, `NextDate`, `Progress`, `InvitationActions`, el render de saldo) se mueven a archivos de `components/` de esa página y se importan desde la tabla y la tarjeta; no se copian. Esto también baja el tamaño de `AccountsPage` (hoy ~240 líneas, el tope es 250).

**Eliminados:** `transactions/components/TransactionCards.jsx`.

**Se quedan sin cambio:** `ParticipantsTable`, `CatalogManager` y demás tablas de administración (CA-13).

## 7. Estado y flujo de datos

| Página | Cambio |
|--------|--------|
| Movimientos | `TransactionResults` deja de bifurcar: siempre `DataTable` con `renderCard={mobile ? card : undefined}` (el `mobile` sale de `DataTable`, la página ya no llama `useMediaQuery`). `changeFilter`/`setPage(0)` igual. «Quitar filtros» = `setFilters(FILTERS)` + `setPage(0)`. |
| Cuentas | `statusFilter` sigue como estado local; `SegmentedFilter` lo reemplaza; «Quitar filtros» = `setStatusFilter('')`. |
| Deudas | `DebtFilters` pasa a dos `SegmentedFilter` (tipo y estado); `filters` igual; «Quitar filtros» = `setFilters(EMPTY_FILTERS)`. |
| Categorías | `CategoryFilters`: pestañas de alcance y `SegmentedFilter` de tipo en dos filas (`Stack direction="column"` en `xs`; desde `sm` en fila como hoy, C-04); «Quitar filtros» = `setScope('all')` + `setTypeFilter('')`. |
| Recurrentes | Su filtro de estado (existe hoy y manda `status` al backend) pasa a `SegmentedFilter` (ver §13-1); «Quitar filtros» = `setStatus('')`. |
| Presupuestos, Planes, Invitaciones | Solo `renderCard`; sin filtros. |

Después de cada acción (crear, editar, eliminar, aceptar) nada cambia: las tarjetas reutilizan los mismos callbacks que las columnas.

## 8. Formularios

Ninguno nuevo.

## 9. Errores y estados

| Situación | Cómo se ve |
|-----------|------------|
| Cargando | Mismo `CircularProgress` de `DataTable` en tabla y en tarjetas. |
| Vacío sin filtros | Mensaje de cada página («Aún no tienes cuentas.» + crear), como hoy. |
| Vacío con filtros (CA-06) | `emptyMessage` «No hay \<registros\> con estos filtros.» + `emptyAction` = `Button` «Quitar filtros». Solo se pasa `emptyAction` si hay algún filtro activo. |
| Error de carga | `ErrorAlert` con «Reintentar», como hoy (las páginas lo manejan antes de `DataTable`). |
| Paginación (solo Movimientos) | `TablePagination` «1–20 de 57» debajo de las tarjetas. |

## 10. Permisos en la interfaz

Los mismos de las columnas: `actions` solo si `hasPermission(user, FINANCE_WRITE)`; en categorías, la regla `row.global && !isAdmin`; «Retirar aporte» solo en mis aportes activos. Los extractos de acciones reciben los mismos booleanos que hoy.

## 11. Diseño

- Tarjetas dentro del mismo `Paper variant="outlined"` de `DataTable`, separadas por `Divider`; padding `px: 2, py: 1.5` (como `TransactionCards`).
- Colores semánticos: igual que en la tabla (`MoneyText` con `type`; chips desde `getCodeInfo`).
- Textos de los filtros desde `codeFilterOptions`; `aria-label`: «Tipo de movimiento», «Estado de la cuenta», «Tipo de deuda», «Estado de la deuda», «Tipo de categoría», «Estado del recurrente». `allLabel`: «Todas» (cuentas, deudas, estados de recurrentes: «Todos»), «Todos» (tipos de movimiento y categoría).
- Orden de «Tipo» en Movimientos y Categorías: Todos · Gastos · Ingresos (`codeFilterOptions(CATEGORY_TYPES, ['G', 'I'])`).

## 12. Verificación manual

Backend en `dev` con base recién iniciada; frontend en `http://localhost:5173`. Cada recorrido se hace a **1280 px** y a **375 px** (y 320 px donde se indica), en claro y oscuro.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | `/transactions`: pulsar Gastos, luego Ingresos, luego pulsar de nuevo la opción activa | filtra por tipo; la opción activa no se deselecciona; Todos limpia | CA-01, CA-02, CA-04 |
| 2 | `laura.perez` | `/transactions` a 375 px con más de 20 movimientos | tarjetas con descripción, categoría · cuenta, monto con color y fecha; «1–20 de N» y la página 2 funciona | CA-07, CA-08, CA-11, CA-12 |
| 3 | `laura.perez` | Mismas pantallas a 320 px | el grupo de filtros se desplaza dentro de sí mismo, la página no se desborda | CA-03 |
| 4 | `laura.perez` | Editar y eliminar desde una tarjeta de movimiento | abre el diálogo correcto; la tarjeta no navega ni dispara otra acción | CA-10 |
| 5 | `laura.perez` | `/accounts`: Activas, Archivadas, Todas; tarjeta de una cuenta | filtra en el cliente; saldo actual en activas y «—» en archivadas; clic abre el saldo | CA-04, CA-08, CA-11 |
| 6 | `laura.perez` | `/accounts` con un filtro sin resultados | «No hay cuentas con estos filtros.» + «Quitar filtros» vuelve a la lista | CA-06 |
| 7 | `laura.perez` | `/debts`: tipo y estado combinados; tarjeta de una deuda | filtra; tarjeta con contraparte, chip de tipo, monto con color, vencimiento y estado; clic abre el detalle | CA-04, CA-08, CA-11 |
| 8 | `laura.perez` | Detalle de una deuda a 375 px | los abonos son tarjetas con fecha, monto, editar y eliminar; registrar y eliminar funcionan | CA-13 |
| 9 | `laura.perez` | `/recurring` a 375 px | tarjeta con próximo cobro y chips; confirmar/editar/eliminar funcionan; filtro de estado segmentado manda `status` | CA-04, CA-11, §13-1 |
| 10 | `laura.perez` | `/budgets` a 375 px | barra de progreso y «Excedido por…» en el presupuesto excedido | CA-11 |
| 11 | `laura.perez`, `mateo` | `/savings-plans`, plan compartido y plan individual; detalle | tarjeta con modalidad y propietario si es compartido; en el detalle, aportes como tarjetas y participantes como tabla; «Retirar aporte» solo en los propios | CA-11, CA-13 |
| 12 | `mateo` | `/savings-plans/invitations` con una invitación | tarjeta con Aceptar / Rechazar; aceptar navega al plan | CA-11 |
| 13 | `laura.perez` | `/categories` a 375 px | pestañas de alcance y tipo en dos filas; tarjetas con chips; sin acciones en globales | CA-04, CA-11, C-04 |
| 14 | `admin.sistema` | `/categories` | tipo segmentado; globales con acciones | HU-01 |
| 15 | `sin.permisos` | Abrir cualquier listado | redirige a `/forbidden` como hoy | §2 |
| 16 | todos | Modo oscuro a 375 px en las pantallas anteriores | tarjetas y filtros legibles, sin colores sueltos | CA-14 |
| 17 | — | `npm run lint` y `npm run build` | 0 errores, 0 warnings; ningún archivo pasa de 250 líneas | RN-04 |

## 13. Riesgos y decisiones

1. **Recurrentes ya tiene un filtro de estado** (`select` que manda `status` al backend). Aprobado migrarlo a `SegmentedFilter` (C-05, CA-04); sigue filtrando en el backend y es el caso a probar a 320 px.
2. **La tarjeta clicable no envuelve las acciones** (ver `ListCard`; C-06, CA-08 a CA-10 ya reescritos). El área clicable es todo menos la fila de acciones, que queda abajo con su `Divider`; el Tab va primero a la tarjeta y luego a sus acciones (se verifica con teclado). Alternativa descartada: `ButtonBase` total con `stopPropagation` (accesibilidad rota para lectores de pantalla).
3. **`renderCard(row, { onClick })`** recibe el clic de `DataTable` en vez de usar `cloneElement`; así `ListCard` queda explícito y sin magia.
4. **`mobile` vive en `DataTable`**, no en cada página; `TransactionsPage` y su `TransactionResults` se simplifican.
5. **`conventions.md` y `architecture.md`:** agregar a «Dinero, fechas y códigos del dominio» que `domainCodes` tiene `plural` y `codeFilterOptions`, y a «Componentes» que `DataTable` ofrece `renderCard`/`emptyAction`. Aprobado (C-07): se hace en la **última tarea**, corta (qué es cada pieza, cuándo usarla y un ejemplo), según lo que quedó en el código.
6. Sin cambios en el backend.
