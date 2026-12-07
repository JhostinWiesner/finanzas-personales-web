import { Chip } from '@mui/material';

import { getCodeInfo, RECURRING_STATUSES } from '../../../constants/domainCodes';

/**
 * Chip de estado de un recurrente (Activo / Suspendido / Descontinuado).
 * Responsable: Persona B
 * Props: status ('A' | 'S' | 'B')
 */
export default function RecurringStatusChip({ status }) {
  const { label, color } = getCodeInfo(RECURRING_STATUSES, status);
  return <Chip size="small" label={label} color={color} />;
}
