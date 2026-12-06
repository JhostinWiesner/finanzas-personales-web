import { Button, Stack } from '@mui/material';

// Responsable: Persona B.
// `neutral` (tarjetas): botones en el color del texto, para que no se confundan con los montos verdes y rojos.
export default function FinanceActions({ onEdit, onDelete, onConfirm, neutral = false }) {
  return (
    <Stack direction="row" spacing={1}>
      {onConfirm ? <Button size="small" color={neutral ? 'inherit' : 'primary'} onClick={onConfirm}>Confirmar</Button> : null}
      <Button size="small" color={neutral ? 'inherit' : 'primary'} onClick={onEdit}>Editar</Button>
      <Button size="small" color={neutral ? 'inherit' : 'error'} onClick={onDelete}>Eliminar</Button>
    </Stack>
  );
}
