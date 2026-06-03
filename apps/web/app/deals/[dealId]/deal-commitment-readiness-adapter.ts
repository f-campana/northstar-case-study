import type {
  DealCommitmentInvestorSummary,
  DealCommitmentReadinessRecord,
} from '@repo/kit/deal-commitment-inspector'
import type {
  CommitmentInvestorRow,
  CommitmentReadinessRecord,
  CommitmentReadinessState,
} from '@repo/kit/deal-commitments-table'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'
import {
  isFinanceAcceptedInvestor,
  isMatchedPendingFinanceAcceptance,
} from './deal-operational-capital-helpers'
import { getDealOperationalCopy } from './deal-operational-copy'
import { formatMoney } from './deal-operational-formatting'

type InvestorOperationDTO = DealOperationalCenterDTO['investors'][number]
type ClosingBlockerDTO = DealOperationalCenterDTO['blockers'][number]
type IdentityStatus = InvestorOperationDTO['kycStatus']
type InvestorReadinessState = InvestorOperationDTO['readinessState']
type InvestorSummaryStatus = DealCommitmentInvestorSummary['status']
type InvestorTableStatus = CommitmentInvestorRow['status']
type SignatureStatus = InvestorOperationDTO['signatureStatus']
type WireStatus = InvestorOperationDTO['wireStatus']

type IdentityReadinessKind = 'danger' | 'review' | 'notStarted' | 'verified'

type CommitmentReadinessViewItem<Key extends keyof CommitmentReadinessRecord> =
  CommitmentReadinessState<Key> & {
    readonly metadata?: readonly string[] | undefined
  }

export type CommitmentReadinessViewRecord = {
  readonly kycKyb: CommitmentReadinessViewItem<'kycKyb'>
  readonly reconciliation: CommitmentReadinessViewItem<'reconciliation'>
  readonly signature: CommitmentReadinessViewItem<'signature'>
  readonly wire: CommitmentReadinessViewItem<'wire'>
}

type SignatureReadinessMetadata = {
  readonly value?: string
  readonly variant: CommitmentReadinessState<'signature'>['variant']
}

type WireReadinessMetadata = {
  readonly value?: string
  readonly variant: CommitmentReadinessState<'wire'>['variant']
}

type ReconciliationReadinessMetadata = {
  readonly value: 'Needs review' | 'Not started' | 'Pending' | 'Reconciling'
  readonly variant: CommitmentReadinessState<'reconciliation'>['variant']
}

export type CommitmentTableReadinessViewModel = {
  readonly attention: boolean
  readonly record: CommitmentReadinessViewRecord
  readonly status: InvestorTableStatus
}

export type CommitmentInspectorReadinessViewModel = {
  readonly nextAction?: string | undefined
  readonly record: DealCommitmentReadinessRecord
  readonly status: InvestorSummaryStatus
}

const identityReadinessKindByStatus: Record<IdentityStatus, IdentityReadinessKind> = {
  approved: 'verified',
  blocked: 'danger',
  expired: 'danger',
  in_progress: 'review',
  not_started: 'notStarted',
  pending_review: 'review',
  rejected: 'danger',
}

const signatureReadinessByStatus: Record<SignatureStatus, SignatureReadinessMetadata> = {
  completed: {
    value: 'Signed',
    variant: 'signed',
  },
  declined: {
    variant: 'pending',
  },
  expired: {
    variant: 'pending',
  },
  failed: {
    variant: 'pending',
  },
  not_sent: {
    value: 'Not sent',
    variant: 'unavailable',
  },
  part_signed: {
    variant: 'pending',
  },
  prepared: {
    variant: 'pending',
  },
  sent: {
    variant: 'pending',
  },
  viewed: {
    variant: 'pending',
  },
}

const wireReadinessByStatus: Record<WireStatus, WireReadinessMetadata> = {
  failed: {
    variant: 'syncFailed',
  },
  instructions_sent: {
    variant: 'pending',
  },
  matched: {
    variant: 'received',
  },
  not_requested: {
    value: 'Not received',
    variant: 'notReceived',
  },
  partially_matched: {
    variant: 'pending',
  },
  pending: {
    variant: 'pending',
  },
  received: {
    variant: 'pending',
  },
  reconciled: {
    variant: 'received',
  },
  returned: {
    value: 'Returned',
    variant: 'syncFailed',
  },
  under_review: {
    variant: 'pending',
  },
  unmatched: {
    variant: 'syncFailed',
  },
}

const reconciliationReadinessByWireStatus: Record<WireStatus, ReconciliationReadinessMetadata> = {
  failed: {
    value: 'Needs review',
    variant: 'needsReview',
  },
  instructions_sent: {
    value: 'Pending',
    variant: 'pending',
  },
  matched: {
    value: 'Not started',
    variant: 'notStarted',
  },
  not_requested: {
    value: 'Not started',
    variant: 'notStarted',
  },
  partially_matched: {
    value: 'Reconciling',
    variant: 'reconciling',
  },
  pending: {
    value: 'Pending',
    variant: 'pending',
  },
  received: {
    value: 'Reconciling',
    variant: 'reconciling',
  },
  reconciled: {
    value: 'Not started',
    variant: 'notStarted',
  },
  returned: {
    value: 'Needs review',
    variant: 'needsReview',
  },
  under_review: {
    value: 'Reconciling',
    variant: 'reconciling',
  },
  unmatched: {
    value: 'Needs review',
    variant: 'needsReview',
  },
}

