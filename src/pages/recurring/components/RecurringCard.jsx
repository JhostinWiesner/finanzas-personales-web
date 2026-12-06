import ListCard from '../../../components/ListCard';
import MoneyText from '../../../components/MoneyText';
import { getCodeInfo, RECURRING_FREQUENCIES } from '../../../constants/domainCodes';
import NextDate from './NextDate';
import RecurringActions from './RecurringActions';
import RecurringStatusChip from './RecurringStatusChip';

/**
 * Tarjeta de un recurrente para el celular (DataTable → renderCard).
 * Responsable: Persona B
 * Props: row, open?(mode, row) (sin él, la tarjeta no muestra acciones)
 */
export default function RecurringCard({ row, open, onClick }) {
  const frequency = getCodeInfo(RECURRING_FREQUENCIES, row.frequency).label;
  return (
    <ListCard
      title={row.name}
      subtitle={`${row.categoryName} · ${row.financialAccountName} · ${frequency}`}
      trailing={<MoneyText value={row.amount} type={row.categoryType} />}
      meta={(
        <>
          <NextDate row={row} />
          <RecurringStatusChip status={row.status} />
        </>
      )}
      actions={open ? <RecurringActions row={row} open={open} /> : null}
      onClick={onClick}
    />
  );
}
