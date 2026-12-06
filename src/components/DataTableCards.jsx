import { Stack } from '@mui/material';

/**
 * Cuerpo en tarjetas de DataTable (pantallas menores que `md`). Solo lo importa DataTable.
 * Cada tarjeta es una caja propia con espacio entre ellas, para que se vea a cuál pertenecen sus acciones.
 * Responsable: Jhostin (Persona A)
 * Props: rows, renderCard(row, { onClick }), onRowClick?(row), getRowId(row)
 */
export default function DataTableCards({ rows, renderCard, onRowClick, getRowId }) {
  return (
    <Stack spacing={1.5}>
      {rows.map((row) => (
        <div key={getRowId(row)}>
          {renderCard(row, { onClick: onRowClick ? () => onRowClick(row) : undefined })}
        </div>
      ))}
    </Stack>
  );
}
