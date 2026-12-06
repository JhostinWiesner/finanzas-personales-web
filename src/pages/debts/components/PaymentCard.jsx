import ListCard from '../../../components/ListCard';
import MoneyText from '../../../components/MoneyText';
import { formatDate } from '../../../utils/format';
import PaymentActions from './PaymentActions';

/**
 * Tarjeta de un abono para el celular (DataTable → renderCard).
 * Responsable: Persona C
 * Props: payment, canWrite, onEdit(payment), onDelete(payment)
 */
export default function PaymentCard({ payment, canWrite, onEdit, onDelete }) {
  return (
    <ListCard
      title={formatDate(payment.date)}
      trailing={<MoneyText value={payment.amount} />}
      actions={canWrite ? <PaymentActions payment={payment} onEdit={onEdit} onDelete={onDelete} /> : null}
    />
  );
}