const tableStatusMetadataByReadinessState = {
  attention: {
    sortValue: 1,
    tone: 'inProgress',
  },
  blocked: {
    sortValue: 0,
    tone: 'attention',
  },
  not_started: {
    sortValue: 2,
    tone: 'pending',
  },
  ready: {
    sortValue: 3,
    tone: 'complete',
  },
} as const satisfies Record<InvestorReadinessState, Omit<InvestorTableStatus, 'label'>>

const inspectorStatusToneByReadinessState = {
  attention: 'attention',
  blocked: 'attention',
  not_started: 'pending',
  ready: 'success',
} as const satisfies Record<InvestorReadinessState, InvestorSummaryStatus['tone']>

export const mapCommitmentReadinessRecord = (
  investor: InvestorOperationDTO,
  locale: AppLocale = defaultLocale,
): CommitmentReadinessViewRecord => ({
  kycKyb: mapKycKybReadiness(investor, locale),
  reconciliation: mapReconciliationReadiness(investor, locale),
  signature: mapSignatureReadiness(investor, locale),
  wire: mapWireReadiness(investor, locale),
})

export const mapCommitmentTableReadinessViewModel = (
  investor: InvestorOperationDTO,
  locale: AppLocale = defaultLocale,
): CommitmentTableReadinessViewModel => ({
  attention: investor.readinessState === 'attention' || investor.readinessState === 'blocked',
  record: mapCommitmentReadinessRecord(investor, locale),
  status: {
    label: getDealOperationalCopy(locale).readiness.operationalLabels[investor.readinessState],
    ...tableStatusMetadataByReadinessState[investor.readinessState],
  },
})

export const mapCommitmentInspectorReadinessViewModel = (
  investor: InvestorOperationDTO,
  blockers: readonly ClosingBlockerDTO[],
  locale: AppLocale = defaultLocale,
): CommitmentInspectorReadinessViewModel => {
  const record = mapCommitmentReadinessRecord(investor, locale)

  return {
    nextAction: getInspectorNextAction(blockers, record, locale),
    record,
    status: mapInspectorStatus(investor, blockers, locale),
  }
}

const mapKycKybReadiness = (
  investor: InvestorOperationDTO,
  locale: AppLocale,
): CommitmentReadinessViewItem<'kycKyb'> => {
  const copy = getDealOperationalCopy(locale).commitments
  const statuses = [
    { label: 'KYC', status: investor.kycStatus, statusLabel: investor.kycStatusLabel },
    ...(investor.entity.kind === 'legal_entity' &&
    investor.entity.legalEntity.kyb.kind === 'available'
      ? [
          {
            label: 'KYB',
            status: investor.entity.legalEntity.kyb.status,
            statusLabel: investor.entity.legalEntity.kyb.statusLabel,
          },
        ]
      : []),
  ] as const
  const detail = statuses.map(({ label, statusLabel }) => `${label}: ${statusLabel}`).join(' | ')
  const metadata = statuses.map(({ label, statusLabel }) => `${label} ${statusLabel}`)

  if (
    investor.entity.kind === 'legal_entity' &&
    investor.entity.legalEntity.kyb.kind === 'missing'
  ) {
    return {
      detail: `${detail} | KYB: ${investor.entity.legalEntity.kyb.statusLabel}`,
      key: 'kycKyb',
      label: copy.columns.kycKyb,
      metadata: [...metadata, `KYB ${investor.entity.legalEntity.kyb.statusLabel}`],
      value: copy.readinessValues.kybMissing,
      variant: 'unavailable',
    }
  }

  const blockingStatus = statuses.find(({ status }) => isIdentityDangerStatus(status))
  const pendingStatus = statuses.find(({ status }) => isIdentityReviewStatus(status))
  const notStartedStatus = statuses.find(({ status }) => isIdentityNotStartedStatus(status))

  if (blockingStatus) {
    return {
      detail,
      key: 'kycKyb',
      label: copy.columns.kycKyb,
      metadata,
      value: blockingStatus.statusLabel,
      variant: 'expired',
    }
  }

  if (pendingStatus) {
    return {
      detail,
      key: 'kycKyb',
      label: copy.columns.kycKyb,
      metadata,
      value: pendingStatus.statusLabel,
      variant: 'inReview',
    }
  }

  if (notStartedStatus) {
    return {
      detail,
      key: 'kycKyb',
      label: copy.columns.kycKyb,
      metadata,
      value: copy.readinessValues.notStarted,
      variant: 'unavailable',
    }
  }

  return {
    detail,
    key: 'kycKyb',
    label: copy.columns.kycKyb,
    metadata,
    value: copy.readinessValues.verified,
    variant: 'verified',
  }
}

