import { Stack } from '@mui/material';

import SegmentedFilter from '../../../components/SegmentedFilter';
import { codeFilterOptions, DEBT_STATUSES, DEBT_TYPES } from '../../../constants/domainCodes';

const TYPE_OPTIONS = codeFilterOptions(DEBT_TYPES);
const STATUS_OPTIONS = codeFilterOptions(DEBT_STATUSES);

/**
 * Filtros del listado de deudas por tipo y estado. Se aplican en el cliente (C-06): `''` = «Todas».
 * Responsable: Persona C
 * Props: filters ({ type, status }), onChange(nextFilters)
 */
export default function DebtFilters({ filters, onChange }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2, alignItems: { sm: 'center' } }}>
      <SegmentedFilter value={filters.type} onChange={(type) => onChange({ ...filters, type })}
        options={TYPE_OPTIONS} allLabel="Todas" aria-label="Tipo de deuda" />
      <SegmentedFilter value={filters.status} onChange={(status) => onChange({ ...filters, status })}
        options={STATUS_OPTIONS} allLabel="Todas" aria-label="Estado de la deuda" />
    </Stack>
  );
}
