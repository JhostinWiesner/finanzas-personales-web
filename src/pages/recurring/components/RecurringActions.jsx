import RowActions from '../../../components/RowActions';

const CONFIRM = 'Confirmar';

/**
 * Acciones de un recurrente en la tabla y en la tarjeta: «Confirmar» (solo si está activo), editar y eliminar.
 * Responsable: Persona B
 * Props: row, open(mode, row)
 */
export default function RecurringActions({ row, open }) {
  const extra = row.status === 'A' ? [{ label: CONFIRM, ariaLabel: `${CONFIRM} ${row.name}`, onClick: () => open('confirm', row) }] : undefined;
  return <RowActions name={row.name} extra={extra} onEdit={() => open('edit', row)} onDelete={() => open('delete', row)} />;
}
