import ListCard from '../../../components/ListCard';
import InvitationActions from './InvitationActions';

/**
 * Tarjeta de una invitación a un plan compartido para el celular (DataTable → renderCard).
 * Responsable: Persona C
 * Props: invitation, acceptingId, onAccept(invitation), onReject(invitation)
 */
export default function InvitationCard({ invitation, acceptingId, onAccept, onReject }) {
  return (
    <ListCard
      title={invitation.planName}
      subtitle={invitation.ownerName}
      actions={<InvitationActions invitation={invitation} acceptingId={acceptingId} onAccept={onAccept}
        onReject={onReject} />}
    />
  );
}
