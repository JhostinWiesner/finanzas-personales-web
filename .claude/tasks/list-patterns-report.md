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
| T01 | (ver git log) | domainCodes.js | lint y build OK | — |
| T02 | (ver git log) | SegmentedFilter.jsx | lint y build OK; prueba visual en T05 | — |
| T03 | (ver git log) | ListCard.jsx | lint y build OK; prueba visual en T05 | — |
| T04 | (ver git log) | DataTable.jsx, DataTableCards.jsx | lint y build OK; sin renderCard igual que antes | DataTable dividido en Grid y Pager por complejidad (RN-04) |
| T05 | (ver git log) | TransactionCard.jsx, TransactionFilters.jsx, TransactionsPage.jsx; se elimina TransactionCards.jsx | lint y build OK; recorrido en navegador pendiente de la persona | El filtro de tipo también cuenta para «Quitar filtros» |
| T06 | (ver git log) | AccountActions, AccountCard, AccountStatusChip (nuevos), AccountsPage | lint y build OK; recorrido en navegador pendiente de la persona | Se agregó AccountStatusChip (no estaba en la tarea) para compartir el chip entre tabla y tarjeta |
| T07 | (ver git log) | RecurringCard, NextDate, RecurringStatusChip (nuevos), RecurringPage | lint y build OK; recorrido en navegador pendiente de la persona (status al backend, 320 px) | Se agregó RecurringStatusChip; mensaje de vacío sin filtro nuevo |
| T08 | (ver git log) | BudgetCard.jsx, BudgetsPage.jsx | lint y build OK; recorrido en navegador pendiente de la persona | — |
| T09 | (ver git log) | DebtCard.jsx, DebtFilters.jsx, DebtsPage.jsx | lint y build OK; recorrido en navegador pendiente de la persona | Se extrajo DebtsList en DebtsPage por complejidad |
| T10 | (ver git log) | PaymentCard, PaymentActions (nuevos), DebtPaymentsSection | lint y build OK; recorrido en navegador pendiente de la persona | Se agregó PaymentActions para compartir los botones |
| T11 | (ver git log) | PlanCard.jsx, SavingsPlansPage.jsx | lint y build OK; recorrido en navegador pendiente de la persona | — |
| T12 | (ver git log) | InvitationActions, InvitationCard (nuevos), InvitationsPage | lint y build OK; recorrido en navegador pendiente de la persona | — |
| T13 | (ver git log) | ContributionCard, WithdrawButton (nuevos), ContributionsSection | lint y build OK; recorrido en navegador pendiente de la persona | Se agregó WithdrawButton para compartir el botón |
| T14 | (ver git log) | CategoryCard, CategoryActions, CategoryChips (nuevos), CategoryFilters, CategoriesPage | lint y build OK; recorrido en navegador pendiente de la persona | Se extrajeron CategoryActions y CategoryChips para compartir tabla y tarjeta |
| T15 | (ver git log) | conventions.md, architecture.md | lectura: coincide con las props reales | — |
