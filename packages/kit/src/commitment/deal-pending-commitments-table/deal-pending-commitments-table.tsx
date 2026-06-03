'use client'

import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@repo/ui/components/tooltip'
import { cn } from '@repo/ui/lib/utils'
import { AlertCircle, Check, CircleMinus, Clock, X } from 'lucide-react'
import type { ReactNode } from 'react'

import { statusToneClasses } from '../../status/status-tone'
import { TruncatedText } from '../shared/truncated-text'
import type {
  DealPendingCommitmentsTableLabels,
  DealPendingCommitmentsTableProps,
  PendingCommitmentRow,
} from './deal-pending-commitments-table.types'

const pendingCommitmentsTableColumnCount = 6
const pendingCommitmentSkeletonCellKeys = [
  'investor',
  'entity',
  'commitment',
  'submitted',
  'status',
  'actions',
] as const

export const DealPendingCommitmentsTable = ({
  className,
  labels,
  onApprove,
  onReject,
  state,
  ...props
}: DealPendingCommitmentsTableProps) => (
  <TooltipProvider delayDuration={250}>
    <section
      aria-busy={state.kind === 'loading' ? true : undefined}
      className={cn(
        'min-w-0 overflow-hidden rounded-lg border border-border bg-card shadow-sm',
        className,
      )}
      data-slot="deal-pending-commitments-table"
      data-state={state.kind}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1 border-b border-border bg-muted/45 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <Clock aria-hidden="true" className="size-4 text-status-pending" />
          <h2 className="truncate font-semibold text-base text-foreground">{labels.title}</h2>
          {state.kind === 'ready' ? (
            <Badge
              className="border-status-pending-border bg-status-pending-muted text-status-pending"
              variant="outline"
            >
              {state.rows.length}
            </Badge>
          ) : null}
        </div>
        <p className="text-sm leading-6 text-muted-foreground">{labels.subtitle}</p>
      </div>

      <Table
        aria-label={labels.title}
        className="min-w-[780px] table-fixed"
        data-slot="pending-commitments-table-grid"
      >
        <caption className="sr-only">{labels.title}</caption>
        <colgroup>
          <col className="w-[24%]" />
          <col className="w-[20%]" />
          <col className="w-[14%]" />
          <col className="w-[16%]" />
          <col className="w-[14%]" />
          <col className="w-[12%]" />
        </colgroup>
        <TableHeader>
          <TableRow className="border-border/70 bg-muted/50 hover:bg-muted/50">
            <TableHead className="px-4 text-xs uppercase tracking-normal" scope="col">
              {labels.columns.investor}
            </TableHead>
            <TableHead className="px-3 text-xs uppercase tracking-normal" scope="col">
              {labels.columns.entity}
            </TableHead>
            <TableHead className="px-3 text-right text-xs uppercase tracking-normal" scope="col">
              {labels.columns.commitment}
            </TableHead>
            <TableHead className="px-3 text-xs uppercase tracking-normal" scope="col">
              {labels.columns.submitted}
            </TableHead>
            <TableHead className="px-3 text-xs uppercase tracking-normal" scope="col">
              {labels.columns.status}
            </TableHead>
            <TableHead className="px-4 text-left text-xs uppercase tracking-normal" scope="col">
              {labels.columns.actions}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {renderPendingCommitmentsTableBody({
            labels,
            onApprove,
            onReject,
            state,
          })}
        </TableBody>
      </Table>
    </section>
  </TooltipProvider>
)

const renderPendingCommitmentsTableBody = ({
  labels,
  onApprove,
  onReject,
  state,
}: Pick<DealPendingCommitmentsTableProps, 'labels' | 'onApprove' | 'onReject' | 'state'>) => {
  switch (state.kind) {
    case 'loading':
      return Array.from({ length: state.rowCount ?? 3 }, (_, index) => ({
        index,
        key: `pending-commitment-skeleton-${index + 1}`,
      })).map((row) => (
        <PendingCommitmentSkeletonRow index={row.index} key={row.key} labels={labels} />
      ))
    case 'error':
      return (
        <PendingCommitmentStateRow
          description={state.description}
          kind="error"
          retry={state.retry}
          title={state.title}
        />
      )
    case 'empty':
      return (
        <PendingCommitmentStateRow
          description={state.description}
          kind="empty"
          title={state.title}
        />
      )
    case 'ready':
      return state.rows.map((row, index) => (
        <PendingCommitmentTableRow
          index={index}
          key={row.id}
          labels={labels}
          onApprove={onApprove}
          onReject={onReject}
          row={row}
        />
      ))
  }
}

