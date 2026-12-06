import { useState } from 'react';

import { Button, Stack } from '@mui/material';

import DataTable from '../../components/DataTable';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import SegmentedFilter from '../../components/SegmentedFilter';
import { codeFilterOptions, getCodeInfo, RECURRING_FREQUENCIES, RECURRING_STATUSES } from '../../constants/domainCodes';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import * as accountsApi from '../../services/accountService';
import * as categoriesApi from '../../services/categoryService';
import * as recurring from '../../services/recurringService';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import FinanceActions from '../transactions/components/FinanceActions';
import NextDate from './components/NextDate';
import RecurringCard from './components/RecurringCard';
import RecurringDialogs from './components/RecurringDialogs';
import RecurringStatusChip from './components/RecurringStatusChip';

const EMPTY = [];
const STATUS_OPTIONS = codeFilterOptions(RECURRING_STATUSES);

function columnsFor(open) {
  const columns = [
    { field: 'name', header: 'Nombre' },
    { field: 'financialAccountName', header: 'Cuenta' },
    { field: 'categoryName', header: 'Categoría' },
    { field: 'amount', header: 'Monto', render: (row) => <MoneyText value={row.amount} type={row.categoryType} /> },
    { field: 'frequency', header: 'Frecuencia', render: (row) => getCodeInfo(RECURRING_FREQUENCIES, row.frequency).label },
    { field: 'nextDate', header: 'Próximo cobro', render: (row) => <NextDate row={row} /> },
    { field: 'status', header: 'Estado', render: (row) => <RecurringStatusChip status={row.status} /> },
  ];
  if (open) {
    columns.push({ field: 'actions', header: 'Acciones', render: (row) => (
      <FinanceActions onEdit={() => open('edit', row)} onDelete={() => open('delete', row)}
        onConfirm={row.status === 'A' ? () => open('confirm', row) : undefined} />
    ) });
  }
  return columns;
}

// Responsable: Persona B.
export default function RecurringPage() {
  const { user } = useAuth();
  const { notify } = useNotification();
  const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  const [status, setStatus] = useState('');
  const [dialog, setDialog] = useState(null);
  const catalog = useFetch(() => Promise.all([accountsApi.getAll(), categoriesApi.getAll()]), []);
  const list = useFetch(() => recurring.getAll(status ? { status } : undefined), [status]);
  const [accounts, categories] = catalog.data ?? [EMPTY, EMPTY];
  const open = (mode, row) => setDialog({ mode, row });
  const close = () => setDialog(null);

  function changed(success = true, message) {
    close();
    if (success) {
      notify(message, 'success');
    }
    list.reload();
  }

  return (
    <Stack spacing={2}>
      <PageHeader title="Movimientos recurrentes" actions={canWrite ? (
        <Button variant="contained" disabled={catalog.loading || Boolean(catalog.error)} onClick={() => open('create')}>
          Nuevo recurrente
        </Button>
      ) : null} />
      <ErrorAlert error={catalog.error} onRetry={catalog.reload} />
      <SegmentedFilter value={status} onChange={setStatus} options={STATUS_OPTIONS} allLabel="Todos"
        aria-label="Estado del recurrente" />
      <ErrorAlert error={list.error} onRetry={list.reload} />
      {!list.error ? <DataTable columns={columnsFor(canWrite ? open : null)} rows={list.data}
        loading={list.loading} renderCard={(row) => (
          <RecurringCard row={row} open={canWrite ? open : null} />
        )}
        emptyMessage={status ? 'No hay recurrentes con estos filtros.' : 'Aún no tienes movimientos recurrentes.'}
        emptyAction={status ? <Button onClick={() => setStatus('')}>Quitar filtros</Button> : undefined} /> : null}
      {dialog ? <RecurringDialogs dialog={dialog} accounts={accounts} categories={categories}
        onChanged={changed} onClose={close} /> : null}
    </Stack>
  );
}
