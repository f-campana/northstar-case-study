'use client'

import {
  DealPendingCommitmentsTable,
  type DealPendingCommitmentsTableLabels,
  type DealPendingCommitmentsTableLifecycleState,
  type PendingCommitmentRow,
} from '@repo/kit/deal-pending-commitments-table'
import { useFormatter, useTranslations } from 'next-intl'
import { useMemo } from 'react'

import type {
  DealPendingCommitmentsTableViewModel,
  PendingCommitmentDisplayRow,
} from '../deal-pending-commitments-table-adapter'

type PendingCommitmentsSectionProps = {
  readonly pending: DealPendingCommitmentsTableViewModel
}

type PendingCommitmentsTranslation = ReturnType<typeof useTranslations>

export const PendingCommitmentsSection = ({ pending }: PendingCommitmentsSectionProps) => {
  const format = useFormatter()
  const pendingT = useTranslations('DealCommitments.pending')
  const labels = usePendingCommitmentsTableLabels(pendingT)
  const state = usePendingCommitmentsTableState({
    formatDate: (value) =>
      format.dateTime(new Date(value), {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Europe/Paris',
      }),
    pending,
    t: pendingT,
  })

  return <DealPendingCommitmentsTable className="mb-5 min-w-0" labels={labels} state={state} />
}

const usePendingCommitmentsTableLabels = (
  t: PendingCommitmentsTranslation,
): DealPendingCommitmentsTableLabels =>
  useMemo(
    () =>
      ({
        actions: {
          approveLabel: (row) => t('actions.approveLabel', { investorName: row.investorName }),
          approveText: t('actions.approveText'),
          rejectLabel: (row) => t('actions.rejectLabel', { investorName: row.investorName }),
          rejectText: t('actions.rejectText'),
        },
        columns: {
          actions: t('columns.actions'),
          commitment: t('columns.commitment'),
          entity: t('columns.entity'),
          investor: t('columns.investor'),
          status: t('columns.status'),
          submitted: t('columns.submitted'),
        },
        loadingLabel: t('loadingLabel'),
        subtitle: t('subtitle'),
        title: t('title'),
      }) satisfies DealPendingCommitmentsTableLabels,
    [t],
  )

type PendingCommitmentsTableStateOptions = {
  readonly formatDate: (value: string) => string
  readonly pending: DealPendingCommitmentsTableViewModel
  readonly t: PendingCommitmentsTranslation
}

const usePendingCommitmentsTableState = ({
  formatDate,
  pending,
  t,
}: PendingCommitmentsTableStateOptions): DealPendingCommitmentsTableLifecycleState =>
  useMemo(() => {
    if (pending.state.kind !== 'ready') {
      return getEmptyPendingCommitmentsTableState(t)
    }

    const rows = pending.state.rows.map<PendingCommitmentRow>((row) => ({
      action:
        row.action.kind === 'disabled'
          ? {
              kind: 'disabled',
              reason: getPendingActionDisabledReasonLabel(row.action.reason, t),
            }
          : row.action,
      commitmentLabel: row.commitmentLabel,
      commitmentSortValue: row.commitmentSortValue,
      entityName: row.entityName,
      id: row.id,
      investorInitials: row.investorInitials,
      investorMeta: row.investorEmail ?? t('row.noContact'),
      investorName: row.investorName,
      status: {
        label: getPendingStatusLabel(row.status.kind, t),
        sortValue: row.status.sortValue,
        tone: row.status.tone,
      },
      submittedLabel: t('row.submittedLabel', {
        submittedAt: formatDate(row.submittedAt),
      }),
    }))

    return rows.length === 0
      ? getEmptyPendingCommitmentsTableState(t)
      : {
          kind: 'ready',
          rows,
        }
  }, [formatDate, pending.state, t])

const getEmptyPendingCommitmentsTableState = (
  t: PendingCommitmentsTranslation,
): DealPendingCommitmentsTableLifecycleState => ({
  description: t('empty.description'),
  kind: 'empty',
  title: t('empty.title'),
})

const getPendingStatusLabel = (
  status: PendingCommitmentDisplayRow['status']['kind'],
  t: PendingCommitmentsTranslation,
): string => {
  switch (status) {
    case 'needs_information':
      return t('status.needsInformation')
    case 'submitted':
      return t('status.submitted')
    case 'under_review':
      return t('status.underReview')
  }
}

const getPendingActionDisabledReasonLabel = (
  reason: Extract<PendingCommitmentDisplayRow['action'], { readonly kind: 'disabled' }>['reason'],
  t: PendingCommitmentsTranslation,
): string => {
  switch (reason) {
    case 'fixture_demo_read_only':
      return t('disabledReasons.fixtureDemoReadOnly')
    case 'source_of_funds_upload':
      return t('disabledReasons.sourceOfFundsUpload')
  }
}
