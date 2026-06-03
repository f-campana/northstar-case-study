import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'

import {
  getBlockedInvestorCount,
  getRequiredDocumentIssueCount,
  getUnresolvedBlockerCounts,
} from './deal-operational-blocker-helpers'
import { getDealOperationalCopy } from './deal-operational-copy'
import { formatDateTimeLabel, formatMoney } from './deal-operational-formatting'
import { getReadinessLabel } from './deal-operational-labels'

export const getDealOperationalRailViewModel = (
  data: DealOperationalCenterDTO,
  locale: AppLocale = defaultLocale,
) => {
  const blockerCounts = getUnresolvedBlockerCounts(data)
  const copy = getDealOperationalCopy(locale)

  return {
    blockedInvestorCountLabel: String(getBlockedInvestorCount(data)),
    capitalCalloutLabel: copy.capital.netInvestableAfterFees,
    capitalCalloutValueLabel: formatMoney(data.capital.economics.netInvestableAmount, locale),
    criticalBlockerCountLabel: String(blockerCounts.critical),
    documentIssueCountLabel: String(getRequiredDocumentIssueCount(data)),
    readinessLabel: getReadinessLabel(data.readiness.state, locale),
    targetCloseDateLabel: formatDateTimeLabel(data.deal.targetCloseDate, locale),
    warningBlockerCountLabel: String(blockerCounts.warning),
  }
}
