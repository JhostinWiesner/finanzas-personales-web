import { createTheme } from '@mui/material/styles';

/**
 * Tema único de la aplicación: dos esquemas (claro y oscuro), tipografía y overrides de componentes.
 * Responsable: Jhostin (Persona A)
 *
 * Ningún componente usa colores sueltos: siempre theme.palette.* en `sx` (success para ingresos y «me deben»,
 * error para gastos y «yo debo», warning para avisos de presupuesto, primary para la acción principal).
 * Con `cssVariables` esos tokens salen como variables CSS y cambian solos con el modo. Lo que se lee en
 * JavaScript (gráficas, colores calculados) debe usar `theme.vars.palette.*`: `theme.palette` solo trae el
 * esquema claro.
 *
 * Tokens propios: `brand` (grafito `ink` y lima `lime` fijos en los dos modos: logo, barra y panel del login)
 * y `chart` (ocho colores categóricos para las porciones de la dona, sin verde, rojo ni ámbar porque esos
 * tienen significado). Lima = marca y acento, nunca «ingreso» (RN-04).
 *
 * Contraste (WCAG AA, mínimo 4.5:1 en texto; 3:1 en gráficos), medido el 2026-12-05:
 *   Claro  — primary #1F2937 con blanco 14.68 · secondary #84CC16 con #1A2E05 7.40 · success #15803D con blanco 5.02
 *            error #B91C1C con blanco 6.47 · warning #D97706 con #1A1A1A 5.46 · fondo #F6F7F4 con texto 13.65.
 *   Oscuro — primary #A3E635 con #1A2E05 9.69 · secondary #E5E7EB con #111317 15.02 · success #4ADE80 con #052E16 8.55
 *            error #F87171 con #2A0A0A 6.62 · warning #FBBF24 con #1A1A1A 10.43.
 *   Textos success/error sobre background.paper — claro: 5.02 y 6.47; oscuro (#1A1D23): 9.69 y 6.10.
 *   chart sobre paper — claro: 4.60 a 7.58; oscuro: 6.20 a 10.13.
 */
const TEXT_ON_LIME = '#1A2E05';
const TEXT_ON_WARNING = '#1A1A1A';
const BRAND = { ink: '#1F2937', lime: '#84CC16', contrastText: '#FFFFFF' };

const lightPalette = {
  primary: { main: '#1F2937', contrastText: '#FFFFFF' },
  secondary: { main: '#84CC16', contrastText: TEXT_ON_LIME },
  success: { main: '#15803D', contrastText: '#FFFFFF' },
  error: { main: '#B91C1C', contrastText: '#FFFFFF' },
  warning: { main: '#D97706', contrastText: TEXT_ON_WARNING },
  background: { default: '#F6F7F4', paper: '#FFFFFF' },
  brand: BRAND,
  chart: {
    1: '#2563EB', 2: '#7C3AED', 3: '#0E7490', 4: '#C026D3', 5: '#92400E', 6: '#475569', 7: '#DB2777', 8: '#0369A1',
  },
};

const darkPalette = {
  primary: { main: '#A3E635', contrastText: TEXT_ON_LIME },
  secondary: { main: '#E5E7EB', contrastText: '#111317' },
  success: { main: '#4ADE80', contrastText: '#052E16' },
  error: { main: '#F87171', contrastText: '#2A0A0A' },
  warning: { main: '#FBBF24', contrastText: TEXT_ON_WARNING },
  background: { default: '#111317', paper: '#1A1D23' },
  brand: BRAND,
  chart: {
    1: '#60A5FA', 2: '#A78BFA', 3: '#22D3EE', 4: '#E879F9', 5: '#D6A57A', 6: '#94A3B8', 7: '#F472B6', 8: '#7DD3FC',
  },
};

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  defaultColorScheme: 'light',
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  typography: {
    fontFamily: '"Outfit Variable", system-ui, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 500 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
    },
    MuiAlert: {
      styleOverrides: { root: { alignItems: 'center' } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme: t }) => ({
          // En oscuro la barra va en el papel oscuro (más sobria) y se separa con un borde.
          ...t.applyStyles('dark', {
            backgroundColor: t.vars.palette.background.paper,
            backgroundImage: 'none',
            color: t.vars.palette.text.primary,
            borderBottom: `1px solid ${t.vars.palette.divider}`,
          }),
        }),
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: t.shape.borderRadius,
          // `NavLink` marca la ruta activa con `aria-current="page"` (no con `Mui-selected`).
          '&.Mui-selected, &[aria-current="page"]': {
            backgroundColor: t.alpha(t.vars.palette.primary.main, 0.12),
            color: t.vars.palette.primary.main,
            fontWeight: 500,
            '& .MuiListItemIcon-root': { color: t.vars.palette.primary.main },
          },
          '&.Mui-selected:hover, &[aria-current="page"]:hover': {
            backgroundColor: t.alpha(t.vars.palette.primary.main, 0.18),
          },
          '&.Mui-focusVisible': { outline: `2px solid ${t.vars.palette.primary.main}`, outlineOffset: -2 },
        }),
      },
    },
  },
});
