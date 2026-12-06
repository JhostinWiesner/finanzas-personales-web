import { api } from '../api/axiosClient';

/**
 * Lista pública de monedas y catálogo de tipos de cuenta.
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET  /public/currencies                       (sin sesión; la calcula el backend, no se administra)
 *   GET|POST|PUT|DELETE /account-types[/{id}]     (lectura FINANCE_READ o CATALOG_ADMIN, escritura ADMIN)
 */

/** Monedas disponibles, sin sesión: `{ code, name, symbol }[]`. */
export async function getPublicCurrencies() {
  const res = await api.get('/public/currencies');
  return res.data;
}

/** Tipos de cuenta (`FINANCE_READ`): `{ id, name }[]`. */
export async function getAccountTypes() {
  const res = await api.get('/account-types');
  return res.data;
}

/** Crea un tipo de cuenta (ADMIN). Body: `{ name }`. */
export async function createAccountType(body) {
  const res = await api.post('/account-types', body);
  return res.data;
}

/** Renombra un tipo de cuenta (ADMIN). Body: `{ name }`. */
export async function updateAccountType(id, body) {
  const res = await api.put(`/account-types/${id}`, body);
  return res.data;
}

/** Elimina un tipo de cuenta (ADMIN). 409 si tiene cuentas asociadas. */
export async function removeAccountType(id) {
  const res = await api.delete(`/account-types/${id}`);
  return res.data;
}
