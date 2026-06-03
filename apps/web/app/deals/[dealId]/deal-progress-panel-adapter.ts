import type {
  DealProgressActions,
  DealProgressPanelProps,
  DealProgressPanelState,
  DealProgressStatus,
} from '@repo/kit/deal-progress-panel'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO, DealSummaryDTO } from '@/server/deals'

import { basisPoints, compositionBasisPoints } from './deal-operational-capital-helpers'
import { getDealOperationalCopy } from './deal-operational-copy'
import { formatDateTimeLabel, formatMoney } from './deal-operational-formatting'
import { readinessTone } from './deal-operational-labels'

type ReadyProgressPanelState = Extract<DealProgressPanelState, { readonly kind: 'ready' }>
type ActiveReadyProgressPanelState = Exclude<ReadyProgressPanelState, { readonly mode: 'closed' }>
type ClosedReadyProgressPanelState = Extract<ReadyProgressPanelState, { readonly mode: 'closed' }>
type DealProgressVisibility = NonNullable<ReadyProgressPanelState['visibility']>
type DealProgressActionableVisibility = Exclude<
  DealProgressVisibility,
  { readonly kind: 'readonly' }
>
type DealProgressAvailableActions = Extract<DealProgressActions, { readonly kind: 'available' }>
type DealProgressActionHandler = NonNullable<DealProgressPanelProps['onAction']>

export type DealProgressPanelViewModel = {
  readonly labels: DealProgressPanelProps['labels']
  readonly locale?: DealProgressPanelProps['locale']
  readonly state: DealProgressPanelProps['state']
}

type DealProgressClock = Date | string

type ActiveDealProgressWorkflow =
  | {
      readonly stage: 'draft'
      readonly mode: 'openForInterests'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'draft' }>
    }
  | {
      readonly stage: 'moderation'
      readonly mode: 'openForInterests'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'moderation' }>
    }
  | {
      readonly stage: 'open'
      readonly mode: 'openForInterests'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'openForInterests' }>
    }
  | {
      readonly stage: 'open'
      readonly mode: 'collectingCommitments'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'collectingCommitments' }>
    }
  | {
      readonly stage: 'open' | 'closing'
      readonly mode: 'ongoingClosing'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'ongoingClosing' }>
    }
  | {
      readonly stage: 'open' | 'closing'
      readonly mode: 'standardClosing'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'standardClosing' }>
    }
  | {
      readonly stage: 'preClosing' | 'closing'
      readonly mode: 'contracting'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'contracting' }>
    }
  | {
      readonly stage: 'preClosing' | 'closing'
      readonly mode: 'readyToClose'
      readonly status: Extract<DealProgressStatus, { readonly kind: 'readyToClose' }>
    }

type ClosedDealProgressWorkflow = {
  readonly stage: 'invested' | 'completed' | 'exited' | 'canceled'
  readonly mode: 'closed'
  readonly status: Extract<
    DealProgressStatus,
    { readonly kind: 'invested' | 'completed' | 'exited' | 'canceled' }
  >
}

type DealProgressWorkflow = ActiveDealProgressWorkflow | ClosedDealProgressWorkflow

export const mapDealProgressPanelViewModel = (
  data: DealOperationalCenterDTO,
  locale: AppLocale = defaultLocale,
  now: DealProgressClock = new Date(),
): DealProgressPanelViewModel => ({
  labels: getDealProgressPanelLabels(locale),
  locale,
  state: mapDealProgressPanelState(data, locale, now),
})

export const mapDealProgressPanelProps = (
  data: DealOperationalCenterDTO,
  onAction: DealProgressActionHandler,
  locale: AppLocale = defaultLocale,
  now: DealProgressClock = new Date(),
): DealProgressPanelProps => ({
  ...mapDealProgressPanelViewModel(data, locale, now),
  onAction,
})

const getDealProgressPanelLabels = (locale: AppLocale): DealProgressPanelProps['labels'] => {
  const copy = getDealOperationalCopy(locale).progress

  return {
    capitalBreakdownLabel: copy.capitalBreakdownLabel,
    capitalCompositionLabel: copy.capitalCompositionLabel,
    progressAriaLabel: copy.progressAriaLabel,
    progressCappedLabel: copy.progressCappedLabel,
    title: copy.title,
  }
}

