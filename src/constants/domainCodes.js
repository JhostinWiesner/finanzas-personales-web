/**
 * Códigos del dominio que devuelve el API → etiqueta en español y color de Chip del tema.
 * Tabla completa en .claude/memory/conventions.md («Dinero, fechas y códigos del dominio»).
 * Responsable: Persona C
 *
 * Criterio de color: activo/aceptado/ingreso/me deben → success; gasto/yo debo/rechazado → error;
 * pendiente/invitado/suspendido → warning; cerrado/archivado/retirado → default.
 * Niveles de presupuesto: en rango → success; cerca del tope → warning; excedido → error.
 *
 * Filtros: `plural` es el texto de las opciones de un SegmentedFilter; se lee con codeFilterOptions(TABLA, orden?).
 *
 * Uso: const info = getCodeInfo(DEBT_STATUSES, debt.status);
 *      <Chip label={info.label} color={info.color} size="small" />
 */
export const CATEGORY_TYPES = {
  I: { label: 'Ingreso', plural: 'Ingresos', color: 'success' },
  G: { label: 'Gasto', plural: 'Gastos', color: 'error' },
};

export const ACCOUNT_STATUSES = {
  A: { label: 'Activa', plural: 'Activas', color: 'success' },
  R: { label: 'Archivada', plural: 'Archivadas', color: 'default' },
};

export const RECURRING_FREQUENCIES = {
  S: { label: 'Semanal', color: 'default' },
  Q: { label: 'Quincenal', color: 'default' },
  M: { label: 'Mensual', color: 'default' },
  T: { label: 'Trimestral', color: 'default' },
  SM: { label: 'Semestral', color: 'default' },
  A: { label: 'Anual', color: 'default' },
};

export const RECURRING_STATUSES = {
  A: { label: 'Activo', plural: 'Activos', color: 'success' },
  S: { label: 'Suspendido', plural: 'Suspendidos', color: 'warning' },
  B: { label: 'Descontinuado', plural: 'Descontinuados', color: 'default' },
};

export const DEBT_TYPES = {
  D: { label: 'Yo debo', plural: 'Yo debo', color: 'error' },
  A: { label: 'Me deben', plural: 'Me deben', color: 'success' },
};

export const DEBT_STATUSES = {
  P: { label: 'Pendiente', plural: 'Pendientes', color: 'warning' },
  C: { label: 'Cerrada', plural: 'Cerradas', color: 'default' },
};

export const SAVINGS_PLAN_SHARED = {
  S: { label: 'Compartido', color: 'primary' },
  N: { label: 'Individual', color: 'default' },
};

export const SAVINGS_PLAN_STATUSES = {
  A: { label: 'Activo', color: 'success' },
  C: { label: 'Cerrado', color: 'default' },
  R: { label: 'Archivado', color: 'default' },
};

export const PARTICIPANT_STATUSES = {
  invited: { label: 'Invitado', color: 'warning' },
  accepted: { label: 'Aceptado', color: 'success' },
  rejected: { label: 'Rechazado', color: 'error' },
  withdrawn: { label: 'Retirado', color: 'default' },
};

export const CONTRIBUTION_STATUSES = {
  A: { label: 'Activo', color: 'success' },
  R: { label: 'Retirado', color: 'default' },
};

export const BUDGET_ALERT_LEVELS = {
  OK: { label: 'En rango', color: 'success' },
  NEAR: { label: 'Cerca del tope', color: 'warning' },
  EXCEEDED: { label: 'Excedido', color: 'error' },
};

/** Etiqueta y color de un código; si no está en la tabla, el código tal cual y color neutro. */
export function getCodeInfo(table, code) {
  return table[code] ?? { label: code ?? '', color: 'default' };
}

/**
 * Opciones de un SegmentedFilter a partir de una tabla de códigos: `plural` si existe, si no `label`.
 * `order` (arreglo de códigos) fija el orden; sin él, el de la tabla.
 */
export function codeFilterOptions(table, order = Object.keys(table)) {
  return order.map((code) => ({ value: code, label: table[code].plural ?? table[code].label }));
}
