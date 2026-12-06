import { Chip } from '@mui/material';

import { CATEGORY_TYPES, getCodeInfo } from '../../../constants/domainCodes';

/**
 * Chips de tipo (Ingreso / Gasto) y alcance (Global / Propia) de una categoría, en la tabla y en la tarjeta.
 * Responsable: Juan José (Persona B)
 * Props: type ('I' | 'G'), global
 */
export function TypeChip({ type }) {
  const info = getCodeInfo(CATEGORY_TYPES, type);
  return <Chip label={info.label} color={info.color} size="small" />;
}

export function ScopeChip({ global }) {
  return <Chip label={global ? 'Global' : 'Propia'} color={global ? 'primary' : 'default'} size="small" />;
}
