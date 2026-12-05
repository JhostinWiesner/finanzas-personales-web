import { Chip, MenuItem, Stack, TextField } from '@mui/material';

import { currentMonthInBogota, todayInBogota } from '../../../utils/format';
import { toOptions } from '../transactionFields';

const ALL = { value: '', label: 'Todas' };
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_FIELDS = [['from', 'Desde'], ['to', 'Hasta']];

const pad = (n) => String(n).padStart(2, '0');
const iso = (date) => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

// Rango de un mes completo relativo al actual (0 = este mes, -1 = el anterior), en Bogotá.
function monthRange(offset) {
  const { month, year } = currentMonthInBogota();
  return {
    from: iso(new Date(Date.UTC(year, month - 1 + offset, 1))),
    to: iso(new Date(Date.UTC(year, month + offset, 0))),
  };
}

function lastDays(days) {
  const today = new Date(`${todayInBogota()}T00:00:00Z`);
  return { from: iso(new Date(today.getTime() - (days - 1) * DAY_MS)), to: iso(today) };
}

const PRESETS = [
  { label: 'Este mes', range: () => monthRange(0) },
  { label: 'Mes pasado', range: () => monthRange(-1) },
  { label: 'Últimos 30 días', range: () => lastDays(30) },
];

/**
 * Filtros secundarios de Movimientos: cuenta, categoría y rango de fechas con atajos.
 * Responsable: Jhostin (Persona A)
 */
export default function TransactionFilterPanel({ filters, onChange, accounts, categories }) {
  const set = (name, value) => onChange({ target: { name, value } });
  const visibleCategories = filters.type ? categories.filter((category) => category.type === filters.type) : categories;
  const selects = [
    { name: 'accountId', label: 'Cuenta', options: [ALL, ...toOptions(accounts)] },
    { name: 'categoryId', label: 'Categoría', options: [ALL, ...toOptions(visibleCategories)] },
  ];

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        {selects.map(({ name, label, options }) => (
          <TextField key={name} name={name} label={label} select fullWidth size="small"
            value={filters[name]} onChange={onChange}>
            {options.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
          </TextField>
        ))}
      </Stack>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {PRESETS.map(({ label, range }) => {
          const { from, to } = range();
          const active = filters.from === from && filters.to === to;
          return (
            <Chip key={label} label={label} color={active ? 'primary' : 'default'}
              variant={active ? 'filled' : 'outlined'} onClick={() => { set('from', from); set('to', to); }} />
          );
        })}
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        {DATE_FIELDS.map(([name, label]) => (
          <TextField key={name} name={name} label={label} type="date" fullWidth size="small"
            slotProps={{ inputLabel: { shrink: true } }} value={filters[name]} onChange={onChange} />
        ))}
      </Stack>
    </Stack>
  );
}
