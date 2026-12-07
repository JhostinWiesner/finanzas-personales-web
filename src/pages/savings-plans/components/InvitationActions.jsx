import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { Button, Stack } from '@mui/material';

import LoadingButton from '../../../components/LoadingButton';

/**
 * «Aceptar» con carga en la fila en curso y todos los botones deshabilitados mientras tanto (CA-38).
 * Se usa en la tabla y en la tarjeta de invitaciones.
 * Responsable: Persona C
 * Props: invitation, acceptingId (null), onAccept(invitation), onReject(invitation)
 */
export default function InvitationActions({ invitation, acceptingId, onAccept, onReject }) {
  const busy = acceptingId !== null;
  return (
    <Stack direction="row" spacing={1}>
      <LoadingButton
        variant="contained" size="small" startIcon={<CheckIcon />}
        loading={acceptingId === invitation.planId} disabled={busy} onClick={() => onAccept(invitation)}
      >
        Aceptar
      </LoadingButton>
      <Button
        variant="outlined" color="error" size="small" startIcon={<CloseIcon />}
        disabled={busy} onClick={() => onReject(invitation)}
      >
        Rechazar
      </Button>
    </Stack>
  );
}
