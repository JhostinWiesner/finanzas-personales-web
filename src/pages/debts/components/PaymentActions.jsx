import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { IconButton, Stack, Tooltip } from '@mui/material';

/**
 * Editar y eliminar un abono, en la tabla y en la tarjeta.
 * Responsable: Persona C
 * Props: payment, onEdit(payment), onDelete(payment)
 */
export default function PaymentActions({ payment, onEdit, onDelete }) {
  return (
    <Stack direction="row" spacing={0.5}>
      <Tooltip title="Editar">
        <IconButton size="small" aria-label="Editar abono" onClick={() => onEdit(payment)}>
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Eliminar">
        <IconButton size="small" color="error" aria-label="Eliminar abono" onClick={() => onDelete(payment)}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}
