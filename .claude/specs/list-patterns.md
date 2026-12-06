# Spec: Patrones de listas — filtros segmentados y tarjetas en celular (list-patterns)

| Campo | Valor |
|-------|-------|
| Slug | `list-patterns` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-12-06 |
| Fuentes | `components/DataTable.jsx`; `pages/transactions/components/TransactionFilters.jsx`, `TransactionCards.jsx`; `DebtFilters.jsx`, `CategoryFilters.jsx`; páginas de cuentas, deudas, recurrentes, presupuestos, planes, invitaciones y categorías; `constants/domainCodes.js`; `specs/ui-polish.md` (HU-03 celular); `specs/brand-theme.md`. No consume endpoints nuevos. |

## 1. Contexto y objetivo

En `ux-forms` la página de Movimientos ganó dos mejoras:

- Un filtro de tipo como botones segmentados (Todos / Gastos / Ingresos) en lugar de un `select`.
- Tarjetas en el celular en lugar de una tabla de 6 columnas que no cabe.

El resto de listados sigue con `select` para filtrar y con tablas que en el celular obligan a desplazarse de lado.

Este feature **convierte esas dos mejoras en piezas reutilizables** y las aplica donde aportan:

- **`SegmentedFilter`:** filtro de una opción entre pocas, visible siempre.
- **Tarjetas dentro de `DataTable`:** la misma tabla de siempre en escritorio y tarjetas en celular, con una sola fuente de carga, vacío, error, clic y paginación.

No cambia datos, endpoints ni reglas de filtrado: solo cómo se presentan.

**Qué no se extrae:** los chips de filtros activos y el panel de filtros (`Drawer`/`Collapse`) siguen siendo de Movimientos. Solo tienen sentido cuando los filtros están escondidos en un panel, y las demás páginas tienen pocos filtros, siempre visibles.

## 2. Actores y visibilidad

| Actor | Qué cambia |
|-------|------------|
| USER (`laura.perez@example.com`) | Filtros segmentados y tarjetas en celular en Cuentas, Movimientos, Recurrentes, Presupuestos, Deudas, Planes, Invitaciones y Categorías. |
| ADMIN | Categorías globales con el filtro de tipo segmentado; administración sin cambios. |
| Sin permisos | Sin cambios (no ve listados). |

## 3. Historias de usuario

### HU-01: Filtrar con un toque
Como persona usuaria quiero ver todas las opciones de un filtro a la vista para cambiar con un toque, sin abrir un menú.

**Criterios de aceptación**

- **CA-01** — Dado `components/SegmentedFilter`, cuando se usa, entonces recibe `value`, `onChange(next)`, `options: [{ value, label }]`, `allLabel` («Todos», «Todas») y `aria-label`; la opción «todos» vale `''` hacia fuera, de modo que las funciones de filtrado actuales (`value === '' → sin filtro`) no cambian.
- **CA-02** — Dado el componente, cuando se pulsa la opción ya activa, entonces sigue activa (un `ToggleButtonGroup` exclusivo emite `null`; se ignora).
- **CA-03** — Dado un ancho de 320 px, cuando las opciones no caben, entonces el grupo ocupa todo el ancho y se desplaza horizontalmente dentro de sí mismo sin desbordar la página.
- **CA-04** — Dados los filtros de cada página, cuando se migran, entonces quedan así (en Categorías, en celular las pestañas de alcance van en una fila y el filtro de tipo en otra debajo, C-04):

| Página | Filtro | Opciones |
|--------|--------|----------|
| Movimientos | Tipo | Todos · Gastos · Ingresos (ya existe; pasa a usar el componente) |
| Cuentas | Estado | Todas · Activas · Archivadas |
| Deudas | Tipo | Todas · Yo debo · Me deben |
| Deudas | Estado | Todas · Pendientes · Cerradas |
| Categorías | Tipo | Todos · Gastos · Ingresos (las pestañas de alcance se quedan) |
| Recurrentes | Estado | Todos · Activos · Suspendidos · Descontinuados (hoy es un `select` dentro de `RecurringPage`; son las opciones más largas de la app y se prueban a 320 px, C-05) |

- **CA-05** — Dados los textos de las opciones, cuando se escriben, entonces salen de `constants/domainCodes.js` en plural cuando el código lo permite, sin duplicar etiquetas sueltas en cada página: cada código usado en un filtro lleva un campo `plural` (C-02).
- **CA-06** — Dado un filtro que deja la lista vacía, cuando se ve, entonces el `EmptyState` dice «No hay \<registros\> con estos filtros.» con la acción «Quitar filtros», distinto del vacío sin datos («Aún no tienes cuentas.» + crear).

### HU-02: Listas legibles en el celular
Como persona usuaria quiero ver cada registro completo en el celular, sin desplazarme de lado por una tabla.

**Criterios de aceptación**

