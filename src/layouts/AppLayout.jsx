import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { AppBar, Box, Drawer, IconButton, Toolbar } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

import useAuth from '../hooks/useAuth';
import useServerWake from '../hooks/useServerWake';
import NavList from './NavList';
import UserMenu from './UserMenu';
import BrandLogo from '../components/BrandLogo';
import ThemeToggle from '../components/ThemeToggle';
import ServerWakeNotice from '../components/ServerWakeNotice';

const DRAWER_WIDTH = 248;
const WAITING_TEXT = 'El servidor estaba en reposo y está arrancando. Puede tardar hasta 5 minutos la primera vez; '
  + 'tus datos aparecerán cuando responda.';

/**
 * Layout de la zona privada: barra superior (logo, tema y usuario) + menú lateral + <Outlet />.
 * Responsable: Jhostin (Persona A)
 *
 * - El menú se filtra con los roles y permisos del JWT (`NavList`).
 * - Desde `md` el Drawer es permanente; en pantallas menores es temporal: se abre con el botón de la barra
 *   y se cierra al elegir un ítem.
 * - La barra muestra `BrandLogo` (nunca se recorta), el selector de tema (desde `sm`; en `xs` va en el menú de
 *   usuario) y el avatar con el primer nombre del JWT.
 * - No pide datos: barra y menú siguen visibles aunque la página hija cargue o falle.
 * - Calienta el backend al montar y avisa sobre la página si estaba dormido.
 */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { status, retry } = useServerWake();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };
  const drawerContent = (
    <>
      <Toolbar />
      <NavList user={user} onNavigate={closeMobile} />
    </>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Abrir menú"
            onClick={() => setMobileOpen(true)}
            sx={{ mr: 1, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <BrandLogo />
          <Box sx={{ flexGrow: 1 }} />
          <ThemeToggle sx={{ display: { xs: 'none', sm: 'inline-flex' } }} />
          <UserMenu name={user?.name} email={user?.sub} onProfile={() => navigate('/profile')} onLogout={handleLogout} />
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={closeMobile}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
      >
        {drawerContent}
      </Drawer>
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH },
        }}
      >
        {drawerContent}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 3 } }}>
        <Toolbar />
        <ServerWakeNotice status={status} waitingText={WAITING_TEXT} onRetry={retry} />
        <Outlet />
      </Box>
    </Box>
  );
}
