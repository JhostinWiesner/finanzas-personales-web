import { useColorScheme } from '@mui/material/styles';

/**
 * Modo de color de la interfaz (claro u oscuro) sobre `useColorScheme()` de MUI.
 * Responsable: Jhostin (Persona A)
 *
 * Devuelve `{ ready, isDark, toggle }`:
 * - `ready`: `false` mientras MUI aún no resolvió el modo (primer render); no se debe pintar el selector.
 * - `isDark`: modo efectivo; si la elección es «system», sigue al sistema operativo.
 * - `toggle`: guarda el modo opuesto al actual (MUI lo recuerda en `localStorage`).
 */
export default function useThemeMode() {
  const { mode, systemMode, setMode } = useColorScheme();
  const resolved = mode === 'system' ? systemMode : mode;
  const isDark = resolved === 'dark';

  return {
    ready: mode !== undefined,
    isDark,
    toggle: () => setMode(isDark ? 'light' : 'dark'),
  };
}
