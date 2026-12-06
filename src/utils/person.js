/**
 * Utilidades puras para mostrar el nombre de una persona (avatar y barra superior).
 * Responsable: Jhostin (Persona A)
 */

// Palabras del nombre, sin espacios sobrantes; vacío si no hay nombre.
function getWords(name) {
  return typeof name === 'string' ? name.trim().split(/\s+/).filter(Boolean) : [];
}

/** Iniciales para el avatar: primera letra de las dos primeras palabras, en mayúscula (`''` si no hay nombre). */
export function getInitials(name) {
  return getWords(name)
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase('es-CO'))
    .join('');
}

/** Primer nombre: la primera palabra (`''` si no hay nombre). */
export function getFirstName(name) {
  return getWords(name)[0] ?? '';
}
