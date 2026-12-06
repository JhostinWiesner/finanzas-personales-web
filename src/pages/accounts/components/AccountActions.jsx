import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { IconButton, Stack, Tooltip } from '@mui/material';

function stopAndCall(handler, row) {
  return (event) => {
    event.stopPropagation();
    handler(row);
  };
}

/**
 * Acciones de una cuenta (ver saldo, editar, eliminar), en la tabla y en la tarjeta. Detiene el clic para
 * que no active la fila clicable de la tabla.
 * Responsable: Juan José (Persona B)
 * Props: account, canWrite, onViewBalance(account), onEdit(account), onDelete(account)
 */
export default function AccountActions({ account, canWrite, onViewBalance, onEdit, onDelete }) {
  return (
    <Stack direction="row" spacing={0.5}>
      <Tooltip title="Ver saldo">
        <IconButton size="small" aria-label={`Ver saldo de ${account.name}`}
          onClick={stopAndCall(onViewBalance, account)}>
          <VisibilityIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {canWrite ? (
        <>
          <Tooltip title="Editar">
            <IconButton size="small" aria-label={`Editar ${account.name}`} onClick={stopAndCall(onEdit, account)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton size="small" color="error" aria-label={`Eliminar ${account.name}`}
              onClick={stopAndCall(onDelete, account)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </>
      ) : null}
    </Stack>
  );
}
