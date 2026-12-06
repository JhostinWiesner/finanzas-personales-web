import { useState } from 'react';
import { Avatar, Box, Button, Divider, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';

import useThemeMode from '../hooks/useThemeMode';
import { getFirstName, getInitials } from '../utils/person';

/**
 * Menú de usuario de la barra superior: avatar con iniciales y, desde `sm`, el primer nombre.
 * Responsable: Jhostin (Persona A)
 * Props: name (claim `name` del JWT), email (claim `sub`), onProfile, onLogout.
 * El menú abre con el nombre completo y el correo, y trae «Mi perfil», el cambio de tema (solo en `xs`,
 * donde el ícono de la barra se oculta) y «Cerrar sesión».
 */
export default function UserMenu({ name, email, onProfile, onLogout }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const { ready, isDark, toggle } = useThemeMode();

  const close = () => setAnchorEl(null);
  const choose = (action) => () => {
    close();
    action();
  };
  const initials = getInitials(name);
  const firstName = getFirstName(name);

  return (
    <>
      <Tooltip title={name ?? ''}>
        <Button
          color="inherit"
          aria-label="Menú de usuario"
          aria-haspopup="menu"
          aria-expanded={Boolean(anchorEl)}
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{ minWidth: 0, gap: 1, px: 1 }}
        >
          <Avatar sx={{ width: 28, height: 28, fontSize: '0.875rem', bgcolor: 'brand.lime', color: 'brand.ink' }}>
            {initials || <PersonIcon fontSize="small" />}
          </Avatar>
          <Typography noWrap sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 140 }}>{firstName}</Typography>
        </Button>
      </Tooltip>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={close}>
        <Box sx={{ px: 2, py: 1, maxWidth: 280 }}>
          <Typography variant="subtitle1" sx={{ overflowWrap: 'anywhere' }}>{name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{email}</Typography>
        </Box>
        <Divider />
        <MenuItem onClick={choose(onProfile)}>
          <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Mi perfil</ListItemText>
        </MenuItem>
        {ready ? (
          <MenuItem onClick={toggle} sx={{ display: { sm: 'none' } }}>
            <ListItemIcon>{isDark ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}</ListItemIcon>
            <ListItemText>{isDark ? 'Tema claro' : 'Tema oscuro'}</ListItemText>
          </MenuItem>
        ) : null}
        <MenuItem onClick={choose(onLogout)}>
          <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Cerrar sesión</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
