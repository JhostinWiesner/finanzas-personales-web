import { Alert, Box, Button, LinearProgress } from '@mui/material';

const READY_TEXT = 'Listo, el servidor ya responde.';
const FAILED_TEXT = 'El servidor no respondió. Revisa tu conexión a internet e intenta de nuevo.';

/**
 * Aviso del arranque en frío del backend: esperando, listo o sin respuesta.
 * Responsable: Jhostin (Persona A)
 * Props: status (`up` | `checking` | `waking` | `ready` | `failed`), waitingText, onRetry.
 *
 * La región `status` está siempre montada para que el lector de pantalla anuncie los cambios sin interrumpir;
 * por eso los `Alert` no llevan su rol `alert`.
 */
export default function ServerWakeNotice({ status, waitingText, onRetry }) {
  return (
    <Box role="status">
      {status === 'waking' ? (
        <Alert severity="info" role="none" sx={{ mb: 2 }}>
          {waitingText}
          <LinearProgress color="info" aria-label="Arrancando el servidor" sx={{ mt: 1 }} />
        </Alert>
      ) : null}
      {status === 'ready' ? (
        <Alert severity="success" role="none" sx={{ mb: 2 }}>{READY_TEXT}</Alert>
      ) : null}
      {status === 'failed' ? (
        <Alert
          severity="error"
          role="none"
          sx={{ mb: 2 }}
          action={<Button color="inherit" size="small" onClick={onRetry}>Reintentar</Button>}
        >
          {FAILED_TEXT}
        </Alert>
      ) : null}
    </Box>
  );
}
