import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';

import ConfirmDialog from '../../../components/ConfirmDialog';
import CurrencyAutocomplete from '../../../components/CurrencyAutocomplete';
import LoadingButton from '../../../components/LoadingButton';
import useAuth from '../../../hooks/useAuth';
import useFetch from '../../../hooks/useFetch';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import * as catalogService from '../../../services/catalogService';
import * as profileService from '../../../services/profileService';
import { getErrorMessage, getFieldErrors, getMessageSeverity } from '../../../utils/apiError';
import { formatCurrencyName } from '../../../utils/format';

const INITIAL_VALUES = { currencyCode: '' };
const REQUIRED_MESSAGE = 'La moneda es obligatoria.';
const NOTICE = 'Necesitas una moneda base para usar tus finanzas. No podrás cambiarla después.';

/** Texto de la confirmación con la moneda elegida; vacío mientras no hay ninguna. */
function getConfirmMessage(currency) {
  return currency
    ? `Vas a usar ${formatCurrencyName(currency.name, currency.symbol)} como moneda base. No se puede cambiar después.`
    : '';
}

/**
 * Tarjeta «Elige tu moneda base», para una cuenta con finanzas que aún no la tiene (`PUT /me/settings`).
 * Responsable: Jhostin (Persona A)
 *
 * La elección es definitiva, por eso se confirma. El token actual no trae la moneda: al guardar se cierra
 * la sesión y el siguiente inicio de sesión ya la incluye.
 */
export default function CurrencyChoiceCard() {
  const { logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const currencies = useFetch(() => catalogService.getPublicCurrencies(), []);
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(INITIAL_VALUES);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const selected = currencies.data?.find((currency) => currency.code === values.currencyCode);

  const askConfirmation = (formValues) => {
    if (!formValues.currencyCode) {
      setFieldErrors({ currencyCode: REQUIRED_MESSAGE });
      return;
    }
    setFormError('');
    setConfirming(true);
  };

  const save = async () => {
    setSubmitting(true);
    try {
      await profileService.updateSettings(values);
      notify('Moneda guardada. Inicia sesión de nuevo para empezar.', 'success');
      logout();
      navigate('/login', { replace: true });
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setConfirming(false);
      setSubmitting(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>Elige tu moneda base</Typography>
        <form noValidate onSubmit={handleSubmit(askConfirmation)}>
          <Stack spacing={2}>
            <Alert severity="info">{NOTICE}</Alert>
            {formError ? <Alert severity={getMessageSeverity(formError)}>{formError}</Alert> : null}
            <CurrencyAutocomplete
              name="currencyCode"
              label="Moneda"
              value={values.currencyCode}
              onChange={handleChange}
              currencies={currencies}
              error={errors.currencyCode}
              disabled={submitting}
            />
            <LoadingButton type="submit" variant="contained" disabled={!currencies.data} sx={{ alignSelf: 'flex-start' }}>
              Guardar moneda
            </LoadingButton>
          </Stack>
        </form>
        <ConfirmDialog
          open={confirming}
          title="Confirmar moneda base"
          message={getConfirmMessage(selected)}
          confirmLabel="Guardar moneda"
          confirmColor="primary"
          loading={submitting}
          onConfirm={save}
          onCancel={() => setConfirming(false)}
        />
      </CardContent>
    </Card>
  );
}