const mapDealProgressPanelState = (
  data: DealOperationalCenterDTO,
  locale: AppLocale,
  now: DealProgressClock,
): ReadyProgressPanelState => {
  const workflow = mapDealProgressWorkflow(data)
  const readyBase = {
    capital: mapDealProgressCapital(data, locale),
    dataQuality: mapDealProgressDataQuality(data, locale, now),
    kind: 'ready',
  } as const

  if (workflow.mode === 'closed') {
    return {
      ...readyBase,
      ...workflow,
      actions: { kind: 'none' },
      visibility: mapDealVisibility(data.deal.access, locale),
    } satisfies ClosedReadyProgressPanelState
  }

  return {
    ...readyBase,
    ...workflow,
    actions: mapDealProgressActions(data, locale),
    visibility: mapDealVisibility(data.deal.access, locale),
  } satisfies ActiveReadyProgressPanelState
}

const staleProgressDataThresholdMs = 24 * 60 * 60 * 1000

const mapDealProgressDataQuality = (
  data: DealOperationalCenterDTO,
  locale: AppLocale,
  now: DealProgressClock,
): ReadyProgressPanelState['dataQuality'] => {
  const copy = getDealOperationalCopy(locale).progress
  const nowTime = new Date(now).getTime()
  const generatedAtTime = new Date(data.generatedAt).getTime()
  const targetCloseTime = new Date(data.deal.targetCloseDate).getTime()

  if (targetCloseTime < nowTime) {
    return {
      description: copy.targetCloseOverdueDescription(
        formatDateTimeLabel(data.deal.targetCloseDate, locale),
        formatDateTimeLabel(data.generatedAt, locale),
      ),
      kind: 'issue',
      label: copy.targetCloseOverdueLabel,
    }
  }

  if (nowTime - generatedAtTime > staleProgressDataThresholdMs) {
    return {
      description: copy.progressDataStaleDescription(formatDateTimeLabel(data.generatedAt, locale)),
      kind: 'stale',
      label: copy.progressDataStaleLabel,
    }
  }

  return { kind: 'fresh' }
}

const mapDealProgressCapital = (
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): ReadyProgressPanelState['capital'] => ({
  breakdown: [
    {
      amountLabel: formatMoney(data.capital.economics.netInvestableAmount, locale),
      basisPoints: compositionBasisPoints(data.capital.economics.netInvestableAmount, data.capital),
      kind: 'investable',
      label: getDealOperationalCopy(locale).capital.netInvestableAfterFees,
      tone: 'success',
    },
    {
      amountLabel: formatMoney(data.capital.economics.entryFees, locale),
      basisPoints: compositionBasisPoints(data.capital.economics.entryFees, data.capital),
      kind: 'entryFees',
      label: getDealOperationalCopy(locale).progress.entryFees,
      tone: 'info',
    },
    {
      amountLabel: formatMoney(data.capital.economics.spvFee, locale),
      basisPoints: compositionBasisPoints(data.capital.economics.spvFee, data.capital),
      kind: 'spvFees',
      label: getDealOperationalCopy(locale).progress.spvFees,
      tone: 'attention',
    },
  ],
  details: [
    {
      label: getDealOperationalCopy(locale).capital.signed,
      value: formatMoney(data.capital.signedAmount, locale),
    },
    {
      label: getDealOperationalCopy(locale).capital.received,
      value: formatMoney(data.capital.receivedAmount, locale),
      tone: data.capital.unreceivedSigned.amountMinor > 0 ? 'attention' : 'default',
    },
    {
      description:
        data.capital.matching.kind === 'unmatched'
          ? getDealOperationalCopy(locale).capital.financeStillNeedsMatch
          : getDealOperationalCopy(locale).capital.financeAcceptanceNotModeled,
      label: getDealOperationalCopy(locale).capital.matchedFunds,
      value: formatMoney(data.capital.matchedAmount, locale),
      tone: data.capital.matching.kind === 'unmatched' ? 'danger' : 'default',
    },
  ],
  headlineLabel: `${formatMoney(data.capital.committedAmount, locale)} / ${formatMoney(
    data.capital.targetAmount,
    locale,
  )}`,
  progress: {
    basisPoints: basisPoints(data.capital.committedAmount, data.capital.targetAmount),
    capped: data.capital.targetPosition.kind === 'over_target',
    kind: 'knownTarget',
    label: getDealOperationalCopy(locale).capital.grossCommittedTarget,
  },
})

