import RowActions from '../../../components/RowActions';

/**
 * Editar y eliminar una cuenta, en la tabla y en la tarjeta. Sin «Ver saldo»: el clic en la fila o en la
 * tarjeta ya abre el saldo. Sin FINANCE_WRITE no hay acciones.
 * Responsable: Juan José (Persona B)
 * Props: account, canWrite, onEdit(account), onDelete(account)
 */
export default function AccountActions({ account, canWrite, onEdit, onDelete }) {
  if (!canWrite) {
    return null;
  }
  return <RowActions name={account.name} onEdit={() => onEdit(account)} onDelete={() => onDelete(account)} />;
}