const PendingCommitmentTableRow = ({
  index,
  labels,
  onApprove,
  onReject,
  row,
}: {
  readonly index: number
  readonly labels: DealPendingCommitmentsTableLabels
  readonly row: PendingCommitmentRow
  readonly onApprove?: DealPendingCommitmentsTableProps['onApprove']
  readonly onReject?: DealPendingCommitmentsTableProps['onReject']
}) => {
  const actionsDisabled = row.action.kind === 'disabled'
  const actionDisabledReason = row.action.kind === 'disabled' ? row.action.reason : undefined
  const approveDisabled = actionsDisabled || onApprove === undefined
  const rejectDisabled = actionsDisabled || onReject === undefined
  const revealInvestorNameOnFocus = row.investorName.length >= 40
  const revealInvestorMetaOnFocus = row.investorMeta.length >= 64
  const revealEntityNameOnFocus = row.entityName.length >= 40
  const revealSubmittedOnFocus = row.submittedLabel.length >= 24

  return (
    <TableRow
      aria-disabled={actionsDisabled ? true : undefined}
      className={cn(
        'h-16 border-b border-border/50 bg-card transition-colors last:border-b-0 hover:bg-status-info-muted/15 motion-reduce:transition-none',
        index % 2 === 1 ? 'bg-muted/10' : null,
        actionsDisabled ? 'bg-card opacity-60 hover:bg-card' : null,
      )}
      data-disabled={actionsDisabled ? 'true' : 'false'}
      data-row-id={row.id}
      data-slot="pending-commitment-row"
    >
      <TableCell className="min-w-0 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-status-info-muted text-status-info text-xs font-semibold"
            data-slot="pending-commitment-investor-avatar"
          >
            {row.investorInitials}
          </span>
          <div className="grid min-w-0 gap-0.5">
            <TruncatedText
              className="text-sm font-semibold text-foreground"
              fullText={revealInvestorNameOnFocus ? row.investorName : undefined}
            >
              {row.investorName}
            </TruncatedText>
            <TruncatedText
              className="text-muted-foreground text-xs leading-5"
              fullText={revealInvestorMetaOnFocus ? row.investorMeta : undefined}
            >
              {row.investorMeta}
            </TruncatedText>
          </div>
        </div>
      </TableCell>
      <TableCell className="min-w-0 px-3 py-3">
        <TruncatedText
          className="text-sm text-foreground"
          fullText={revealEntityNameOnFocus ? row.entityName : undefined}
        >
          {row.entityName}
        </TruncatedText>
      </TableCell>
      <TableCell className="px-3 py-3 text-right font-mono text-sm font-semibold tabular-nums text-foreground">
        {row.commitmentLabel}
      </TableCell>
      <TableCell className="min-w-0 px-3 py-3">
        <TruncatedText
          className="text-muted-foreground text-xs leading-5"
          fullText={revealSubmittedOnFocus ? row.submittedLabel : undefined}
        >
          {row.submittedLabel}
        </TruncatedText>
      </TableCell>
      <TableCell className="min-w-0 px-3 py-3">
        <Badge
          className={cn(
            'h-6 max-w-full shrink justify-start overflow-hidden rounded-full px-2 text-xs font-semibold',
            statusToneClasses[row.status.tone],
          )}
          data-slot="pending-commitment-status-pill"
          variant="outline"
        >
          <TruncatedText
            className="min-w-0 max-w-full"
            fullText={row.status.label.length >= 32 ? row.status.label : undefined}
          >
            {row.status.label}
          </TruncatedText>
        </Badge>
      </TableCell>
      <TableCell className="px-4 py-3">
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <div className="flex w-full min-w-0 items-center justify-start gap-1">
            <PendingCommitmentActionButton
              label={labels.actions.approveLabel(row)}
              disabled={approveDisabled}
              onClick={() => onApprove?.(row.id, row)}
              title={labels.actions.approveText}
              tone="approve"
            >
              <Check aria-hidden="true" className="size-3.5" />
            </PendingCommitmentActionButton>
            <PendingCommitmentActionButton
              label={labels.actions.rejectLabel(row)}
              disabled={rejectDisabled}
              onClick={() => onReject?.(row.id, row)}
              title={labels.actions.rejectText}
              tone="reject"
            >
              <X aria-hidden="true" className="size-3.5" />
            </PendingCommitmentActionButton>
          </div>
          {actionDisabledReason ? (
            <TruncatedText
              className="text-muted-foreground text-xs leading-5"
              fullText={actionDisabledReason.length >= 32 ? actionDisabledReason : undefined}
            >
              {actionDisabledReason}
            </TruncatedText>
          ) : null}
        </div>
      </TableCell>
    </TableRow>
  )
}

