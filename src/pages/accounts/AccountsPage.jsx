import { useState } from 'react';
import { Box, Button } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AddIcon from '@mui/icons-material/Add';

import * as accountService from '../../services/accountService';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import SegmentedFilter from '../../components/SegmentedFilter';
import StatCard from '../../components/StatCard';
import { ACCOUNT_STATUSES, codeFilterOptions } from '../../constants/domainCodes';
import { getErrorMessage } from '../../utils/apiError';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import AccountActions from './components/AccountActions';
import AccountBalanceDialog from './components/AccountBalanceDialog';
import AccountCard from './components/AccountCard';
import AccountFormDialog from './components/AccountFormDialog';
import AccountStatusChip from './components/AccountStatusChip';

const STATUS_OPTIONS = codeFilterOptions(ACCOUNT_STATUSES);
const SUMMARY_SX = { mb: 3, maxWidth: { xs: '100%', sm: 360 } };
const FILTER_SX = { mb: 2 };

function buildBalancesById(consolidated) {
  const balances = {};
  (consolidated?.accounts ?? []).forEach((item) => {
    balances[item.accountId] = item.currentBalance;
  });
  return balances;
}

function renderCurrentBalance(row, balancesById) {
  const currentBalance = balancesById[row.id];
  if (row.status === 'A' && currentBalance !== undefined) {
    return <MoneyText value={currentBalance} />;
  }
  return '—';
}

function applyStatusFilter(accounts, statusFilter) {
  if (!statusFilter) {
    return accounts ?? [];
  }
  return (accounts ?? []).filter((account) => account.status === statusFilter);
}

function buildColumns({ balancesById, canWrite, onViewBalance, onEdit, onDelete }) {
  return [
    { field: 'name', header: 'Nombre' },
    { field: 'accountTypeName', header: 'Tipo' },
    { field: 'status', header: 'Estado', render: (row) => <AccountStatusChip status={row.status} /> },
    { field: 'currentBalance', header: 'Saldo actual', render: (row) => renderCurrentBalance(row, balancesById) },
    {
      field: 'actions',
      header: 'Acciones',
      render: (row) => (
        <AccountActions account={row} canWrite={canWrite} onViewBalance={onViewBalance} onEdit={onEdit}
          onDelete={onDelete} />
      ),
    },
  ];
}

function renderConsolidatedSection(consolidated) {
  if (consolidated.error) {
    return (
      <Box sx={{ mb: 3 }}>
        <ErrorAlert error={consolidated.error} onRetry={consolidated.reload} />
      </Box>
    );
  }
  return (
    <Box sx={SUMMARY_SX}>
      <StatCard
        label="Saldo consolidado (activas)"
        value={<MoneyText value={consolidated.data?.totalBalance} />}
        icon={AccountBalanceWalletIcon}
        color="primary"
        loading={consolidated.loading}
      />
    </Box>
  );
}

function renderAccountsSection({
  accounts, loading, error, reload, statusFilter, onFilterChange, columns, createButton, onRowClick, renderCard,
}) {
  if (error) {
    return <ErrorAlert error={error} onRetry={reload} />;
  }
  if (!loading && accounts?.length === 0) {
    return <EmptyState message="Aún no tienes cuentas registradas." action={createButton} />;
  }
  return (
    <>
      <Box sx={FILTER_SX}>
        <SegmentedFilter value={statusFilter} onChange={onFilterChange} options={STATUS_OPTIONS} allLabel="Todas"
          aria-label="Estado de la cuenta" />
      </Box>
      <DataTable
        columns={columns}
        rows={applyStatusFilter(accounts, statusFilter)}
        loading={loading}
        emptyMessage="No hay cuentas con estos filtros."
        emptyAction={statusFilter ? <Button onClick={() => onFilterChange('')}>Quitar filtros</Button> : undefined}
        onRowClick={onRowClick}
        renderCard={renderCard}
      />
    </>
  );
}

/**
 * Cuentas financieras: saldo consolidado de activas, listado filtrable, detalle de saldo y CRUD.
 * Responsable: Juan José (Persona B)
 */
export default function AccountsPage() {
  const { user } = useAuth();
  const { notify } = useNotification();
  const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  const [statusFilter, setStatusFilter] = useState('');
  const [balanceAccount, setBalanceAccount] = useState(null);
  const [formAccount, setFormAccount] = useState(undefined);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const consolidated = useFetch(() => accountService.getConsolidatedBalance(), []);
  const { data: accounts, loading, error, reload } = useFetch(() => accountService.getAll(), []);

  const reloadAll = () => {
    reload();
    consolidated.reload();
  };

  const handleSaved = () => {
    setFormAccount(undefined);
    reloadAll();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await accountService.remove(deleteTarget.id);
      notify('Cuenta eliminada.', 'success');
      reloadAll();
    } catch (deleteError) {
      const status = deleteError.response?.status;
      notify(getErrorMessage(deleteError), status === 403 ? 'warning' : 'error');
      if (status === 404) {
        reloadAll();
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const balancesById = buildBalancesById(consolidated.data);
  const actionProps = {
    canWrite,
    onViewBalance: setBalanceAccount,
    onEdit: setFormAccount,
    onDelete: setDeleteTarget,
  };
  const columns = buildColumns({ balancesById, ...actionProps });
  const renderCard = (row, { onClick }) => (
    <AccountCard account={row} balance={renderCurrentBalance(row, balancesById)} onClick={onClick} {...actionProps} />
  );

  const createButton = canWrite ? (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormAccount(null)}>
      Nueva cuenta
    </Button>
  ) : null;

  return (
    <>
      <PageHeader title="Cuentas" subtitle="Tus cuentas financieras y su saldo consolidado" actions={createButton} />
      {renderConsolidatedSection(consolidated)}
      {renderAccountsSection({
        accounts,
        loading,
        error,
        reload,
        statusFilter,
        onFilterChange: setStatusFilter,
        columns,
        createButton,
        onRowClick: setBalanceAccount,
        renderCard,
      })}

      {balanceAccount ? (
        <AccountBalanceDialog account={balanceAccount} onClose={() => setBalanceAccount(null)} />
      ) : null}

      {formAccount !== undefined ? (
        <AccountFormDialog
          account={formAccount}
          onClose={() => setFormAccount(undefined)}
          onSaved={handleSaved}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar cuenta"
        message={deleteTarget ? `¿Eliminar la cuenta «${deleteTarget.name}»? Esta acción no se puede deshacer.` : ''}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
