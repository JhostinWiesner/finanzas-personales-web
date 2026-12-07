import RowActions from '../../../components/RowActions';

/**
 * Editar y eliminar un abono, en la tabla y en la tarjeta.
 * Responsable: Persona C
 * Props: payment, onEdit(payment), onDelete(payment)
 */
export default function PaymentActions({ payment, onEdit, onDelete }) {
  return <RowActions name="abono" onEdit={() => onEdit(payment)} onDelete={() => onDelete(payment)} />;
}