- **CA-07** — Dado `DataTable`, cuando recibe la prop nueva `renderCard(row)` y la pantalla es menor que `md`, entonces muestra una lista de tarjetas separadas por `Divider` dentro del mismo `Paper` en vez de la tabla; sin `renderCard`, o desde `md`, se ve la tabla como hoy.
- **CA-08** — Dado el modo tarjetas, cuando está cargando, vacío o paginado, entonces usa el mismo indicador, el mismo `EmptyState` y la misma `TablePagination` («1–20 de 57») que la tabla; y si hay `onRowClick`, un `ButtonBase` con foco visible envuelve `title`, `subtitle`, `trailing` y `meta` y hace lo mismo que la fila; `actions` queda fuera del botón, en un pie con fondo suave dentro de la misma caja (C-06, C-08).
- **CA-09** — Dado `components/ListCard`, cuando una página arma su tarjeta, entonces usa esta estructura fija: `title` (una línea con `…`), `subtitle` (texto secundario), `trailing` (monto o progreso, sin recortar, alineado a la derecha), `meta` (fecha o chips de estado, en una fila que puede partirse) y `actions` (abajo a la derecha). Ninguna página arma su propio `Box` de tarjeta. Dentro del área clicable no puede haber nada interactivo: los chips de estado no son clicables y no llevan `onClick` (C-06).
- **CA-15** — Dadas las acciones de una fila o tarjeta, cuando se ven, entonces usan un solo componente, `components/RowActions`: editar (lápiz) y eliminar (papelera) siempre como icono neutro con `aria-label` «Editar \<nombre\>» (la papelera se pone roja al pasar o enfocar), y las acciones del dominio («Confirmar», «Retirar») como botones de texto antes de los iconos (C-09). «Ver saldo» de Cuentas se elimina: el clic en la fila o tarjeta ya abre el saldo. Aceptar y Rechazar de Invitaciones siguen como texto.
- **CA-10** — Dadas las acciones de una tarjeta clicable (editar, eliminar), cuando se ven, entonces están fuera del área clicable, de modo que pulsarlas no dispara el clic de la tarjeta; el orden de Tab es primero el área de la tarjeta y luego sus acciones (se verifica con teclado). El `stopPropagation` queda solo para el modo tabla, donde la fila clicable sí contiene los botones (C-06).
- **CA-11** — Dadas las páginas, cuando se ven en celular, entonces sus tarjetas muestran:

| Página | `title` | `subtitle` | `trailing` | `meta` |
|--------|---------|------------|------------|--------|
| Movimientos | descripción o categoría | categoría · cuenta | monto con color | fecha |
| Cuentas | nombre | tipo | saldo actual | chip de estado |
| Recurrentes | nombre | categoría · cuenta · frecuencia | monto con color | «Próximo cobro» con su chip (Atrasado / Hoy / En N días) y estado |
| Presupuestos | categoría | «$ X de $ Y» | % de ejecución | barra de progreso y «Excedido por…» si aplica |
| Deudas | contraparte | chip de tipo | monto con color | vencimiento y chip de estado |
| Planes de ahorro | nombre | modalidad · propietario (si es compartido) | meta | fecha objetivo y estado |
| Invitaciones | plan | propietario | — | botones Aceptar / Rechazar en `actions` |
| Categorías | nombre | — | — | chips de tipo y alcance |

- **CA-12** — Dado `TransactionCards.jsx`, cuando termina la migración, entonces se elimina y Movimientos usa `DataTable` con `renderCard`, sin cambiar su comportamiento (paginación del backend, acciones, colores).
- **CA-13** — Dadas las tablas internas de abonos de una deuda y de aportes de un plan, cuando se ven en celular, entonces usan `DataTable` con `renderCard` y `ListCard` (abono/aporte: `title` fecha o aportante, `trailing` monto con `MoneyText`, `actions` editar/eliminar donde hoy existan). La tabla de participantes de un plan y las de administración siguen como tabla (C-03).
- **CA-14** — Dado el modo oscuro de `brand-theme`, cuando se ven las tarjetas y los filtros, entonces se leen igual que en claro (sin colores sueltos).

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | El cambio tabla ↔ tarjetas ocurre en el breakpoint `md` del tema, el mismo que ya usa Movimientos. | `TransactionsPage` |
| RN-02 | Los filtros siguen aplicándose como hoy: en el cliente para cuentas, deudas y categorías; en el backend para movimientos y recurrentes (al cambiar la opción se sigue enviando `status` y se recarga). | specs de cada módulo |
| RN-03 | Un monto en una tarjeta usa `MoneyText` con el mismo color que en la tabla (verde ingreso / «me deben», rojo gasto / «yo debo»). | `ui-polish` CA-03 |
| RN-04 | Los componentes nuevos respetan los límites de ESLint (complejidad ≤ 10, 120 líneas por función, 250 por archivo); `DataTable` delega el modo tarjetas en un subcomponente si se acerca al límite. | `conventions.md` |

