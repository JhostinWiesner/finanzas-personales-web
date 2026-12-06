import { Stack, Tab, Tabs } from '@mui/material';

import SegmentedFilter from '../../../components/SegmentedFilter';
import { CATEGORY_TYPES, codeFilterOptions } from '../../../constants/domainCodes';

const TYPE_OPTIONS = codeFilterOptions(CATEGORY_TYPES, ['G', 'I']);

/**
 * Filtros de categorías: pestañas por alcance (todas, propias, globales) y filtro segmentado por tipo (I/G).
 * En el celular van en dos filas (C-04).
 * Responsable: Juan José (Persona B)
 * Props: scope ('all' | 'own' | 'global'), type ('' | 'I' | 'G'), onScopeChange, onTypeChange,
 *        globalOnly (false; ADMIN sin FINANCE_WRITE: no tiene categorías propias, así que no hay pestañas)
 */
export default function CategoryFilters({ scope, type, onScopeChange, onTypeChange, globalOnly = false }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ mb: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
    >
      {globalOnly ? <span /> : (
        <Tabs value={scope} onChange={(_event, nextScope) => onScopeChange(nextScope)}>
          <Tab label="Todas" value="all" />
          <Tab label="Propias" value="own" />
          <Tab label="Globales" value="global" />
        </Tabs>
      )}
      <SegmentedFilter value={type} onChange={onTypeChange} options={TYPE_OPTIONS} allLabel="Todos"
        aria-label="Tipo de categoría" />
    </Stack>
  );
}
