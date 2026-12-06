import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@mui/material';

import * as savingsPlanService from '../../services/savingsPlanService';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import { getErrorMessage } from '../../utils/apiError';
import InvitationActions from './components/InvitationActions';
import InvitationCard from './components/InvitationCard';

/** Severidad de la notificación de una acción fallida (architecture.md → Manejo de errores). */
function errorSeverity(error) {
  return error.response?.status === 403 ? 'warning' : 'error';
}

/** Columnas; la de acciones recibe el estado de la página por parámetro. */
function buildColumns(actionProps) {
  return [
    { field: 'planName', header: 'Plan' },
    { field: 'ownerName', header: 'Propietario' },
    {
      field: 'actions',
      header: 'Acciones',
      render: (row) => <InvitationActions invitation={row} {...actionProps} />,
    },
  ];
}

/** Cuerpo: error de carga, vacío con «Ir a mis planes» (CA-41) o tabla. */
function InvitationsBody({ invitationsFetch, columns, actionProps }) {
  const { data, loading, error, reload } = invitationsFetch;
  if (error) {
    return <ErrorAlert error={error} onRetry={reload} />;
  }
  if (!loading && data?.length === 0) {
    return (
      <EmptyState
        message="No tienes invitaciones pendientes"
        action={<Button component={Link} to="/savings-plans" variant="outlined">Ir a mis planes</Button>}
      />
    );
  }
  return (
    <DataTable columns={columns} rows={data ?? []} loading={loading} getRowId={(row) => row.participantId}
      renderCard={(row) => <InvitationCard invitation={row} {...actionProps} />} />
  );
}

/**
 * Invitaciones pendientes a planes compartidos: aceptar o rechazar.
 * Responsable: Persona C
 */
export default function InvitationsPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [acceptingId, setAcceptingId] = useState(null);
  const [toReject, setToReject] = useState(null);
  const [rejecting, setRejecting] = useState(false);
  const invitationsFetch = useFetch(() => savingsPlanService.getInvitations(), []);

  // Aceptar lleva al detalle del plan (C-06).
  const handleAccept = async (invitation) => {
    setAcceptingId(invitation.planId);
    try {
      await savingsPlanService.acceptInvitation(invitation.planId);
      notify(`Te uniste al plan ${invitation.planName}.`, 'success');
      navigate(`/savings-plans/${invitation.planId}`);
    } catch (error) {
      notify(getErrorMessage(error), errorSeverity(error));
      setAcceptingId(null);
      invitationsFetch.reload();
    }
  };

  const handleReject = async () => {
    setRejecting(true);
    try {
      await savingsPlanService.rejectInvitation(toReject.planId);
      notify('Invitación rechazada.', 'success');
    } catch (error) {
      notify(getErrorMessage(error), errorSeverity(error));
    } finally {
      setRejecting(false);
      setToReject(null);
      invitationsFetch.reload();
    }
  };

  const actionProps = { acceptingId, onAccept: handleAccept, onReject: setToReject };
  const columns = buildColumns(actionProps);

  return (
    <>
      <PageHeader title="Invitaciones" subtitle="Planes compartidos a los que te invitaron" backTo="/savings-plans" />
      <InvitationsBody invitationsFetch={invitationsFetch} columns={columns} actionProps={actionProps} />
      <ConfirmDialog
        open={Boolean(toReject)}
        title="Rechazar invitación"
        message={toReject ? `¿Rechazar la invitación a ${toReject.planName}?` : ''}
        confirmLabel="Rechazar"
        loading={rejecting}
        onConfirm={handleReject}
        onCancel={() => setToReject(null)}
      />
    </>
  );
}
