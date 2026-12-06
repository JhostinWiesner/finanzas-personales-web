import { InputAdornment, TextField } from '@mui/material';

import { getCurrencySymbol } from '../utils/format';

// Lo que se escribe ("1.234.567,5") → valor crudo del formulario ("1234567.5").
// El punto siempre es separador de miles y la coma, el decimal (formato es-CO): así borrar un
// dígito de "1.234" deja "123" y no un decimal.
function toRaw(text) {
  const clean = text.replace(/[^\d,]/g, '');
  const [integerPart, ...rest] = clean.split(',');
  const integer = integerPart.replace(/^0+(?=\d)/, '');
  if (rest.length === 0) {
    return integer;
  }
  return `${integer || '0'}.${rest.join('').slice(0, 2)}`;
}

// Valor crudo ("1234567.5" o 1234567.5) → texto con separadores ("1.234.567,5").
function toDisplay(raw) {
  if (raw === '' || raw === null || raw === undefined) {
    return '';
  }
  const [integer, decimals] = String(raw).split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decimals === undefined ? grouped : `${grouped},${decimals}`;
}

/**
 * Campo de dinero: muestra el símbolo de la moneda de la sesión y separadores de miles ("1.234.567,50"), sin flechas y sin que la rueda
 * del mouse cambie el valor. El formulario recibe el valor crudo ("1234567.50"), así que
 * `Number(values.amount)` sigue funcionando igual que con un input numérico.
 * Responsable: Jhostin (Persona A)
 * Props: las de TextField; `value` y `onChange` como en `useForm`.
 */
export default function MoneyField({ name, value, onChange, slotProps, ...props }) {
  const handleChange = (event) => {
    onChange({ target: { name, type: 'text', value: toRaw(event.target.value) } });
  };

  return (
    <TextField
      {...props}
      name={name}
      value={toDisplay(value)}
      onChange={handleChange}
      slotProps={{
        ...slotProps,
        input: { startAdornment: <InputAdornment position="start">{getCurrencySymbol()}</InputAdornment>, ...slotProps?.input },
        htmlInput: { inputMode: 'decimal', autoComplete: 'off', ...slotProps?.htmlInput },
      }}
    />
  );
}
