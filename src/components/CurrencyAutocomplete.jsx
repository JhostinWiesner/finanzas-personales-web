import { Autocomplete, createFilterOptions, TextField } from '@mui/material';

import ErrorAlert from './ErrorAlert';
import { formatCurrencyName } from '../utils/format';

const LOADING_HINT = 'Cargando monedas…';
const NO_MATCHES = 'No hay monedas que coincidan.';
const EMPTY_LIST = [];

const getLabel = (currency) => formatCurrencyName(currency.name, currency.symbol);
const getKey = (currency) => currency.code;
// Se busca por nombre, símbolo o código, con o sin tildes.
const filterOptions = createFilterOptions({
  ignoreAccents: true,
  stringify: (currency) => `${currency.name} ${currency.symbol} ${currency.code}`,
});

/**
 * Selector de moneda con búsqueda: la lista del API tiene más de 100 opciones.
 * Responsable: Jhostin (Persona A)
 *
 * Props: name, label, value (código o ''), onChange (como `useForm`: `{ target: { name, value } }`),
 *        currencies (`{ data, loading, error, reload }` de `useFetch`), error? (mensaje del campo),
 *        hint? (ayuda si no hay error), disabled (false).
 * Cargando: deshabilitado con «Cargando monedas…». Con error de carga: `ErrorAlert` con «Reintentar».
 */
export default function CurrencyAutocomplete({
  name, label, value, onChange, currencies, error, hint, disabled = false,
}) {
  const options = currencies.data ?? EMPTY_LIST;
  const selected = options.find((currency) => currency.code === value) ?? null;

  const handleChange = (_event, currency) => {
    onChange({ target: { name, type: 'text', value: currency?.code ?? '' } });
  };

  return (
    <>
      <ErrorAlert error={currencies.error} onRetry={currencies.reload} />
      <Autocomplete
        fullWidth
        options={options}
        value={selected}
        onChange={handleChange}
        getOptionLabel={getLabel}
        getOptionKey={getKey}
        filterOptions={filterOptions}
        noOptionsText={NO_MATCHES}
        disabled={disabled || !currencies.data}
        renderInput={(params) => (
          <TextField
            {...params}
            name={name}
            label={label}
            error={Boolean(error)}
            helperText={error ?? (currencies.loading ? LOADING_HINT : hint)}
          />
        )}
      />
    </>
  );
}
