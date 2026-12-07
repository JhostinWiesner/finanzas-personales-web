import { Chip } from '@mui/material';

import ListCard from '../../../components/ListCard';
import MoneyText from '../../../components/MoneyText';
import { DEBT_STATUSES, DEBT_TYPES, getCodeInfo } from '../../../constants/domainCodes';
import { formatDate } from '../../../utils/format';

function CodeChip({ table, code }) {
  const info = getCodeInfo(table, code);
  return <Chip label={info.label} color={info.color} size="small" />;
}

/**
 * Tarjeta de una deuda para el celular (DataTable → renderCard); el clic abre el detalle.
 * Responsable: Persona C
 * Props: debt (DebtResponse), onClick?
 */
export default function DebtCard({ debt, onClick }) {
  return (
    <ListCard
      title={debt.counterparty}
      subtitle={<CodeChip table={DEBT_TYPES} code={debt.type} />}
      trailing={<MoneyText value={debt.totalAmount} type={debt.type} />}
      meta={(
        <>
          <span>Vence {formatDate(debt.dueDate) || '—'}</span>
          <CodeChip table={DEBT_STATUSES} code={debt.status} />
        </>
      )}
      onClick={onClick}
    />
  );
}
