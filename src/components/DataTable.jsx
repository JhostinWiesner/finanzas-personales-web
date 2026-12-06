import {
  Box,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import DataTableCards from './DataTableCards';
import EmptyState from './EmptyState';

const defaultGetRowId = (row) => row.id;
const CLICKABLE_ROW_SX = { cursor: 'pointer' };
const LOADER_BOX_SX = { display: 'flex', justifyContent: 'center', py: 6 };

function renderCell(column, row) {
  return column.render ? column.render(row) : row[column.field];
}

function getRowHandler(onRowClick, row) {
  return onRowClick ? () => onRowClick(row) : undefined;
}

function isPaginated(total, page, onPageChange) {
  return Number.isInteger(total) && Number.isInteger(page) && Boolean(onPageChange);
}

function formatDisplayedRows({ from, to, count }) {
  return `${from}–${to} de ${count}`;
}

function Pager({ total, page, size, onPageChange }) {
  if (!isPaginated(total, page, onPageChange)) {
    return null;
  }
  return (
    <TablePagination
      component="div"
      count={total}
      page={page}
      rowsPerPage={size}
      onPageChange={(_event, newPage) => onPageChange(newPage)}
      rowsPerPageOptions={[]}
      labelDisplayedRows={formatDisplayedRows}
    />
  );
}

function Grid({ columns, rows, onRowClick, getRowId }) {
  const clickable = Boolean(onRowClick);
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <TableCell key={col.field}>{col.header}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={getRowId(row)}
              hover={clickable}
              onClick={getRowHandler(onRowClick, row)}
              sx={clickable ? CLICKABLE_ROW_SX : undefined}
            >
              {columns.map((col) => (
                <TableCell key={col.field}>{renderCell(col, row)}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

/**
 * Tabla genérica reutilizada por todos los listados.
 * Responsable: Juan José (Persona B)
 * Props:
 *   columns: [{ field, header, render?(row) }]
 *   rows: []
 *   loading (false), emptyMessage ('No hay registros.'), onRowClick?(row), getRowId ((row) => row.id)
 *   page?, size (20), total?, onPageChange?(page)   ← paginación del backend (Page de Spring)
 *   renderCard?(row, { onClick }) ← en pantallas menores que `md` muestra tarjetas (ListCard) en vez de la tabla
 *   emptyAction? ← nodo bajo el mensaje de vacío (por ejemplo, «Quitar filtros»)
 */
export default function DataTable({
  columns,
  rows,
  loading = false,
  emptyMessage = 'No hay registros.',
  onRowClick,
  getRowId = defaultGetRowId,
  page,
  size = 20,
  total,
  onPageChange,
  renderCard,
  emptyAction,
}) {
  const theme = useTheme();
  const small = useMediaQuery(theme.breakpoints.down('md'));

  if (loading) {
    return (
      <Paper variant="outlined">
        <Box sx={LOADER_BOX_SX}>
          <CircularProgress />
        </Box>
      </Paper>
    );
  }

  const safeRows = rows ?? [];
  if (safeRows.length === 0) {
    return (
      <Paper variant="outlined">
        <EmptyState message={emptyMessage} action={emptyAction} />
      </Paper>
    );
  }

  const pager = <Pager total={total} page={page} size={size} onPageChange={onPageChange} />;

  if (renderCard && small) {
    return (
      <Box>
        <DataTableCards rows={safeRows} renderCard={renderCard} onRowClick={onRowClick} getRowId={getRowId} />
        {pager}
      </Box>
    );
  }

  return (
    <Paper variant="outlined">
      <Grid columns={columns} rows={safeRows} onRowClick={onRowClick} getRowId={getRowId} />
      {pager}
    </Paper>
  );
}
