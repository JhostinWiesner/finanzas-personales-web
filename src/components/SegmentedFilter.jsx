import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';

const ALL = '__all__';
const SCROLL_SX = { maxWidth: '100%', overflowX: 'auto' };
const GROUP_SX = { flexWrap: 'nowrap' };
const BUTTON_SX = { whiteSpace: 'nowrap' };

/**
 * Filtro de una opción entre pocas, siempre visible. «Todos» sale como `''`, así que las funciones de
 * filtrado (`value === '' → sin filtro`) no cambian. Si no caben, se desplaza dentro de sí mismo.
 * Responsable: Jhostin (Persona A)
 * Props: value (''), onChange(next), options [{ value, label }], allLabel ('Todos'), aria-label
 */
export default function SegmentedFilter({
  value,
  onChange,
  options,
  allLabel = 'Todos',
  'aria-label': ariaLabel,
}) {
  const handleChange = (_event, next) => {
    if (next === null) {
      return;
    }
    onChange(next === ALL ? '' : next);
  };

  return (
    <Box sx={SCROLL_SX}>
      <ToggleButtonGroup exclusive size="small" value={value === '' ? ALL : value} onChange={handleChange}
        aria-label={ariaLabel} sx={GROUP_SX}>
        <ToggleButton value={ALL} sx={BUTTON_SX}>{allLabel}</ToggleButton>
        {options.map((option) => (
          <ToggleButton key={option.value} value={option.value} sx={BUTTON_SX}>{option.label}</ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
