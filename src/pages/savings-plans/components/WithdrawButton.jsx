import UndoIcon from '@mui/icons-material/Undo';
import { IconButton, Tooltip } from '@mui/material';

/**
 * «Retirar aporte», en la tabla y en la tarjeta de aportes.
 * Responsable: Persona C
 * Props: contribution, onWithdraw(contribution)
 */
export default function WithdrawButton({ contribution, onWithdraw }) {
  return (
    <Tooltip title="Retirar aporte">
      <IconButton size="small" color="error" aria-label="Retirar aporte" onClick={() => onWithdraw(contribution)}>
        <UndoIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