const PendingCommitmentActionButton = ({
  children,
  disabled,
  label,
  onClick,
  title,
  tone,
}: {
  readonly children: ReactNode
  readonly disabled: boolean
  readonly label: string
  readonly onClick: () => void
  readonly title: string
  readonly tone: 'approve' | 'reject'
}) => {
  const actionButton = (
    <Button
      aria-label={label}
      className={cn(
        'size-8 rounded-lg',
        tone === 'approve'
          ? 'border-status-success-border text-status-success hover:bg-status-success-muted hover:text-status-success'
          : 'text-status-danger hover:bg-status-danger-muted hover:text-status-danger',
      )}
      disabled={disabled}
      onClick={onClick}
      size="icon"
      title={label}
      variant={tone === 'approve' ? 'outline' : 'ghost'}
    >
      {children}
    </Button>
  )

  return disabled ? (
    actionButton
  ) : (
    <Tooltip>
      <TooltipTrigger asChild>{actionButton}</TooltipTrigger>
      <TooltipContent>{title}</TooltipContent>
    </Tooltip>
  )
}

const PendingCommitmentStateRow = ({
  description,
  kind,
  retry,
  title,
}: {
  readonly description?: string | undefined
  readonly kind: 'empty' | 'error'
  readonly retry?: DealPendingCommitmentsTableLifecycleStateRetry | undefined
  readonly title: string
}) => {
  const StateIcon = kind === 'error' ? AlertCircle : CircleMinus

  return (
    <TableRow
      className="h-32 border-border/50 bg-card hover:bg-card"
      data-slot="pending-commitments-state-row"
      data-state={kind}
    >
      <TableCell className="px-6 py-9 text-center" colSpan={pendingCommitmentsTableColumnCount}>
        <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
          <StateIcon
            aria-hidden="true"
            className={cn(
              'size-5',
              kind === 'error' ? 'text-status-danger' : 'text-muted-foreground',
            )}
          />
          <p className="font-semibold text-foreground text-sm">{title}</p>
          {description ? (
            <p className="text-muted-foreground text-sm leading-6">{description}</p>
          ) : null}
          {kind === 'error' && retry ? (
            <Button className="mt-2" onClick={retry.onRetry} size="sm" variant="outline">
              {retry.label}
            </Button>
          ) : null}
        </div>
      </TableCell>
    </TableRow>
  )
}

type DealPendingCommitmentsTableLifecycleStateRetry = Extract<
  DealPendingCommitmentsTableProps['state'],
  { readonly kind: 'error' }
>['retry']

const PendingCommitmentSkeletonRow = ({
  index,
  labels,
}: {
  readonly index: number
  readonly labels: DealPendingCommitmentsTableLabels
}) => (
  <TableRow
    aria-label={`${labels.loadingLabel} ${index + 1}`}
    className="h-16 border-border/50 bg-card hover:bg-card"
    data-slot="pending-commitment-skeleton-row"
  >
    {pendingCommitmentSkeletonCellKeys.map((cellKey, cellIndex) => (
      <TableCell className="px-4 py-3" key={cellKey}>
        <div
          aria-hidden="true"
          className={cn(
            'h-3 rounded-full bg-muted',
            cellIndex === 0 ? 'w-36' : null,
            cellIndex === 1 ? 'w-32' : null,
            cellIndex === 2 ? 'ml-auto w-20' : null,
            cellIndex >= 3 ? 'w-24' : null,
          )}
        />
      </TableCell>
    ))}
  </TableRow>
)
