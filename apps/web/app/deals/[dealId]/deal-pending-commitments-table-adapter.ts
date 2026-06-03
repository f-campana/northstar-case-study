import type { PendingCommitmentRow } from '@repo/kit/deal-pending-commitments-table'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'
import { formatMoney } from './deal-operational-formatting'

type PendingCommitmentDTO = DealOperationalCenterDTO['pendingCommitments'][number]
type PendingCommitmentStatus = PendingCommitmentDTO['status']
type PendingCommitmentDisabledReason =
  | Extract<PendingCommitmentDTO['action'], { readonly kind: 'disabled' }>['reasonCode']
  | 'fixture_demo_read_only'

const whitespacePattern = /\s+/

const pendingStatusToneByStatus = {
  needs_information: 'attention',
  submitted: 'pending',
  under_review: 'info',
} as const satisfies Record<PendingCommitmentStatus, PendingCommitmentRow['status']['tone']>

const pendingStatusSortValueByStatus = {
  needs_information: 0,
  submitted: 1,
  under_review: 2,
} as const satisfies Record<PendingCommitmentStatus, number>

export type PendingCommitmentDisplayRow = {
  readonly id: string
  readonly investorName: string
  readonly investorInitials: string
  readonly investorEmail?: string | undefined
  readonly entityName: string
  readonly commitmentLabel: string
  readonly commitmentSortValue: number
  readonly submittedAt: string
  readonly status: {
    readonly kind: PendingCommitmentStatus
    readonly tone: PendingCommitmentRow['status']['tone']
    readonly sortValue: number
  }
  readonly action:
    | {
        readonly kind: 'available'
      }
    | {
        readonly kind: 'disabled'
        readonly reason: PendingCommitmentDisabledReason
      }
}

export type DealPendingCommitmentsTableViewModel = {
  readonly state:
    | {
        readonly kind: 'empty'
      }
    | {
        readonly kind: 'ready'
        readonly rows: readonly PendingCommitmentDisplayRow[]
      }
}

export const mapDealPendingCommitmentsTableViewModel = (
  data: DealOperationalCenterDTO,
  locale: AppLocale = defaultLocale,
): DealPendingCommitmentsTableViewModel => {
  const rows = data.pendingCommitments.map((pendingCommitment) =>
    mapPendingCommitmentRow(pendingCommitment, locale),
  )

  return {
    state:
      rows.length === 0
        ? {
            kind: 'empty',
          }
        : {
            kind: 'ready',
            rows,
          },
  }
}

const mapPendingCommitmentRow = (
  pendingCommitment: PendingCommitmentDTO,
  locale: AppLocale,
): PendingCommitmentDisplayRow => ({
  action:
    pendingCommitment.action.kind === 'disabled'
      ? {
          kind: 'disabled',
          reason: pendingCommitment.action.reasonCode,
        }
      : {
          kind: 'disabled',
          reason: 'fixture_demo_read_only',
        },
  commitmentLabel: formatMoney(pendingCommitment.commitmentAmount, locale),
  commitmentSortValue: pendingCommitment.commitmentAmount.amountMinor,
  entityName: pendingCommitment.entityName,
  id: pendingCommitment.id,
  investorInitials: getInitials(pendingCommitment.investorName),
  ...(pendingCommitment.investorEmail === undefined
    ? {}
    : { investorEmail: pendingCommitment.investorEmail }),
  investorName: pendingCommitment.investorName,
  status: {
    kind: pendingCommitment.status,
    sortValue: pendingStatusSortValueByStatus[pendingCommitment.status],
    tone: pendingStatusToneByStatus[pendingCommitment.status],
  },
  submittedAt: pendingCommitment.submittedAt,
})

const getInitials = (name: string): string => {
  const initials = name
    .trim()
    .split(whitespacePattern)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase()

  return initials || 'PC'
}
