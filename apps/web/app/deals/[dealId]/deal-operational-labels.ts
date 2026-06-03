import type { DealOperationalReadinessState } from '@repo/kit/deal-operational-overview'
import type { DealProgressStatus } from '@repo/kit/deal-progress-panel'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { ClosingReadinessDTO, DealOperationalCenterDTO } from '@/server/deals'
import { getDealOperationalCopy } from './deal-operational-copy'

type DealProgressStatusTone = DealProgressStatus['tone']

export const getReadinessLabel = (
  state: ClosingReadinessDTO['state'],
  locale: AppLocale = defaultLocale,
): string => getDealOperationalCopy(locale).readiness.labels[state]

export const getOperationalReadinessLabel = (
  state: DealOperationalReadinessState,
  locale: AppLocale = defaultLocale,
): string => getDealOperationalCopy(locale).readiness.operationalLabels[state]

export const getReadinessNextActionLabel = (
  state: ClosingReadinessDTO['state'],
  locale: AppLocale = defaultLocale,
): string => getDealOperationalCopy(locale).readiness.nextAction[state]

export const readinessTone = (state: ClosingReadinessDTO['state']): DealProgressStatusTone =>
  (
    ({
      attention: 'attention',
      blocked: 'danger',
      not_started: 'neutral',
      ready: 'success',
    }) as const satisfies Record<ClosingReadinessDTO['state'], DealProgressStatusTone>
  )[state]

export const severityLabel = (
  severity: DealOperationalCenterDTO['blockers'][number]['severity'],
  locale: AppLocale = defaultLocale,
): string => getDealOperationalCopy(locale).severity[severity]

export const ownerLabel = (owner: string, _locale: AppLocale = defaultLocale): string =>
  owner.split('_').map(capitalize).join(' ')

export const blockerSurfaceLabel = (
  type: DealOperationalCenterDTO['blockers'][number]['type'],
  locale: AppLocale = defaultLocale,
): string => getDealOperationalCopy(locale).surfaces[type]

const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1)
