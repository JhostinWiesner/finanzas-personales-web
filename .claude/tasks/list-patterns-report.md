# Informe de implementación: Patrones de listas

| Campo | Valor |
|-------|-------|
| Slug | `list-patterns` |
| Rama | `feature/front-list-patterns` |
| Fecha de inicio | 2026-12-06 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `EmptyState` (`message`, `action`) | `components/` | vacío en tabla y tarjetas, con «Quitar filtros» |
| `MoneyText`, `getCodeInfo`, `formatDate`, `formatPercent` | `components/`, `constants/`, `utils/` | montos y chips en las tarjetas |
| `FinanceActions` | `pages/transactions/components/` | acciones de Movimientos, Recurrentes y Presupuestos (tabla y tarjeta) |
| `ToggleButtonGroup` de MUI | — | base de `SegmentedFilter` |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `DataTable` | `components/` | `renderCard`, `emptyAction` |
| `domainCodes.js` | `constants/` | `plural` y `codeFilterOptions` |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `SegmentedFilter`, `ListCard`, `DataTableCards` | Solo existían un `ToggleButtonGroup` suelto en Movimientos y `TransactionCards` con datos mezclados con estructura. |

### Contradicciones entre el código, la memoria y el backend

- `RecurringPage` ya tenía un filtro de estado (resuelto como C-05 en la spec).
- `codeOptions` (`transactionFields.js`) devuelve solo `label`; no se toca: sirve a los formularios. `codeFilterOptions` es aparte porque usa `plural`.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `017b7cf` | domainCodes.js | lint y build OK | — |
| T02 | `f64414e` | SegmentedFilter.jsx | lint y build OK; prueba visual en T05 | — |
| T03 | `1a1bfc9` | ListCard.jsx | lint y build OK; prueba visual en T05 | — |
| T04 | `778ea72` | DataTable.jsx, DataTableCards.jsx | lint y build OK; sin renderCard igual que antes | DataTable dividido en Grid y Pager por complejidad (RN-04) |
| T05 | `e43046c` | TransactionCard.jsx, TransactionFilters.jsx, TransactionsPage.jsx; se elimina TransactionCards.jsx | lint y build OK; recorrido en navegador pendiente de la persona | El filtro de tipo también cuenta para «Quitar filtros» |
| T06 | `8791c14` | AccountActions, AccountCard, AccountStatusChip (nuevos), AccountsPage | lint y build OK; recorrido en navegador pendiente de la persona | Se agregó AccountStatusChip (no estaba en la tarea) para compartir el chip entre tabla y tarjeta |
| T07 | `45d76db` | RecurringCard, NextDate, RecurringStatusChip (nuevos), RecurringPage | lint y build OK; recorrido en navegador pendiente de la persona (status al backend, 320 px) | Se agregó RecurringStatusChip; mensaje de vacío sin filtro nuevo |
| T08 | `e407f43` | BudgetCard.jsx, BudgetsPage.jsx | lint y build OK; recorrido en navegador pendiente de la persona | — |
| T09 | `680cb0f` | DebtCard.jsx, DebtFilters.jsx, DebtsPage.jsx | lint y build OK; recorrido en navegador pendiente de la persona | Se extrajo DebtsList en DebtsPage por complejidad |
| T10 | `123ec82` | PaymentCard, PaymentActions (nuevos), DebtPaymentsSection | lint y build OK; recorrido en navegador pendiente de la persona | Se agregó PaymentActions para compartir los botones |
| T11 | `96136bb` | PlanCard.jsx, SavingsPlansPage.jsx | lint y build OK; recorrido en navegador pendiente de la persona | — |
| T12 | `8c0c0cc` | InvitationActions, InvitationCard (nuevos), InvitationsPage | lint y build OK; recorrido en navegador pendiente de la persona | — |
| T13 | `12dc4e4` | ContributionCard, WithdrawButton (nuevos), ContributionsSection | lint y build OK; recorrido en navegador pendiente de la persona | Se agregó WithdrawButton para compartir el botón |
| T14 | `7e1b2f6` | CategoryCard, CategoryActions, CategoryChips (nuevos), CategoryFilters, CategoriesPage | lint y build OK; recorrido en navegador pendiente de la persona | Se extrajeron CategoryActions y CategoryChips para compartir tabla y tarjeta |
| T15 | `5c2a630` | conventions.md, architecture.md | lectura: coincide con las props reales | — |
| T17 | (este commit) | RowActions, RecurringActions (nuevos); acciones de 7 pantallas; se elimina FinanceActions | lint y build OK; recorrido en navegador pendiente | Tarea agregada tras revisar las tarjetas (C-08, C-09) |

## 3. Verificación final (T16)

- `npm run lint` (0 errores, 0 avisos) y `npm run build` en verde; ningún archivo pasa de 250 líneas.
- Recorrido en navegador hecho por la persona (2026-12-06): filtros, tarjetas, acciones y escritorio. Ajustes que salieron del recorrido: tarjetas como cajas con pie de acciones (C-08), `RowActions` unificado (C-09) y relleno gris en las acciones de texto.
- Estados de spec, plan y tasks: `Implementado`.
