import ListCard from '../../../components/ListCard';
import AccountActions from './AccountActions';
import AccountStatusChip from './AccountStatusChip';

/**
 * Tarjeta de una cuenta para el celular (DataTable → renderCard).
 * Responsable: Juan José (Persona B)
 * Props: account, balance (nodo con el saldo actual), canWrite, onViewBalance, onEdit, onDelete, onClick?
 */
export default function AccountCard({ account, balance, canWrite, onViewBalance, onEdit, onDelete, onClick }) {
  return (
    <ListCard
      title={account.name}
      subtitle={account.accountTypeName}
      trailing={balance}
      meta={<AccountStatusChip status={account.status} />}
      actions={<AccountActions account={account} canWrite={canWrite} onViewBalance={onViewBalance}
        onEdit={onEdit} onDelete={onDelete} />}
      onClick={onClick}
    />
  );
}
