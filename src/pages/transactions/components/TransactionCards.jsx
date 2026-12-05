import {
  Box, CircularProgress, Divider, Paper, Stack, TablePagination, Typography,
} from '@mui/material';

import EmptyState from '../../../components/EmptyState';
import MoneyText from '../../../components/MoneyText';
import { formatDate } from '../../../utils/format';
import FinanceActions from './FinanceActions';

const formatDisplayedRows = ({ from, to, count }) => `${from}–${to} de ${count}`;

function TransactionCard({ row, type, onEdit, onDelete }) {
  return (
    <Box sx={{ px: 2, py: 1.5 }}>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 500 }} noWrap>{row.description || row.categoryName}</Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {row.categoryName} · {row.financialAccountName}
          </Typography>
          <Typography variant="caption" color="text.secondary">{formatDate(row.date)}</Typography>
        </Box>
        <Box sx={{ flexShrink: 0 }}><MoneyText value={row.amount} type={type} /></Box>
      </Stack>
      {onEdit ? (
        <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 0.5 }}>
          <FinanceActions onEdit={() => onEdit(row)} onDelete={() => onDelete(row)} />
        </Stack>
      ) : null}
    </Box>
  );
}

/**
 * Movimientos como tarjetas, para pantallas pequeñas (la tabla de 6 columnas no cabe).
 * Responsable: Jhostin (Persona A)
 * Props: rows, loading, typeOf(row), onEdit?, onDelete?, page, total, onPageChange, emptyMessage
 */
export default function TransactionCards({ rows, loading, typeOf, onEdit, onDelete, page, total, onPageChange, emptyMessage }) {
  if (loading) {
    return (
      <Paper variant="outlined" sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Paper>
    );
  }
  if (rows.length === 0) {
    return <Paper variant="outlined"><EmptyState message={emptyMessage} /></Paper>;
  }
  return (
    <Paper variant="outlined">
      {rows.map((row, index) => (
        <Box key={row.id}>
          {index > 0 ? <Divider /> : null}
          <TransactionCard row={row} type={typeOf(row)} onEdit={onEdit} onDelete={onDelete} />
        </Box>
      ))}
      {Number.isInteger(total) ? (
        <TablePagination component="div" count={total} page={page} rowsPerPage={20}
          onPageChange={(_event, next) => onPageChange(next)} rowsPerPageOptions={[]}
          labelDisplayedRows={formatDisplayedRows} />
      ) : null}
    </Paper>
  );
}
