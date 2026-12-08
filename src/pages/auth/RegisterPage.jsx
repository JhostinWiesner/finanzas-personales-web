import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { Alert, Link, Stack, Typography } from '@mui/material';

import LoadingButton from '../../components/LoadingButton';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import * as authService from '../../services/authService';
import * as catalogService from '../../services/catalogService';
import { getErrorMessage, getFieldErrors, getMessageSeverity } from '../../utils/apiError';
import RegisterFields from './components/RegisterFields';

const INITIAL_VALUES = { fullName: '', email: '', password: '', confirmPassword: '', currencyCode: '' };

// Mismos mensajes que el backend (RegisterRequest). La política de contraseña y el formato del correo
// los valida solo el servidor: su `detail` se muestra tal cual.
const REQUIRED_MESSAGES = {
  fullName: 'El nombre completo es obligatorio.',
  email: 'El correo es obligatorio.',
  password: 'La contraseña es obligatoria.',
  confirmPassword: 'La confirmación de la contraseña es obligatoria.',
  currencyCode: 'La moneda es obligatoria.',
};
const MISMATCH_MESSAGE = 'Las contraseñas no coinciden.';

function validate(values) {
  const errors = {};
  Object.entries(REQUIRED_MESSAGES).forEach(([name, message]) => {
    if (values[name].trim() === '') {
      errors[name] = message;
    }
  });
  if (!errors.confirmPassword && !errors.password && values.password !== values.confirmPassword) {
    errors.confirmPassword = MISMATCH_MESSAGE;
  }
  return errors;
}

/**
 * Crear cuenta (POST /public/auth/register). No inicia sesión: al terminar avisa y va a /login.
 * Responsable: Jhostin (Persona A)
 *
 * La moneda base es obligatoria y no tiene valor por defecto, porque después no se puede cambiar. Sin la
 * lista de monedas no se puede enviar el formulario.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const currencies = useFetch(() => catalogService.getPublicCurrencies(), []);
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const errors = validate(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      // Los valores tienen exactamente los campos de RegisterRequest.
      await authService.register(values);
      notify('Cuenta creada. Ya puedes iniciar sesión.', 'success');
      navigate('/login');
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">Crear cuenta</Typography>
        {formError ? <Alert severity={getMessageSeverity(formError)}>{formError}</Alert> : null}
        <RegisterFields
          values={values}
          errors={fieldErrors}
          onChange={handleChange}
          disabled={submitting}
          currencies={currencies}
        />
        <LoadingButton
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          loading={submitting}
          disabled={!currencies.data}
        >
          Crear cuenta
        </LoadingButton>
        <Typography variant="body2" align="center">
          ¿Ya tienes cuenta?{' '}
          <Link component={RouterLink} to="/login">Inicia sesión</Link>
        </Typography>
      </Stack>
    </form>
  );
}
