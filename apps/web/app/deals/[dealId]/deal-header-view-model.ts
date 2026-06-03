import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealSummaryDTO } from '@/server/deals'
import { getDealOperationalCopy } from './deal-operational-copy'

import { formatDateTimeLabel } from './deal-operational-formatting'

const dealBrandMarkWordPattern = /\s+/

export const getDealHeaderViewModel = (deal: DealSummaryDTO, locale: AppLocale = defaultLocale) => {
  const copy = getDealOperationalCopy(locale)

  return {
    brandMark: getDealBrandMark(deal.companyName),
    currencyLabel: deal.currency,
    description: copy.header.description(
      deal.companyName,
      deal.vehicle.name,
      deal.vehicle.jurisdiction,
    ),
    lastUpdatedLabel: formatDateTimeLabel(deal.lastUpdatedAt, locale),
    statusLabel: deal.stageLabel,
    targetCloseDateLabel: formatDateTimeLabel(deal.targetCloseDate, locale),
    title: deal.name,
    vehicleLabel: copy.header.vehicleValue(deal.vehicle.name, deal.vehicle.jurisdiction),
  }
}

const getDealBrandMark = (name: string): string => {
  const initials = name
    .split(dealBrandMarkWordPattern)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.at(0)?.toUpperCase() ?? '')
    .join('')

  return initials || 'DE'
}
