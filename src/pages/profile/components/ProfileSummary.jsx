import { Avatar, Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';

import { formatCurrencyName, formatDate } from '../../../utils/format';

const UNDEFINED_TEXT = 'Sin definir';
const ROLE_LABELS = { USER: 'Usuario', ADMIN: 'Administrador' };
const AVATAR_SX = { width: 72, height: 72, fontSize: 28 };
const CURRENCY_NOTE = 'La moneda base se elige al registrarte y no se puede cambiar.';

/** Iniciales del nombre (máximo dos letras) para el avatar cuando no hay foto o no carga. */
function getInitials(fullName) {
  return fullName
    .split(' ')
    .filter((word) => word !== '')
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

/** «Nombre (símbolo)» de la moneda base, o «Sin definir» si la cuenta no tiene. */
function getCurrencyText(profile) {
  return profile.currencyCode ? formatCurrencyName(profile.currencyName, profile.currencySymbol) : UNDEFINED_TEXT;
}

function Field({ label, children }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography component="div">{children}</Typography>
    </Box>
  );
}

/**
 * Resumen de solo lectura de la cuenta: avatar, nombre, correo, fecha de registro, roles y moneda base.
 * Responsable: Jhostin (Persona A)
 * Props: profile (respuesta de `GET /me`)
 */
export default function ProfileSummary({ profile }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ alignItems: { sm: 'center' } }}>
          <Avatar src={profile.photo ?? undefined} alt={profile.fullName} sx={AVATAR_SX}>
            {getInitials(profile.fullName)}
          </Avatar>
          <Box>
            <Typography variant="h5" component="h2">{profile.fullName}</Typography>
            <Typography color="text.secondary">{profile.email}</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              {profile.roles.map((role) => (
                <Chip key={role} label={ROLE_LABELS[role] ?? role} color="primary" size="small" />
              ))}
            </Stack>
          </Box>
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 2, sm: 6 }} sx={{ mt: 3 }}>
          <Field label="Registrada el">{formatDate(profile.registrationDate)}</Field>
          <Field label="Moneda base">{getCurrencyText(profile)}</Field>
        </Stack>
        {profile.currencyCode ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>{CURRENCY_NOTE}</Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}
