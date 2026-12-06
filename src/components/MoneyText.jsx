import { Typography } from '@mui/material';

import { formatMoney } from '../utils/format';

// Color semántico por tipo: ingreso y «me deben» en verde; gasto y «yo debo» en rojo.
const TYPE_COLORS = {
  I: 'success.main',
  A: 'success.main',
  G: 'error.main',
  D: 'error.main',
};

/**
 * Muestra un monto con formato de moneda y color según su tipo. Hereda el tamaño de letra de donde
 * se ponga (por ejemplo, el valor grande de StatCard).
 * Responsable: Persona C
 * Props: value, currency? (por defecto, la de la sesión), type? ('I' ingreso | 'G' gasto | 'A' me deben | 'D' yo debo)
 */
export default function MoneyText({ value, currency, type }) {
  return (
    <Typography
      component="span"
      variant="inherit"
      sx={{ color: TYPE_COLORS[type] ?? 'inherit', fontWeight: 500 }}
    >
      {formatMoney(value, currency)}
    </Typography>
  );
}
