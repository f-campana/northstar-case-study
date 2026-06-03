import type { ComponentPropsWithoutRef } from 'react'

import type { StatusTone } from '../../status/status-tone'

export type PendingCommitmentRowAction =
  | {
      readonly kind: 'available'
    }
  | {
      readonly kind: 'disabled'
      readonly reason: string
    }

export type PendingCommitmentRow = {
  readonly id: string
  readonly investorName: string
  readonly investorInitials: string
  readonly investorMeta: string
  readonly entityName: string
  readonly commitmentLabel: string
  readonly commitmentSortValue: number
  readonly submittedLabel: string
  readonly status: {
    readonly label: string
    readonly tone: StatusTone
    readonly sortValue?: number | string | undefined
  }
  readonly action: PendingCommitmentRowAction
}

export type PendingCommitmentActionHandler = (rowId: string, row: PendingCommitmentRow) => void

export type DealPendingCommitmentsTableRetryAction = {
  readonly label: string
  readonly onRetry: () => void
}

export type DealPendingCommitmentsTableLifecycleState =
  | {
      readonly kind: 'loading'
      readonly rowCount?: number | undefined
    }
  | {
      readonly kind: 'error'
      readonly title: string
      readonly description?: string | undefined
      readonly retry?: DealPendingCommitmentsTableRetryAction | undefined
    }
  | {
      readonly kind: 'empty'
      readonly title: string
      readonly description?: string | undefined
    }
  | {
      readonly kind: 'ready'
      readonly rows: readonly PendingCommitmentRow[]
    }

export type DealPendingCommitmentsTableLabels = {
  readonly title: string
  readonly subtitle: string
  readonly loadingLabel: string
  readonly columns: {
    readonly investor: string
    readonly entity: string
    readonly commitment: string
    readonly submitted: string
    readonly status: string
    readonly actions: string
  }
  readonly actions: {
    readonly approveText: string
    readonly rejectText: string
    readonly approveLabel: (row: PendingCommitmentRow) => string
    readonly rejectLabel: (row: PendingCommitmentRow) => string
  }
}

export type DealPendingCommitmentsTableProps = ComponentPropsWithoutRef<'section'> & {
  readonly labels: DealPendingCommitmentsTableLabels
  readonly state: DealPendingCommitmentsTableLifecycleState
  readonly onApprove?: PendingCommitmentActionHandler | undefined
  readonly onReject?: PendingCommitmentActionHandler | undefined
}
