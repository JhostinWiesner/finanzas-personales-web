import { Fragment } from 'react';

import { Divider } from '@mui/material';

/**
 * Cuerpo en tarjetas de DataTable (pantallas menores que `md`). Solo lo importa DataTable.
 * Responsable: Jhostin (Persona A)
 * Props: rows, renderCard(row, { onClick }), onRowClick?(row), getRowId(row)
 */
export default function DataTableCards({ rows, renderCard, onRowClick, getRowId }) {
  return rows.map((row, index) => (
    <Fragment key={getRowId(row)}>
      {index > 0 ? <Divider /> : null}
      {renderCard(row, { onClick: onRowClick ? () => onRowClick(row) : undefined })}
    </Fragment>
  ));
}
