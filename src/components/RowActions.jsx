import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { Button, IconButton, Stack, Tooltip } from '@mui/material';

const EMPTY_EXTRA = [];
// Gris de relleno para que el texto se lea como botón y no como texto suelto (sirve en la tabla y en el pie de la tarjeta).
const TEXT_BUTTON_SX = { bgcolor: 'action.selected', '&:hover': { bgcolor: 'action.focus' } };
const DELETE_SX = { '&:hover, &:focus-visible': { color: 'error.main' } };
const stop = (event) => event.stopPropagation();

/**
 * Acciones de una fila o tarjeta. Editar y eliminar siempre como icono (lápiz y papelera, neutros; la
 * papelera se pone roja al pasar o enfocar); las acciones del dominio, como botones de texto con relleno gris
 * antes de los iconos. Detiene el clic para no activar la fila clicable de la tabla.
 * Responsable: Jhostin (Persona A)
 * Props: name (registro, para los aria-label: «Editar Netflix»), onEdit?(), onDelete?(),
 *        extra? [{ label, onClick, ariaLabel? }]
 */
export default function RowActions({ name, onEdit, onDelete, extra = EMPTY_EXTRA }) {
  if (!onEdit && !onDelete && extra.length === 0) {
    return null;
  }
  return (
    <Stack direction="row" spacing={1} onClick={stop} sx={{ alignItems: 'center' }}>
      {extra.map((action) => (
        <Button key={action.label} size="small" color="inherit" sx={TEXT_BUTTON_SX} aria-label={action.ariaLabel}
          onClick={action.onClick}>
          {action.label}
        </Button>
      ))}
      {onEdit ? (
        <Tooltip title="Editar">
          <IconButton aria-label={`Editar ${name}`} onClick={onEdit}><EditIcon /></IconButton>
        </Tooltip>
      ) : null}
      {onDelete ? (
        <Tooltip title="Eliminar">
          <IconButton aria-label={`Eliminar ${name}`} onClick={onDelete} sx={DELETE_SX}><DeleteIcon /></IconButton>
        </Tooltip>
      ) : null}
    </Stack>
  );
}
