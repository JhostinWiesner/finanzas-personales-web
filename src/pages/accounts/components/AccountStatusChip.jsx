import { Chip } from '@mui/material';

import { ACCOUNT_STATUSES, getCodeInfo } from '../../../constants/domainCodes';

/**
 * Chip de estado de una cuenta (Activa / Archivada).
 * Responsable: Juan José (Persona B)
 * Props: status ('A' | 'R')
 */
export default function AccountStatusChip({ status }) {
  const info = getCodeInfo(ACCOUNT_STATUSES, status);
  return <Chip label={info.label} color={info.color} size="small" />;
}
