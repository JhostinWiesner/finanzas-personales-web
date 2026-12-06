/**
 * Helpers de autorización sobre el claim `authorities` del JWT.
 * Solo ocultan o deshabilitan elementos de la interfaz; la seguridad real la aplica el backend.
 * Responsable: Jhostin (Persona A)
 *
 * `authorities` mezcla roles con prefijo (`ROLE_ADMIN`, `ROLE_USER`) y permisos sin prefijo
 * (`FINANCE_READ`, …). Cada helper usa su propio espacio de nombres.
 */
export const ROLES = { ADMIN: 'ADMIN', USER: 'USER' };

export const PERMISSIONS = {
  FINANCE_READ: 'FINANCE_READ',
  FINANCE_WRITE: 'FINANCE_WRITE',
  SAVINGS_MANAGE: 'SAVINGS_MANAGE',
  CATALOG_ADMIN: 'CATALOG_ADMIN', // el ADMIN gestiona categorías globales y lee los tipos de cuenta
};

const ROLE_PREFIX = 'ROLE_';
// Permisos que dan acceso a las finanzas y, por tanto, exigen una moneda base.
const FINANCE_PERMISSIONS = [PERMISSIONS.FINANCE_READ, PERMISSIONS.FINANCE_WRITE, PERMISSIONS.SAVINGS_MANAGE];

/** ¿El usuario tiene el rol? Se escribe sin prefijo: `hasRole(user, ROLES.ADMIN)`. */
export function hasRole(user, role) {
  return Boolean(user && role && user.authorities?.includes(`${ROLE_PREFIX}${role}`));
}

/** ¿El usuario tiene el permiso? Se rechazan textos con el prefijo de rol. */
export function hasPermission(user, permission) {
  return Boolean(
    user && permission && !permission.startsWith(ROLE_PREFIX) && user.authorities?.includes(permission),
  );
}

/**
 * ¿La sesión tiene acceso a las finanzas pero aún no eligió su moneda base (sin claim `currency`)?
 * El backend responde 409 a sus operaciones financieras hasta que la elija.
 */
export function isCurrencyPending(user) {
  return !user?.currency && FINANCE_PERMISSIONS.some((permission) => hasPermission(user, permission));
}
