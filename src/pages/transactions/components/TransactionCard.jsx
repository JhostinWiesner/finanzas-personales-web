import ListCard from '../../../components/ListCard';
import MoneyText from '../../../components/MoneyText';
import { formatDate } from '../../../utils/format';
import FinanceActions from './FinanceActions';

/**
 * Tarjeta de un movimiento para el celular (DataTable → renderCard).
 * Responsable: Jhostin (Persona A)
 * Props: row, type ('I' | 'G'), onEdit?(row), onDelete(row), onClick?
 */
export default function TransactionCard({ row, type, onEdit, onDelete, onClick }) {
  return (
    <ListCard
      title={row.description || row.categoryName}
      subtitle={`${row.categoryName} · ${row.financialAccountName}`}
      trailing={<MoneyText value={row.amount} type={type} />}
      meta={<span>{formatDate(row.date)}</span>}
      actions={onEdit ? <FinanceActions neutral onEdit={() => onEdit(row)} onDelete={() => onDelete(row)} /> : null}
      onClick={onClick}
    />
  );
}
