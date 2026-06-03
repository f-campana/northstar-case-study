import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { axe } from '../../test/axe'
import { DealPendingCommitmentsTable } from './deal-pending-commitments-table'
import type { DealPendingCommitmentsTableLifecycleState } from './deal-pending-commitments-table.types'
import {
  dealPendingCommitmentsTableLabels,
  longPendingCommitmentRows,
  pendingCommitmentRows,
} from './deal-pending-commitments-table-fixtures'

const longInvestorNamePattern = /Very Long Institutional Investor Name/u
const longInvestorEntityPattern = /Very Long Institutional Investor Entity/u

type ReadyPendingCommitmentsState = Extract<
  DealPendingCommitmentsTableLifecycleState,
  { readonly kind: 'ready' }
>

const readyState = (
  state: Partial<Omit<ReadyPendingCommitmentsState, 'kind'>> = {},
): ReadyPendingCommitmentsState => ({
  kind: 'ready',
  rows: pendingCommitmentRows,
  ...state,
})

const getPendingTableProps = (
  props: Partial<ComponentProps<typeof DealPendingCommitmentsTable>> = {},
): ComponentProps<typeof DealPendingCommitmentsTable> => ({
  labels: dealPendingCommitmentsTableLabels,
  onApprove: () => undefined,
  onReject: () => undefined,
  state: readyState(),
  ...props,
})

const renderPendingTable = (
  props: Partial<ComponentProps<typeof DealPendingCommitmentsTable>> = {},
) => render(<DealPendingCommitmentsTable {...getPendingTableProps(props)} />)

