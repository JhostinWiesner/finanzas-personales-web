import { Stack, Typography } from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import PieChartIcon from '@mui/icons-material/PieChart';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import SavingsIcon from '@mui/icons-material/Savings';

import BrandLogo from '../components/BrandLogo';

const TAGLINE = 'Tus cuentas, cuadradas.';

const HIGHLIGHTS = [
  { icon: SwapHorizIcon, text: 'Registra tus ingresos y gastos.' },
  { icon: PieChartIcon, text: 'Presupuesta el mes y recibe alertas.' },
  { icon: CreditCardIcon, text: 'Controla tus deudas y abonos.' },
  { icon: SavingsIcon, text: 'Lleva planes de ahorro, también compartidos.' },
];

/**
 * Identidad de la app para las pantallas de acceso: `BrandLogo` de Squared².
 * Responsable: Jhostin (Persona A)
 * Props: variant — `'panel'` (texto claro sobre el fondo grafito del panel, con el lema y la presentación de
 *        4 puntos) o `'inline'` (colores del tema sobre el fondo de la página, para el formulario en móvil; también lleva el lema).
 */
export default function AuthBrand({ variant = 'inline' }) {
  if (variant === 'panel') {
    return (
      <Stack spacing={4} sx={{ color: 'brand.contrastText', maxWidth: 420 }}>
        <Stack spacing={1}>
          <BrandLogo size="large" />
          <Typography variant="h5" component="p" sx={{ opacity: 0.8 }}>{TAGLINE}</Typography>
        </Stack>
        <Stack component="ul" spacing={2} sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <Stack component="li" key={text} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Icon />
              <Typography>{text}</Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack spacing={0.5} sx={{ alignItems: 'center', color: 'text.primary' }}>
      <BrandLogo />
      <Typography color="text.secondary">{TAGLINE}</Typography>
    </Stack>
  );
}