## 5. Datos que se muestran

Los mismos de cada tabla; no se agrega ni quita ningún dato, solo cambia su disposición (CA-11).

## 6. Pantallas y acciones

| Pieza | Cambio |
|-------|--------|
| `components/SegmentedFilter.jsx` (nuevo) | Filtro segmentado de HU-01. |
| `components/ListCard.jsx` (nuevo) | Estructura de tarjeta de CA-09. |
| `components/DataTable.jsx` | Prop `renderCard`; modo tarjetas en `< md`. |
| `TransactionFilters.jsx` | Usa `SegmentedFilter`. |
| `TransactionCards.jsx` | Se elimina. |
| `DebtFilters.jsx`, `CategoryFilters.jsx`, filtros de `AccountsPage` y `RecurringPage` | Pasan a `SegmentedFilter`. |
| Páginas de CA-11 y tablas de abonos y aportes (CA-13) | Agregan `renderCard` con `ListCard`. |
| `constants/domainCodes.js` | Campo `plural` en los códigos usados por filtros (CA-05). |

## 7. Dependencias

- `brand-theme` en `dev` (ya fusionado).
- Ningún paquete nuevo.

## 8. Fuera de alcance

- Filtros nuevos (por ejemplo, estado en Planes de ahorro): solo se migran los que existen (C-01).
- Chips de filtros activos y panel de filtros fuera de Movimientos.
- Ordenar desde las tarjetas.
- Tarjetas en la tabla de participantes y en administración (CA-13).

## 9. Preguntas abiertas

Ninguna.

## 10. Clarificaciones

### Ronda 1 — 2026-12-06

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿Filtros de estado nuevos en Recurrentes y Planes? | A) No, solo migrar · B) Sí, en ambas · C) Solo Recurrentes | A) Solo se migran los existentes; es un cambio de presentación. | §8 |
| C-02 | ¿Origen de las etiquetas del filtro? | A) Campo `plural` en `domainCodes` · B) Escribirlas en cada página | A) Campo `plural` en `domainCodes`: una sola fuente. | CA-05, §6 |
| C-03 | ¿Abonos y aportes como tarjetas en celular? | A) No · B) Sí, abonos y aportes · C) Solo aportes | B) Abonos y aportes pasan a tarjetas; participantes y administración siguen en tabla. | CA-13, §6, §8 |
| C-04 | ¿Pestañas de alcance y filtro de tipo en Categorías en celular? | A) Dos filas · B) Tipo dentro de las pestañas | A) Dos filas; cada control conserva su función. | CA-04 |
| C-05 | Recurrentes ya tiene un filtro de estado dentro de la página (la spec decía que no). ¿Se migra? | A) Sí · B) Dejarlo como `select` | A) Se migra a `SegmentedFilter`; filtra en el backend (RN-02). C-01 queda solo para Planes de ahorro. | CA-04, RN-02, §6, §8 |
| C-06 | `ButtonBase` no puede contener los botones de acción (HTML inválido). ¿Dónde van? | A) Fuera del área clicable · B) Dentro con `stopPropagation` | A) `actions` fuera del botón, en su fila con `Divider`; `stopPropagation` solo en la tabla. | CA-08, CA-09, CA-10 |
| C-08 | Tras probarlo: el `Divider` entre información y acciones se confunde con el que separa tarjetas, y los botones de color se confunden con los montos verdes y rojos. | A) Mantener · B) Cada tarjeta como caja con borde y espacio entre ellas, acciones en un pie con fondo, botones neutros | B) `ListCard` es un `Paper` outlined con pie de acciones; `DataTableCards` separa con espacio, sin `Divider`; `FinanceActions` con `neutral` en las tarjetas. | CA-08, CA-09, CA-14 |
| C-09 | Acciones como iconos en unas páginas y como texto en otras. ¿Una sola forma? | A) Todo icono · B) Todo texto · C) Editar y eliminar como icono, el resto como texto | C) Un solo `RowActions`; lápiz y papelera como icono, acciones del dominio con palabras; se quita «Ver saldo». | CA-15 |
| C-07 | ¿Cuándo se documenta en `conventions.md` y `architecture.md`? | A) Antes · B) En la última tarea | B) En la última tarea, corta: qué es cada pieza, cuándo usarla y un ejemplo, según lo implementado. | §7 |

**Cambios aplicados a la spec**

- CA-05: plurales desde `domainCodes`; CA-13 reescrito (abonos y aportes con tarjetas); CA-04 con la regla de dos filas.
- §6 suma `domainCodes.js` y las tablas de abonos y aportes; §8 ajustado; §9 sin preguntas.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` y `architecture.md`: nota corta sobre `plural`, `codeFilterOptions`, `renderCard` y `emptyAction`, en la última tarea (C-07).
