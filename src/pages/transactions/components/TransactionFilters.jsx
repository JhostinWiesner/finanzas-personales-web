import { useState } from 'react';

import CheckIcon from '@mui/icons-material/Check';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import {
  Badge, Box, Button, Chip, Collapse, Drawer, IconButton, ListItemIcon, Menu, MenuItem, Paper, Stack,
  ToggleButton, ToggleButtonGroup, Tooltip, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { formatDate } from '../../../utils/format';
import TransactionFilterPanel from './TransactionFilterPanel';

const SORT = [
  { value: 'date,desc', label: 'Fecha: más reciente' },
  { value: 'date,asc', label: 'Fecha: más antigua' },
  { value: 'amount,desc', label: 'Monto: mayor primero' },
  { value: 'amount,asc', label: 'Monto: menor primero' },
];
const TYPES = [{ value: 'all', label: 'Todos' }, { value: 'G', label: 'Gastos' }, { value: 'I', label: 'Ingresos' }];
const PANEL_FIELDS = ['accountId', 'categoryId', 'from', 'to'];
const DRAWER_PAPER_SX = { borderTopLeftRadius: 16, borderTopRightRadius: 16, p: 2 };

function SortMenu({ value, onSelect }) {
  const [anchor, setAnchor] = useState(null);
  const current = SORT.find((option) => option.value === value)?.label;
  const choose = (next) => {
    setAnchor(null);
    onSelect(next);
  };
  return (
    <>
      <Tooltip title={`Orden: ${current}`}>
        <IconButton aria-label="Ordenar movimientos" onClick={(event) => setAnchor(event.currentTarget)}>
          <SortIcon />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {SORT.map((option) => (
          <MenuItem key={option.value} selected={option.value === value} onClick={() => choose(option.value)}>
            <ListItemIcon>{option.value === value ? <CheckIcon fontSize="small" /> : null}</ListItemIcon>
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

function chipLabel(name, value, accounts, categories) {
  if (name === 'accountId') {
    return accounts.find((account) => String(account.id) === String(value))?.name ?? 'Cuenta';
  }
  if (name === 'categoryId') {
    return categories.find((category) => String(category.id) === String(value))?.name ?? 'Categoría';
  }
  return `${name === 'from' ? 'Desde' : 'Hasta'} ${formatDate(value)}`;
}

function ActiveFilters({ filters, set, accounts, categories }) {
  const active = PANEL_FIELDS.filter((name) => filters[name] !== '');
  if (active.length === 0) {
    return null;
  }
  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
      {active.map((name) => (
        <Chip key={name} size="small" label={chipLabel(name, filters[name], accounts, categories)}
          onDelete={() => set(name, '')} />
      ))}
      <Button size="small" onClick={() => active.forEach((name) => set(name, ''))}>Limpiar filtros</Button>
    </Stack>
  );
}

function FilterPanel({ open, onClose, mobile, children }) {
  if (mobile) {
    return (
      <Drawer anchor="bottom" open={open} onClose={onClose} slotProps={{ paper: { sx: DRAWER_PAPER_SX } }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Filtros</Typography>
        {children}
        <Button variant="contained" fullWidth sx={{ mt: 2 }} onClick={onClose}>Ver movimientos</Button>
      </Drawer>
    );
  }
  return (
    <Collapse in={open} unmountOnExit>
      <Paper variant="outlined" sx={{ p: 2 }}>{children}</Paper>
    </Collapse>
  );
}

/**
 * Barra de filtros de Movimientos: tipo siempre visible; cuenta, categoría y fechas en un panel
 * (abajo en el celular) con chips de lo aplicado; orden en un menú.
 * Responsable: Jhostin (Persona A)
 */
export default function TransactionFilters({ filters, onChange, accounts, categories }) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('md'));
  const [panelOpen, setPanelOpen] = useState(false);
  const set = (name, value) => onChange({ target: { name, value } });
  const activeCount = PANEL_FIELDS.filter((name) => filters[name] !== '').length;

  const changeType = (_event, next) => {
    if (next === null) {
      return;
    }
    const type = next === 'all' ? '' : next;
    set('type', type);
    const category = categories.find((item) => String(item.id) === String(filters.categoryId));
    if (type && category && category.type !== type) {
      set('categoryId', '');
    }
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <ToggleButtonGroup exclusive size="small" value={filters.type || 'all'} onChange={changeType}
          aria-label="Tipo de movimiento">
          {TYPES.map(({ value, label }) => <ToggleButton key={value} value={value}>{label}</ToggleButton>)}
        </ToggleButtonGroup>
        <Box sx={{ flexGrow: 1 }} />
        <Badge badgeContent={activeCount} color="primary">
          <Button variant={panelOpen ? 'contained' : 'outlined'} size="small" startIcon={<FilterListIcon />}
            onClick={() => setPanelOpen((open) => !open)} aria-expanded={panelOpen}>
            Filtros
          </Button>
        </Badge>
        <SortMenu value={filters.sort} onSelect={(value) => set('sort', value)} />
      </Stack>
      <ActiveFilters filters={filters} set={set} accounts={accounts} categories={categories} />
      <FilterPanel open={panelOpen} onClose={() => setPanelOpen(false)} mobile={mobile}>
        <TransactionFilterPanel filters={filters} onChange={onChange} accounts={accounts} categories={categories} />
      </FilterPanel>
    </Stack>
  );
}
