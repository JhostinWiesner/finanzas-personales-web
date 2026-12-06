import { Box, Chip, LinearProgress, Typography } from '@mui/material';

import ListCard from '../../../components/ListCard';
import MoneyText from '../../../components/MoneyText';
import RowActions from '../../../components/RowActions';
import { BUDGET_ALERT_LEVELS, getCodeInfo } from '../../../constants/domainCodes';
import { formatMoney, formatPercent } from '../../../utils/format';

function BudgetMeta({ row }) {
  const { label, color } = getCodeInfo(BUDGET_ALERT_LEVELS, row.alertLevel);
  return (
    <>
      <Box sx={{ width: '100%' }}>
        <LinearProgress variant="determinate" value={Math.max(0, Math.min(100, row.percentage))}
          color={color === 'default' ? 'primary' : color} aria-label={`Ejecución de ${row.categoryName}`} />
      </Box>
      <Chip label={label} color={color} size="small" />
      {row.exceededAmount > 0 ? (
        <Typography variant="body2" color="error.main">
          Excedido por <MoneyText value={row.exceededAmount} type="G" />
        </Typography>
      ) : null}
    </>
  );
}

/**
 * Tarjeta de la ejecución de un presupuesto para el celular (DataTable → renderCard).
 * Responsable: Persona B
 * Props: row (BudgetExecution), open?(mode, row) (sin él, la tarjeta no muestra acciones)
 */
export default function BudgetCard({ row, open }) {
  return (
    <ListCard
      title={row.categoryName}
      subtitle={`${formatMoney(row.consumedAmount)} de ${formatMoney(row.capAmount)}`}
      trailing={formatPercent(row.percentage)}
      meta={<BudgetMeta row={row} />}
      actions={open ? (
        <RowActions name={row.categoryName} onEdit={() => open('edit', row)} onDelete={() => open('delete', row)} />
      ) : null}
    />
  );
}
