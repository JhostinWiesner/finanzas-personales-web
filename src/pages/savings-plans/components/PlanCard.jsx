import { Chip } from '@mui/material';

import ListCard from '../../../components/ListCard';
import MoneyText from '../../../components/MoneyText';
import { getCodeInfo, SAVINGS_PLAN_SHARED, SAVINGS_PLAN_STATUSES } from '../../../constants/domainCodes';
import { formatDate } from '../../../utils/format';

/**
 * Tarjeta de un plan de ahorro para el celular (DataTable → renderCard); el clic abre el detalle.
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse), onClick?
 */
export default function PlanCard({ plan, onClick }) {
  const shared = plan.shared === 'S';
  const status = getCodeInfo(SAVINGS_PLAN_STATUSES, plan.status);
  const subtitle = shared
    ? `${getCodeInfo(SAVINGS_PLAN_SHARED, plan.shared).label} · ${plan.ownerName}`
    : getCodeInfo(SAVINGS_PLAN_SHARED, plan.shared).label;
  return (
    <ListCard
      title={plan.name}
      subtitle={subtitle}
      trailing={<MoneyText value={plan.targetAmount} />}
      meta={(
        <>
          <span>Meta para el {formatDate(plan.targetDate) || '—'}</span>
          <Chip label={status.label} color={status.color} size="small" />
        </>
      )}
      onClick={onClick}
    />
  );
}