const mapSignatureReadiness = (
  investor: InvestorOperationDTO,
  locale: AppLocale,
): CommitmentReadinessViewItem<'signature'> => {
  const copy = getDealOperationalCopy(locale)
  const readiness = signatureReadinessByStatus[investor.signatureStatus]
  const value =
    investor.signatureStatus === 'completed'
      ? copy.capital.signed
      : readiness.value
        ? investor.signatureStatusLabel
        : investor.signatureStatusLabel

  return {
    detail: `${copy.commitments.columns.signature}: ${investor.signatureStatusLabel}`,
    key: 'signature',
    label: copy.commitments.columns.signature,
    metadata: [investor.signatureStatusLabel],
    value,
    variant: readiness.variant,
  }
}

const mapWireReadiness = (
  investor: InvestorOperationDTO,
  locale: AppLocale,
): CommitmentReadinessViewItem<'wire'> => {
  const copy = getDealOperationalCopy(locale)
  const readiness = wireReadinessByStatus[investor.wireStatus]
  const value =
    investor.wireStatus === 'not_requested'
      ? copy.commitments.readinessValues.notReceived
      : readiness.value
        ? investor.wireStatusLabel
        : investor.wireStatusLabel

  return {
    detail: `${copy.commitments.columns.wire}: ${investor.wireStatusLabel}`,
    key: 'wire',
    label: copy.commitments.columns.wire,
    metadata: [
      `${copy.commitments.readinessValues.expected} ${formatMoney(investor.commitmentAmount, locale)}`,
    ],
    value,
    variant: readiness.variant,
  }
}

const mapReconciliationReadiness = (
  investor: InvestorOperationDTO,
  locale: AppLocale,
): CommitmentReadinessViewItem<'reconciliation'> => {
  const copy = getDealOperationalCopy(locale).commitments
  const detail = `${copy.readinessValues.commitment}: ${investor.commitmentStatusLabel} | ${copy.columns.wire}: ${investor.wireStatusLabel}`

  if (isFinanceAcceptedInvestor(investor)) {
    return {
      detail,
      key: 'reconciliation',
      label: copy.columns.reconciliation,
      value: copy.readinessValues.financeAccepted,
      variant: 'reconciled',
    }
  }

  if (isMatchedPendingFinanceAcceptance(investor)) {
    return {
      detail,
      key: 'reconciliation',
      label: copy.columns.reconciliation,
      value: copy.readinessValues.matchedFinancePending,
      variant: 'reconciling',
    }
  }

  const readiness = reconciliationReadinessByWireStatus[investor.wireStatus]
  const valueByReadinessValue = {
    'Needs review': copy.readinessValues.needsReview,
    'Not started': copy.readinessValues.notStarted,
    Pending: copy.readinessValues.pending,
    Reconciling: copy.readinessValues.reconciling,
  } as const satisfies Record<ReconciliationReadinessMetadata['value'], string>

  return {
    detail,
    key: 'reconciliation',
    label: copy.columns.reconciliation,
    value: valueByReadinessValue[readiness.value],
    variant: readiness.variant,
  }
}

const mapInspectorStatus = (
  investor: InvestorOperationDTO,
  blockers: readonly ClosingBlockerDTO[],
  locale: AppLocale,
): InvestorSummaryStatus => {
  const unresolvedBlockers = blockers.filter((blocker) => !blocker.resolved)
  const copy = getDealOperationalCopy(locale)

  if (unresolvedBlockers.some((blocker) => blocker.severity === 'critical')) {
    return {
      label: copy.readiness.labels.attention,
      tone: 'danger',
    }
  }

  return {
    label:
      investor.readinessState === 'ready'
        ? copy.readiness.operationalLabels.ready
        : investor.readinessState === 'not_started'
          ? copy.commitments.readinessValues.pending
          : copy.readiness.labels.attention,
    tone: inspectorStatusToneByReadinessState[investor.readinessState],
  }
}

const getInspectorNextAction = (
  blockers: readonly ClosingBlockerDTO[],
  readiness: DealCommitmentReadinessRecord,
  locale: AppLocale,
): string | undefined => {
  const copy = getDealOperationalCopy(locale).commitments.nextAction
  const unresolvedBlocker = blockers.find((blocker) => !blocker.resolved)

  if (unresolvedBlocker) {
    return copy.blocker(unresolvedBlocker.title)
  }

  if (readiness.kycKyb.variant !== 'verified') {
    return copy.identity
  }

  if (readiness.signature.variant !== 'signed') {
    return copy.signature
  }

  if (readiness.wire.variant !== 'received') {
    return copy.wire
  }

  if (readiness.reconciliation.variant !== 'reconciled') {
    return copy.finance
  }

  return undefined
}

export const getIdentityReadinessKind = (status: IdentityStatus): IdentityReadinessKind =>
  identityReadinessKindByStatus[status]

export const isIdentityDangerStatus = (status: IdentityStatus): boolean =>
  getIdentityReadinessKind(status) === 'danger'

export const isIdentityReviewStatus = (status: IdentityStatus): boolean =>
  getIdentityReadinessKind(status) === 'review'

export const isIdentityNotStartedStatus = (status: IdentityStatus): boolean =>
  getIdentityReadinessKind(status) === 'notStarted'
