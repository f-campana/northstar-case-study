import type {
  DealOperationalOverviewProps,
  DealOperationalOverviewState,
} from '@repo/kit/deal-operational-overview'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'
import { mapOperationalActivity } from './deal-operational-activity-helpers'
import {
  getUnresolvedBlockerCounts,
  mapOperationalBlocker,
  selectPriorityBlockers,
} from './deal-operational-blocker-helpers'
import {
  amountDescription,
  amountTone,
  getUnmatchedReceivedAmount,
  progressPercent,
} from './deal-operational-capital-helpers'
import { getDealOperationalCopy } from './deal-operational-copy'
import { formatMoney } from './deal-operational-formatting'
import {
  getOperationalReadinessLabel,
  getReadinessNextActionLabel,
} from './deal-operational-labels'

type ReadyOperationalOverviewState = Extract<
  DealOperationalOverviewState,
  { readonly kind: 'ready' }
>

export const mapDealOperationalOverviewProps = (
  data: DealOperationalCenterDTO,
  locale: AppLocale = defaultLocale,
): DealOperationalOverviewProps => ({
  labels: getDealOperationalCopy(locale).overview.labels,
  state: mapDealOperationalOverviewState(data, locale),
})

const mapDealOperationalOverviewState = (
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): ReadyOperationalOverviewState => {
  const blockerCounts = getUnresolvedBlockerCounts(data)
  const copy = getDealOperationalCopy(locale)
  const matching = data.capital.matching
  const unmatchedReceived = getUnmatchedReceivedAmount(
    matching,
    data.capital.receivedAmount.currency,
  )
  const reconciliationProgress = progressPercent(
    data.capital.matchedAmount.amountMinor,
    data.capital.receivedAmount.amountMinor,
  )

  return {
    activity: [...data.activity]
      .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt))
      .slice(0, 4)
      .map((activity) => mapOperationalActivity(activity, locale)),
    blockers: selectPriorityBlockers(data).map((blocker) =>
      mapOperationalBlocker(blocker, data, locale),
    ),
    capital: {
      economics: [],
      headlineLabel:
        unmatchedReceived.amountMinor > 0
          ? `${formatMoney(unmatchedReceived, locale)} ${copy.capital.unmatchedReceived}`
          : copy.capital.matchedFundsFinancePending,
      matchedLabel: `${formatMoney(data.capital.matchedAmount, locale)} ${copy.capital.matchedFunds}`,
      metrics: [
        {
          label: copy.capital.signed,
          value: formatMoney(data.capital.signedAmount, locale),
          ...amountDescription(data.capital.unsignedCommitted, copy.capital.committedNotSigned),
          tone: amountTone(data.capital.unsignedCommitted, 'attention', 'success'),
        },
        {
          label: copy.capital.received,
          value: formatMoney(data.capital.receivedAmount, locale),
          ...amountDescription(data.capital.unreceivedSigned, copy.capital.signedNotReceived),
          tone: amountTone(data.capital.unreceivedSigned, 'attention', 'success'),
        },
        {
          label: copy.capital.matchedFunds,
          value: formatMoney(data.capital.matchedAmount, locale),
          ...(matching.kind === 'unmatched'
            ? { description: copy.capital.financeStillNeedsMatch }
            : { description: copy.capital.financeAcceptanceNotModeled }),
          tone: matching.kind === 'unmatched' ? 'danger' : 'default',
        },
        {
          label: copy.capital.unmatchedReceived,
          value: formatMoney(unmatchedReceived, locale),
          tone: amountTone(unmatchedReceived, 'danger', 'neutral'),
        },
        {
          label: copy.capital.unreceivedSigned,
          value: formatMoney(data.capital.unreceivedSigned, locale),
          tone: amountTone(data.capital.unreceivedSigned, 'attention', 'success'),
        },
      ],
      progress: {
        label: copy.capital.matchedProgress(reconciliationProgress),
        value: reconciliationProgress,
      },
      supportingLabel:
        data.capital.unreceivedSigned.amountMinor > 0
          ? `${formatMoney(data.capital.unreceivedSigned, locale)} ${copy.capital.signedNotReceivedShort}`
          : undefined,
      targetLabel: `${formatMoney(data.capital.receivedAmount, locale)} ${copy.capital.received.toLowerCase()}`,
    },
    kind: 'ready',
    readiness: {
      blockerCounts: [
        { count: blockerCounts.critical, label: copy.severity.critical, severity: 'critical' },
        { count: blockerCounts.warning, label: copy.severity.warning, severity: 'warning' },
        { count: blockerCounts.info, label: copy.severity.info, severity: 'info' },
      ],
      dimensions: data.readiness.dimensions.map((dimension) => ({
        blockerCount: dimension.blockerCount,
        description: getDimensionDescription(dimension, locale),
        id: dimension.id,
        label: dimension.label,
        state: dimension.state,
      })),
      label: getOperationalReadinessLabel(data.readiness.state, locale),
      nextAction: getReadinessNextActionLabel(data.readiness.state, locale),
      state: data.readiness.state,
    },
  }
}

const getDimensionDescription = (
  dimension: DealOperationalCenterDTO['readiness']['dimensions'][number],
  locale: AppLocale,
): string => {
  const copy = getDealOperationalCopy(locale).readiness

  if (dimension.blockerCount === 0) {
    return dimension.state === 'ready'
      ? copy.dimensionNoBlockersReady
      : copy.dimensionNeedsSourceReview
  }

  if (dimension.state === 'blocked') {
    return copy.dimensionBlocked(dimension.blockerCount)
  }

  return copy.dimensionAttention(dimension.blockerCount)
}
