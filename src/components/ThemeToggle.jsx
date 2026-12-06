import { IconButton } from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';

import useThemeMode from '../hooks/useThemeMode';

/**
 * Botón de ícono para cambiar entre tema claro y oscuro (sol en oscuro, luna en claro).
 * Responsable: Jhostin (Persona A)
 * Props: edge (opcional, como en `IconButton`), sx (opcional).
 * No pinta nada hasta que MUI resuelve el modo (evita un primer render con el ícono equivocado).
 */
export default function ThemeToggle({ edge, sx }) {
  const { ready, isDark, toggle } = useThemeMode();

  if (!ready) {
    return null;
  }

  return (
    <IconButton
      color="inherit"
      edge={edge}
      sx={sx}
      onClick={toggle}
      aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
    >
      {isDark ? <LightModeIcon /> : <DarkModeIcon />}
    </IconButton>
  );
}
