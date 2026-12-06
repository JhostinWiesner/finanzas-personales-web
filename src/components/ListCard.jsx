import { Box, ButtonBase, Divider, Stack, Typography } from '@mui/material';

const CARD_SX = { px: 2, py: 1.5 };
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
 * Responsable: Jhostin (Persona A)
 * Props: title, subtitle?, trailing?, meta?, actions?, onClick?
 */
export default function ListCard({ title, subtitle, trailing, meta, actions, onClick }) {
  const body = <CardBody title={title} subtitle={subtitle} trailing={trailing} meta={meta} />;
  return (
    <Box sx={CARD_SX}>
      {onClick ? <ButtonBase onClick={onClick} sx={BUTTON_SX}><Box sx={{ width: '100%' }}>{body}</Box></ButtonBase> : body}
      {actions ? (
        <>
          <Divider sx={{ my: 1 }} />
          <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>{actions}</Stack>
        </>
      ) : null}
    </Box>
  );
}
