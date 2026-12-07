import { Box, Chip } from '@mui/material';

import ListCard from '../../../components/ListCard';
import MoneyText from '../../../components/MoneyText';
import { CONTRIBUTION_STATUSES, getCodeInfo } from '../../../constants/domainCodes';
import { formatDate } from '../../../utils/format';
import WithdrawButton from './WithdrawButton';

/**
 * Tarjeta de un aporte para el celular (DataTable → renderCard). Los retirados se ven en gris (RN-04).
 * Responsable: Persona C
 * Props: contribution, mine (es mío), onWithdraw(contribution)
 */
export default function ContributionCard({ contribution, mine, onWithdraw }) {
  const info = getCodeInfo(CONTRIBUTION_STATUSES, contribution.status);
  const withdrawn = contribution.status === 'R';
  const dim = withdrawn ? { color: 'text.disabled' } : undefined;
  return (
    <ListCard
      title={<Box component="span" sx={dim}>{contribution.participantName}</Box>}
      subtitle={formatDate(contribution.date)}
      trailing={<Box component="span" sx={dim}><MoneyText value={contribution.amount} /></Box>}
      meta={<Chip label={info.label} color={info.color} size="small" />}
      actions={mine && !withdrawn ? <WithdrawButton contribution={contribution} onWithdraw={onWithdraw} /> : null}
    />
  );
}