describe('DealPendingCommitmentsTable', () => {
  it('renders ready rows with workflow columns and actions', () => {
    renderPendingTable()

    const table = screen.getByRole('table', { name: 'Pending commitments' })

    expect(screen.getByRole('heading', { name: 'Pending commitments' })).toBeVisible()
    expect(table).toBeVisible()
    expect(table).toHaveClass('min-w-[780px]')
    expect(table.closest('[data-slot="deal-pending-commitments-table"]')).toHaveClass(
      'overflow-hidden',
    )
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toHaveClass('text-left')
    expect(
      screen.getByText('Review submitted commitments before they enter operational readiness.'),
    ).toBeVisible()
    expect(screen.getByText('Demo Submission Alpha')).toBeVisible()
    expect(screen.getByText('Demo Submission Alpha SLP')).toBeVisible()
    const solarisRow = pendingRow('pending-solaris-growth')
    const submittedPill = within(solarisRow)
      .getByText('Submitted')
      .closest('[data-slot="pending-commitment-status-pill"]')

    expect(within(solarisRow).getByText('SG')).toHaveClass('size-10')
    expect(within(solarisRow).getByText('Demo Submission Alpha')).toHaveClass('font-semibold')
    expect(within(solarisRow).getByText('750 000,00 EUR')).toHaveClass('font-mono', 'tabular-nums')
    expect(submittedPill).toHaveAttribute('data-slot', 'pending-commitment-status-pill')
    expect(submittedPill).toHaveClass('h-6', 'rounded-full', 'font-semibold')
    const approveButton = within(pendingRow('pending-solaris-growth')).getByRole('button', {
      name: 'Approve Demo Submission Alpha commitment',
    })
    const rejectButton = within(pendingRow('pending-solaris-growth')).getByRole('button', {
      name: 'Reject Demo Submission Alpha commitment',
    })

    expect(approveButton).toBeEnabled()
    expect(approveButton).toHaveClass('size-8')
    expect(rejectButton).toBeEnabled()
    expect(rejectButton).toHaveClass('size-8')
    expect(approveButton.closest('[data-slot="table-cell"]')?.firstElementChild).toHaveClass(
      'items-start',
    )
  })

  it('renders loading, empty, and error lifecycle states', () => {
    const retry = vi.fn()
    const { rerender } = renderPendingTable({
      state: {
        kind: 'loading',
        rowCount: 2,
      },
    })

    expect(screen.getByLabelText('Loading pending commitment 1')).toBeVisible()
    expect(screen.getByLabelText('Loading pending commitment 2')).toBeVisible()

    rerender(
      <DealPendingCommitmentsTable
        {...getPendingTableProps({
          state: {
            description: 'New submissions will appear here.',
            kind: 'empty',
            title: 'No pending commitments',
          },
        })}
      />,
    )

    expect(screen.getByText('No pending commitments')).toBeVisible()
    expect(screen.getByText('New submissions will appear here.')).toBeVisible()

    rerender(
      <DealPendingCommitmentsTable
        {...getPendingTableProps({
          state: {
            description: 'Refresh the workspace or try again.',
            kind: 'error',
            retry: {
              label: 'Retry',
              onRetry: retry,
            },
            title: 'Pending commitments could not be loaded',
          },
        })}
      />,
    )

    expect(screen.getByText('Pending commitments could not be loaded')).toBeVisible()
    screen.getByRole('button', { name: 'Retry' }).click()
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('fires approve and reject callbacks with row context', async () => {
    const user = userEvent.setup()
    const approve = vi.fn()
    const reject = vi.fn()

    renderPendingTable({ onApprove: approve, onReject: reject })

    await user.click(
      within(pendingRow('pending-solaris-growth')).getByRole('button', {
        name: 'Approve Demo Submission Alpha commitment',
      }),
    )
    await user.click(
      within(pendingRow('pending-cedar-ridge')).getByRole('button', {
        name: 'Reject Demo Submission Beta commitment',
      }),
    )

    expect(approve).toHaveBeenCalledWith(
      'pending-solaris-growth',
      expect.objectContaining({ investorName: 'Demo Submission Alpha' }),
    )
    expect(reject).toHaveBeenCalledWith(
      'pending-cedar-ridge',
      expect.objectContaining({ investorName: 'Demo Submission Beta' }),
    )
  })

  it('disables actions when a row is not actionable', async () => {
    const user = userEvent.setup()
    const approve = vi.fn()
    const reject = vi.fn()

    renderPendingTable({ onApprove: approve, onReject: reject })

    const valmontRow = pendingRow('pending-valmont-trust')

    expect(valmontRow).toHaveAttribute('data-disabled', 'true')
    expect(within(valmontRow).getByText('Awaiting source-of-funds upload')).toBeVisible()
    expect(
      within(valmontRow).getByRole('button', {
        name: 'Approve Demo Submission Gamma commitment',
      }),
    ).toBeDisabled()

    await user.click(
      within(valmontRow).getByRole('button', {
        name: 'Reject Demo Submission Gamma commitment',
      }),
    )

    expect(approve).not.toHaveBeenCalled()
    expect(reject).not.toHaveBeenCalled()
  })

  it('keeps long text constrained inside the table surface', () => {
    const { container } = renderPendingTable({
      className: 'w-[420px]',
      state: readyState({ rows: longPendingCommitmentRows }),
    })

    expect(container.querySelector('[data-slot="deal-pending-commitments-table"]')).toHaveClass(
      'w-[420px]',
    )
    expect(screen.getByText(longInvestorNamePattern)).toBeVisible()
    expect(screen.getByText(longInvestorEntityPattern)).toBeVisible()
  })

  it('passes axe in light and dark containers', async () => {
    const { container: lightContainer } = renderPendingTable()

    expect((await axe(lightContainer)).violations).toHaveLength(0)

    const { container: darkContainer } = render(
      <div className="dark bg-background p-6" data-theme="dark">
        <DealPendingCommitmentsTable {...getPendingTableProps()} />
      </div>,
    )

    expect((await axe(darkContainer)).violations).toHaveLength(0)
  })
})

const pendingRow = (rowId: string) =>
  document.querySelector(
    `[data-slot="pending-commitment-row"][data-row-id="${rowId}"]`,
  ) as HTMLElement
