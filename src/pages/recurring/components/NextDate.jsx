import { Chip, Stack } from '@mui/material';

import { daysFromToday, formatDate } from '../../../utils/format';

const SOON_DAYS = 7;
const plural = (n) => `${n} ${n === 1 ? 'día' : 'días'}`;

// Aviso junto al próximo cobro de un recurrente activo: atrasado, hoy o pronto.
function dueChip(days) {
  if (days === null) {
    return null;
  }
  if (days < 0) {
    return { label: `Atrasado · ${plural(-days)}`, color: 'warning' };
  }
  if (days === 0) {
    return { label: 'Hoy', color: 'primary' };
  }
  return days <= SOON_DAYS ? { label: `En ${plural(days)}`, color: 'default', variant: 'outlined' } : null;
}

/**
 * Próximo cobro de un recurrente con su aviso (atrasado, hoy o en N días), en la tabla y en la tarjeta.
 * Responsable: Persona B
 * Props: row (RecurringResponse)
 */
export default function NextDate({ row }) {
  const chip = dueChip(row.status === 'A' ? daysFromToday(row.nextDate) : null);
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      <span>{formatDate(row.nextDate) || '—'}</span>
      {chip ? <Chip size="small" {...chip} /> : null}
    </Stack>
  );
}
