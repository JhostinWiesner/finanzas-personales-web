import { Navigate, Outlet } from 'react-router';
import { Box, Paper } from '@mui/material';

import useAuth from '../hooks/useAuth';
import useServerWake from '../hooks/useServerWake';
import { getHomeRoute } from '../utils/homeRoute';
import ThemeToggle from '../components/ThemeToggle';
import ServerWakeNotice from '../components/ServerWakeNotice';
import AuthBrand from './AuthBrand';

const WAITING_TEXT = 'El servidor estaba en reposo y está arrancando. Puede tardar hasta 5 minutos la primera vez; '
  + 'puedes ir llenando el formulario.';

/**
 * Layout de login y registro: pantalla dividida (presentación a la izquierda, formulario a la derecha).
 * Responsable: Jhostin (Persona A)
 *
 * - Con sesión activa redirige a la ruta de inicio (`getHomeRoute`). Así el login no necesita
 *   navegar por su cuenta: al cambiar `user`, este layout hace la redirección.
 * - En pantallas pequeñas la presentación se oculta y el logo queda sobre el formulario.
 * - El selector de tema está siempre visible (arriba a la derecha): aquí no hay menú de usuario.
 * - El panel pertenece al layout: al pasar de /login a /register no se vuelve a pintar.
 * - Calienta el backend al montar y avisa sobre el formulario si estaba dormido.
 */
export default function AuthLayout() {
  const { user, isAuthenticated } = useAuth();
  const { status, retry } = useServerWake();

  if (isAuthenticated) {
    return <Navigate to={getHomeRoute(user)} replace />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
        bgcolor: 'background.default',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          alignItems: 'center',
          justifyContent: 'center',
          p: 6,
          bgcolor: 'brand.ink',
        }}
      >
        <AuthBrand variant="panel" />
      </Box>

      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          p: 2,
        }}
      >
        <ThemeToggle sx={{ position: 'absolute', top: 8, right: 8 }} />
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <AuthBrand variant="inline" />
        </Box>
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <ServerWakeNotice status={status} waitingText={WAITING_TEXT} onRetry={retry} />
          <Paper sx={{ p: 4 }}>
            <Outlet />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
