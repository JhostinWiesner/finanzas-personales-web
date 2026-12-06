import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { IconButton, Stack, Tooltip } from '@mui/material';

/**
 * Editar y eliminar una categoría, en la tabla y en la tarjeta. Una global solo la gestiona un ADMIN.
 * Responsable: Juan José (Persona B)
 * Props: category, isAdmin, onEdit(category), onDelete(category)
 */
export default function CategoryActions({ category, isAdmin, onEdit, onDelete }) {
  if (category.global && !isAdmin) {
    return null;
  }
  return (
    <Stack direction="row" spacing={0.5}>
      <Tooltip title="Editar">
        <IconButton size="small" aria-label={`Editar ${category.name}`} onClick={() => onEdit(category)}>
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Eliminar">
        <IconButton size="small" color="error" aria-label={`Eliminar ${category.name}`}
          onClick={() => onDelete(category)}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}
