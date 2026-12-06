import { Box, ButtonBase, Paper, Stack, Typography } from '@mui/material';

const BODY_SX = { px: 2, py: 1.5 };
const FOOTER_SX = { px: 1, py: 0.5, display: 'flex', justifyContent: 'flex-end', bgcolor: 'action.hover' };
const BUTTON_SX = { display: 'block', width: '100%', textAlign: 'left', borderRadius: 1 };

function CardBody({ title, subtitle, trailing, meta }) {
  return (
    <>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 500 }} noWrap>{title}</Typography>
          {subtitle ? <Typography variant="body2" color="text.secondary" noWrap>{subtitle}</Typography> : null}
        </Box>
        {trailing ? <Box sx={{ flexShrink: 0, textAlign: 'right' }}>{trailing}</Box> : null}
      </Stack>
      {meta ? (
        <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 0.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {meta}
        </Stack>
      ) : null}
    </>
  );
}

/**
 * Tarjeta de un registro para el celular: título, subtítulo, valor a la derecha, metadatos y acciones.
 * Con `onClick`, un ButtonBase envuelve todo menos `actions` (un botón dentro de otro no es HTML válido):
 * el Tab pasa primero por la tarjeta y luego por sus acciones. Nada interactivo dentro del área clicable.
 * Es una caja con borde propio; las acciones van en un pie con fondo suave, dentro de la misma caja.
 * Responsable: Jhostin (Persona A)
 * Props: title, subtitle?, trailing?, meta?, actions?, onClick?
 */
export default function ListCard({ title, subtitle, trailing, meta, actions, onClick }) {
  const body = <CardBody title={title} subtitle={subtitle} trailing={trailing} meta={meta} />;
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box sx={BODY_SX}>
        {onClick ? <ButtonBase onClick={onClick} sx={BUTTON_SX}><Box sx={{ width: '100%' }}>{body}</Box></ButtonBase> : body}
      </Box>
      {actions ? <Box sx={FOOTER_SX}>{actions}</Box> : null}
    </Paper>
  );
}
