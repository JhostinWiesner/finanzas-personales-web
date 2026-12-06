import { Stack, TextField } from '@mui/material';

import CurrencyAutocomplete from '../../../components/CurrencyAutocomplete';
import PasswordField from '../../../components/PasswordField';

/**
 * Campos del formulario de registro. Los `name` son los del backend para que `errors[name]` caiga en su `helperText`.
 * Responsable: Jhostin (Persona A)
 *
 * Props: values, errors (campo → mensaje), onChange, disabled (false),
 *        currencies: `{ data, loading, error, reload }` de `useFetch`.
 * Si la lista de monedas falla, su `ErrorAlert` ofrece «Reintentar».
 */
export default function RegisterFields({ values, errors, onChange, disabled = false, currencies }) {
  return (
    <Stack spacing={2}>
      <TextField
        name="fullName"
        label="Nombre completo"
        autoComplete="name"
        autoFocus
        fullWidth
        value={values.fullName}
        onChange={onChange}
        error={Boolean(errors.fullName)}
        helperText={errors.fullName}
        disabled={disabled}
      />
      <TextField
        name="email"
        label="Correo"
        type="email"
        autoComplete="username"
        fullWidth
        value={values.email}
        onChange={onChange}
        error={Boolean(errors.email)}
        helperText={errors.email}
        disabled={disabled}
      />
      <PasswordField
        name="password"
        label="Contraseña"
        autoComplete="new-password"
        value={values.password}
        onChange={onChange}
        error={Boolean(errors.password)}
        helperText={errors.password}
        disabled={disabled}
      />
      <PasswordField
        name="confirmPassword"
        label="Confirmar contraseña"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={onChange}
        error={Boolean(errors.confirmPassword)}
        helperText={errors.confirmPassword}
        disabled={disabled}
      />
      <CurrencyAutocomplete
        name="currencyCode"
        label="Moneda"
        value={values.currencyCode}
        onChange={onChange}
        currencies={currencies}
        error={errors.currencyCode}
        hint="No se puede cambiar después."
        disabled={disabled}
      />
    </Stack>
  );
}
