import type { DealCommitmentInspectorTone } from '@repo/kit/deal-commitment-inspector'
import type { DealOperationalActivityTone } from '@repo/kit/deal-operational-overview'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'
import { getDealOperationalCopy } from './deal-operational-copy'

type ActivityEventType = DealOperationalCenterDTO['activity'][number]['eventType']
type BaseActivityTone = Extract<DealOperationalActivityTone, DealCommitmentInspectorTone>

const activityMetadata = {
  blocker_created: { label: 'Blockers', tone: 'attention' },
  blocker_resolved: { label: 'Blockers', tone: 'success' },
  commitment_updated: { label: 'Commitments', tone: 'neutral' },
  document_rejected: { label: 'Documents', tone: 'attention' },
  document_uploaded: { label: 'Documents', tone: 'info' },
  signature_completed: { label: 'Signatures', tone: 'success' },
  signature_sent: { label: 'Signatures', tone: 'info' },
  wire_flagged: { label: 'Wires', tone: 'attention' },
  wire_matched: { label: 'Wires', tone: 'success' },
} as const satisfies Record<
  ActivityEventType,
  {
    readonly label: string
    readonly tone: BaseActivityTone
  }
>

const commitmentInspectorToneOverrides: Partial<
  Record<ActivityEventType, DealCommitmentInspectorTone>
> = {
  commitment_updated: 'info',
}

export const getActivityTypeLabel = (
  eventType: ActivityEventType,
  locale: AppLocale = defaultLocale,
): string => {
  const copy = getDealOperationalCopy(locale)

  switch (eventType) {
    case 'blocker_created':
    case 'blocker_resolved':
      return locale === 'fr-FR' ? 'Blocages' : activityMetadata[eventType].label
    case 'commitment_updated':
      return copy.routes.commitments
    case 'document_rejected':
    case 'document_uploaded':
      return copy.routes.documents
    case 'signature_completed':
    case 'signature_sent':
      return copy.surfaces.signature
    case 'wire_flagged':
    case 'wire_matched':
      return locale === 'fr-FR' ? 'Virements' : activityMetadata[eventType].label
    default:
      return assertNever(eventType)
  }
}

export const getOperationalActivityTone = (
  eventType: ActivityEventType,
): DealOperationalActivityTone => activityMetadata[eventType].tone

export const getCommitmentInspectorActivityTone = (
  eventType: ActivityEventType,
): DealCommitmentInspectorTone =>
  commitmentInspectorToneOverrides[eventType] ?? activityMetadata[eventType].tone

const assertNever = (value: never): never => {
  throw new Error(`Unhandled activity event type: ${String(value)}`)
}
