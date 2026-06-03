import type { ComponentProps } from 'react'

import { StorySection, StoryStack } from '../../stories/story-layout'
import { DealPendingCommitmentsTable } from './deal-pending-commitments-table'
import {
  dealPendingCommitmentsTableLabels,
  longPendingCommitmentRows,
  pendingCommitmentRows,
} from './deal-pending-commitments-table-fixtures'

const meta = {
  component: DealPendingCommitmentsTable,
  title: 'Kit/Commitment/DealPendingCommitmentsTable',
}

export default meta

const noopAction = () => undefined

const renderTable = (
  props: Partial<ComponentProps<typeof DealPendingCommitmentsTable>> = {},
  className = 'w-[min(96vw,1180px)]',
) => (
  <StorySection
    className={className}
    description="Approval queue for submitted commitments before operational readiness tracking."
    title="Pending commitments"
  >
    <DealPendingCommitmentsTable
      labels={dealPendingCommitmentsTableLabels}
      onApprove={noopAction}
      onReject={noopAction}
      state={{
        kind: 'ready',
        rows: pendingCommitmentRows,
      }}
      {...props}
    />
  </StorySection>
)

const renderDarkTable = (
  props: Partial<ComponentProps<typeof DealPendingCommitmentsTable>> = {},
  className = 'w-full max-w-[1180px]',
) => (
  <div className="dark bg-background p-6" data-theme="dark">
    {renderTable(props, className)}
  </div>
)

export const Default = {
  render: () => renderTable(),
}

export const Empty = {
  render: () =>
    renderTable({
      state: {
        description: 'New investor submissions will appear here after access review.',
        kind: 'empty',
        title: 'No pending commitments',
      },
    }),
}

export const Loading = {
  render: () =>
    renderTable({
      state: {
        kind: 'loading',
        rowCount: 3,
      },
    }),
}

export const TableError = {
  render: () =>
    renderTable({
      state: {
        description: 'Refresh the workspace or try again.',
        kind: 'error',
        retry: {
          label: 'Retry',
          onRetry: noopAction,
        },
        title: 'Pending commitments could not be loaded',
      },
    }),
}

export const DisabledAction = {
  render: () =>
    renderTable({
      state: {
        kind: 'ready',
        rows: pendingCommitmentRows.slice(2),
      },
    }),
}

export const LongText = {
  render: () =>
    renderTable({
      state: {
        kind: 'ready',
        rows: longPendingCommitmentRows,
      },
    }),
}

export const ConstrainedWidth = {
  render: () => renderTable({}, 'w-[520px] max-w-full'),
}

export const Dark = {
  render: () => renderDarkTable(),
}

export const StateStack = {
  render: () => (
    <StoryStack>
      {renderTable()}
      {renderTable({
        state: {
          description: 'New investor submissions will appear here after access review.',
          kind: 'empty',
          title: 'No pending commitments',
        },
      })}
      {renderDarkTable()}
    </StoryStack>
  ),
}
