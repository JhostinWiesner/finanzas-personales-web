import { api } from '../api/axiosClient';

/**
 * Perfil propio
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest). Todos operan sobre la cuenta del token:
 *   GET /me
 *   PUT /me               (fullName y photo)
 *   PUT /me/settings      (elige la moneda base pendiente, una sola vez)
 *   PUT /me/password      (204 sin cuerpo)
 */

/** Perfil de la cuenta del token: `{ id, email, fullName, photo, registrationDate, roles, currencyCode,
 *  currencyName, currencySymbol }` (los tres de moneda en `null` si no la ha elegido). */
export async function getMe() {
  const res = await api.get('/me');
  return res.data;
}

/** Actualiza nombre y foto. Body: `{ fullName, photo }` (`photo` nula o vacía la quita). */
export async function updateMe(body) {
  const res = await api.put('/me', body);
  return res.data;
}

/** Fija la moneda base. Body: `{ currencyCode }`. 409 si la cuenta ya tiene una. */
export async function updateSettings(body) {
  const res = await api.put('/me/settings', body);
  return res.data;
}

/** Cambia la contraseña. Body: `{ currentPassword, newPassword, confirmPassword }`. */
export async function changePassword(body) {
  const res = await api.put('/me/password', body);
  return res.data;
}
