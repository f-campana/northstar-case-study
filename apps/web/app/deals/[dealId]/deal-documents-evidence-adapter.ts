import type {
  DealDocumentsEvidenceGroup,
  DealDocumentsEvidenceItem,
  DealDocumentsEvidenceProps,
  DealDocumentsEvidenceReadyState,
  DealDocumentsEvidenceSummary,
} from '@repo/kit/deal-documents-evidence'
import { getDocumentsEvidenceSummaryCounts } from '@repo/kit/deal-documents-evidence/model'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'

import { getDealOperationalCopy } from './deal-operational-copy'
import { formatDateTimeLabel, pluralize } from './deal-operational-formatting'

type DocumentCenterDTO = DealOperationalCenterDTO['documents']
type DocumentRequirementDTO = DocumentCenterDTO['requirements'][number]
type DocumentGroupDTO = DocumentCenterDTO['groups'][number]

export const mapDealDocumentsEvidenceProps = (
  data: DealOperationalCenterDTO,
  locale: AppLocale = defaultLocale,
): DealDocumentsEvidenceProps => ({
  className: 'min-w-0',
  labels: getDealOperationalCopy(locale).documents.labels,
  state: mapDocumentsEvidenceReadyState(data, locale),
})

export const getDealDocumentsEvidenceSummary = (
  groups: readonly DealDocumentsEvidenceGroup[],
  locale: AppLocale = defaultLocale,
): DealDocumentsEvidenceSummary => {
  const totals = getDocumentsEvidenceSummaryCounts(groups)
  const summaryCopy = getDealOperationalCopy(locale).documents.summary

  return {
    headlineLabel: summaryCopy.headlineLabel(totals.total, totals.blocking, totals.issues),
    metrics: [
      { id: 'total', label: summaryCopy.totalLabel, value: String(totals.total) },
      {
        id: 'blocking',
        label: summaryCopy.blockingCloseLabel,
        tone: 'danger',
        value: String(totals.blocking),
      },
      {
        id: 'missing',
        label: summaryCopy.missingLabel,
        tone: 'danger',
        value: String(totals.missing),
      },
      {
        id: 'under-review',
        label: summaryCopy.underReviewLabel,
        tone: 'pending',
        value: String(totals.underReview),
      },
      {
        id: 'approved',
        label: summaryCopy.approvedLabel,
        tone: 'success',
        value: String(totals.approved),
      },
      {
        id: 'rejected-expired',
        label: summaryCopy.rejectedExpiredLabel,
        tone: 'attention',
        value: String(totals.rejectedExpired),
      },
    ],
  }
}

const mapDocumentsEvidenceReadyState = (
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): DealDocumentsEvidenceReadyState => ({
  groups: data.documents.groups
    .map((group) => mapDocumentGroup(group, data, locale))
    .filter((group) => group.documents.length > 0),
  kind: 'ready',
})

const mapDocumentGroup = (
  group: DocumentGroupDTO,
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): DealDocumentsEvidenceGroup => {
  const copy = getDealOperationalCopy(locale).documents
  const groupDocumentOrder = new Map(
    group.documentIds.map((documentId, index) => [documentId, index]),
  )
  const documents = [...data.documents.requirements]
    .filter((document) => document.groupId === group.id)
    .sort((left, right) => compareByGroupOrder(left, right, groupDocumentOrder))

  return {
    countLabel: `${documents.length} ${pluralize(documents.length, 'document')}`,
    description: getGroupDescription(group.id, copy),
    documents: documents.map((document) => mapDocumentItem(document, data, group, locale)),
    id: group.id,
    label: group.label,
    visibilityLabel: copy.visibility[group.visibility],
  }
}

const mapDocumentItem = (
  document: DocumentRequirementDTO,
  data: DealOperationalCenterDTO,
  group: DocumentGroupDTO,
  locale: AppLocale,
): DealDocumentsEvidenceItem => ({
  blockingLabel: getBlockingLabel(document, locale),
  blocksClosing: isDocumentBlocking(document),
  description: getDealOperationalCopy(locale).documents.categories[document.category],
  id: document.id,
  label: document.label,
  ownerLabel: getDealOperationalCopy(locale).documents.owners[document.owner],
  requirement: {
    kind: document.requirement.kind,
    label: getRequirementLabel(document, locale),
  },
  status: {
    kind: document.status,
    label: getDealOperationalCopy(locale).documents.status[document.status],
  },
  visibilityLabel: getDealOperationalCopy(locale).documents.visibility[group.visibility],
  ...(document.relatedInvestorId
    ? { relatedInvestorLabel: getRelatedInvestorLabel(document.relatedInvestorId, data) }
    : {}),
  ...(document.dueDate
    ? {
        dueDateTime: document.dueDate,
        dueLabel: `${getDealOperationalCopy(locale).documents.duePrefix} ${formatDateTimeLabel(
          document.dueDate,
          locale,
        )}`,
      }
    : {}),
  ...(document.lastActivityAt
    ? {
        lastActivityDateTime: document.lastActivityAt,
        lastActivityLabel: `${getDealOperationalCopy(locale).documents.updatedPrefix} ${formatDateTimeLabel(
          document.lastActivityAt,
          locale,
        )}`,
      }
    : {}),
})

const getBlockingLabel = (document: DocumentRequirementDTO, locale: AppLocale): string => {
  const labels = getDealOperationalCopy(locale).documents.blocking

  switch (document.closingImpact.kind) {
    case 'blocks_closing':
      return labels.blocks_closing
    case 'cleared_for_closing':
      return labels.cleared_for_closing
    case 'does_not_block_closing':
      return labels.does_not_block_closing
    default:
      return assertNever(document.closingImpact)
  }
}

const getRequirementLabel = (document: DocumentRequirementDTO, locale: AppLocale): string => {
  const labels = getDealOperationalCopy(locale).documents.requirement

  switch (document.requirement.kind) {
    case 'required':
      return labels.required
    case 'optional':
      return labels.optional
    default:
      return assertNever(document.requirement)
  }
}

const getGroupDescription = (
  groupId: string,
  copy: ReturnType<typeof getDealOperationalCopy>['documents'],
): string | undefined =>
  Object.hasOwn(copy.groupDescriptions, groupId)
    ? copy.groupDescriptions[groupId as keyof typeof copy.groupDescriptions]
    : undefined

const isDocumentBlocking = (document: DocumentRequirementDTO): boolean => {
  switch (document.closingImpact.kind) {
    case 'blocks_closing':
      return true
    case 'cleared_for_closing':
    case 'does_not_block_closing':
      return false
    default:
      return assertNever(document.closingImpact)
  }
}

const getRelatedInvestorLabel = (
  investorId: string,
  data: DealOperationalCenterDTO,
): string | undefined => data.investors.find((investor) => investor.id === investorId)?.investorName

const compareByGroupOrder = (
  left: DocumentRequirementDTO,
  right: DocumentRequirementDTO,
  groupDocumentOrder: ReadonlyMap<string, number>,
): number =>
  (groupDocumentOrder.get(left.id) ?? Number.MAX_SAFE_INTEGER) -
    (groupDocumentOrder.get(right.id) ?? Number.MAX_SAFE_INTEGER) ||
  left.label.localeCompare(right.label)

const assertNever = (value: never): never => {
  throw new Error(`Unhandled variant: ${String(value)}`)
}
