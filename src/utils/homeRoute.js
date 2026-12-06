import { PERMISSIONS, ROLES, hasPermission, hasRole, isCurrencyPending } from './authorities';

/**
 * Ruta de inicio de una sesión: `/profile` si le falta elegir la moneda base; si no, `/` si tiene FINANCE_READ; si es ADMIN sin finanzas (el ADMIN ya no
 * tiene FINANCE_*), `/admin/account-types`; si no, `/profile`.
 * La usan la redirección de AuthLayout tras el login (o con sesión activa) y los botones
 * de las páginas 403/404.
 * Responsable: Jhostin (Persona A)
 */
export function getHomeRoute(user) {
  if (isCurrencyPending(user)) {
    return '/profile';
  }
  if (hasPermission(user, PERMISSIONS.FINANCE_READ)) {
    return '/';
  }
  return hasRole(user, ROLES.ADMIN) ? '/admin/account-types' : '/profile';
}
