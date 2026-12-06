import RowActions from '../../../components/RowActions';

/**
 * «Retirar» un aporte (texto: un icono no lo explica), en la tabla y en la tarjeta de aportes.
 * Responsable: Persona C
 * Props: contribution, onWithdraw(contribution)
 */
export default function WithdrawButton({ contribution, onWithdraw }) {
  const extra = [{ label: 'Retirar', ariaLabel: 'Retirar aporte', onClick: () => onWithdraw(contribution) }];
  return <RowActions name="aporte" extra={extra} />;
}