const mapDealProgressActions = (
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): DealProgressAvailableActions => ({
  kind: 'available',
  primary: {
    audience: 'admin',
    availability: 'enabled',
    kind: 'invite',
    label:
      data.deal.access.pendingAccessRequestCount > 0
        ? getDealOperationalCopy(locale).progress.reviewAccessRequests(
            data.deal.access.pendingAccessRequestCount,
          )
        : getDealOperationalCopy(locale).progress.inviteInvestors,
  },
})

type DealProgressWorkflowMapper = (data: DealOperationalCenterDTO) => DealProgressWorkflow

const DEAL_PROGRESS_WORKFLOW_BY_LIFECYCLE = {
  awaiting_wires: (data) => ({
    mode: 'contracting',
    stage: 'preClosing',
    status: { kind: 'contracting', ...progressStatusBase(data) },
  }),
  cancelled: (data) => ({
    mode: 'closed',
    stage: 'canceled',
    status: { kind: 'canceled', ...progressStatusBase(data) },
  }),
  closed: (data) => ({
    mode: 'closed',
    stage: 'invested',
    status: { kind: 'invested', ...progressStatusBase(data) },
  }),
  collecting_commitments: (data) => ({
    mode: 'collectingCommitments',
    stage: 'open',
    status: { kind: 'collectingCommitments', ...progressStatusBase(data) },
  }),
  closing_review: (data) =>
    data.deal.closingMode === 'ongoing'
      ? {
          mode: 'ongoingClosing',
          stage: 'closing',
          status: { kind: 'ongoingClosing', ...progressStatusBase(data) },
        }
      : {
          mode: 'standardClosing',
          stage: 'closing',
          status: { kind: 'standardClosing', ...progressStatusBase(data) },
        },
  contracting: (data) => ({
    mode: 'contracting',
    stage: 'preClosing',
    status: { kind: 'contracting', ...progressStatusBase(data) },
  }),
  draft: (data) => ({
    mode: 'openForInterests',
    stage: 'draft',
    status: { kind: 'draft', ...progressStatusBase(data) },
  }),
  exited: (data) => ({
    mode: 'closed',
    stage: 'exited',
    status: { kind: 'exited', ...progressStatusBase(data) },
  }),
  internal_review: (data) => ({
    mode: 'openForInterests',
    stage: 'moderation',
    status: { kind: 'moderation', ...progressStatusBase(data) },
  }),
  open_for_interests: (data) => ({
    mode: 'openForInterests',
    stage: 'open',
    status: { kind: 'openForInterests', ...progressStatusBase(data) },
  }),
  open_for_preview: (data) => ({
    mode: 'openForInterests',
    stage: 'moderation',
    status: { kind: 'moderation', ...progressStatusBase(data) },
  }),
  partially_exited: (data) => ({
    mode: 'closed',
    stage: 'exited',
    status: { kind: 'exited', ...progressStatusBase(data) },
  }),
  portfolio_active: (data) => ({
    mode: 'closed',
    stage: 'invested',
    status: { kind: 'invested', ...progressStatusBase(data) },
  }),
  reviewing_commitments: (data) => ({
    mode: 'collectingCommitments',
    stage: 'open',
    status: { kind: 'collectingCommitments', ...progressStatusBase(data) },
  }),
} as const satisfies Record<DealSummaryDTO['stage'], DealProgressWorkflowMapper>

const mapDealProgressWorkflow = (data: DealOperationalCenterDTO): DealProgressWorkflow =>
  DEAL_PROGRESS_WORKFLOW_BY_LIFECYCLE[data.deal.stage](data)

const progressStatusBase = (data: DealOperationalCenterDTO) => ({
  label: data.deal.stageLabel,
  tone: readinessTone(data.readiness.state),
})

const mapDealVisibility = (
  access: DealSummaryDTO['access'],
  locale: AppLocale,
): DealProgressActionableVisibility =>
  (
    ({
      anyone_with_link: {
        kind: 'public',
        label: getDealOperationalCopy(locale).progress.publicWorkspace,
      },
      disabled: {
        kind: 'adminOnly',
        label: getDealOperationalCopy(locale).progress.adminOnly,
      },
      request_access: {
        kind: 'restricted',
        label: getDealOperationalCopy(locale).progress.restricted(access.pendingAccessRequestCount),
      },
    }) as const satisfies Record<
      DealSummaryDTO['access']['sharingMode'],
      DealProgressActionableVisibility
    >
  )[access.sharingMode]
