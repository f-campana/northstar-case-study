import type {
  DealCommitmentActivityItem,
  DealCommitmentBlocker,
  DealCommitmentEvidenceItem,
  DealCommitmentInspectorLabels,
  DealCommitmentInspectorProps,
  DealCommitmentInspectorState,
  DealCommitmentInvestorSummary,
} from '@repo/kit/deal-commitment-inspector'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'
import { mapCommitmentInspectorReadinessViewModel } from './deal-commitment-readiness-adapter'
import {
  getActivityTypeLabel,
  getCommitmentInspectorActivityTone,
} from './deal-operational-activity-metadata'
import { getDealOperationalCopy } from './deal-operational-copy'
import { formatDateTimeLabel, formatMoney, pluralize } from './deal-operational-formatting'
import { blockerSurfaceLabel, ownerLabel, severityLabel } from './deal-operational-labels'

type InvestorOperationDTO = DealOperationalCenterDTO['investors'][number]
type ClosingBlockerDTO = DealOperationalCenterDTO['blockers'][number]
type DocumentRequirementDTO = DealOperationalCenterDTO['documents']['requirements'][number]
type DocumentGroupDTO = DealOperationalCenterDTO['documents']['groups'][number]
type ActivityEventDTO = DealOperationalCenterDTO['activity'][number]
type DealCommitmentInspectorReadyState = Extract<
  DealCommitmentInspectorState,
  { readonly kind: 'ready' }
>

export type DealCommitmentInspectorViewModel = {
  readonly emptyProps: DealCommitmentInspectorProps
  readonly selectedInvestorId?: string | undefined
  readonly selectedProps?: DealCommitmentInspectorProps | undefined
}

const blockerSeverityRank = {
  critical: 0,
  warning: 1,
  info: 2,
} as const satisfies Record<ClosingBlockerDTO['severity'], number>

const documentStatusRank = {
  rejected: 0,
  expired: 1,
  missing: 2,
  under_review: 3,
  uploaded: 4,
  approved: 5,
} as const satisfies Record<DocumentRequirementDTO['status'], number>

const getCommitmentInspectorLabels = (locale: AppLocale): DealCommitmentInspectorLabels => {
  const copy = getDealOperationalCopy(locale)

  return {
    activityTitle: copy.commitments.labels.activityTitle,
    blockerDocumentsLabel: copy.overview.labels.blockerDocumentsLabel,
    blockerDueLabel: copy.overview.labels.blockerDueLabel,
    blockerInvestorsLabel: copy.overview.labels.blockerInvestorsLabel,
    blockerOwnerLabel: copy.overview.labels.blockerOwnerLabel,
    blockerSurfaceLabel: copy.overview.labels.blockerSurfaceLabel,
    blockersTitle: copy.commitments.labels.blockersTitle,
    documentBlockingLabel: copy.documents.labels.documentBlockingLabel,
    documentDueLabel: copy.documents.labels.documentDueLabel,
    documentLastActivityLabel: copy.documents.labels.documentLastActivityLabel,
    documentOwnerLabel: copy.documents.labels.documentOwnerLabel,
    documentRequirementLabel: copy.documents.labels.documentRequirementLabel,
    documentVisibilityLabel: copy.documents.labels.documentVisibilityLabel,
    documentsTitle: copy.commitments.labels.documentsTitle,
    loadingLabel: copy.commitments.labels.loadingInspector,
    nextActionLabel: copy.overview.labels.nextActionLabel,
    noActivityLabel: copy.commitments.labels.noActivity,
    noBlockersLabel: copy.commitments.labels.noBlockers,
    noDocumentsLabel: copy.commitments.labels.noDocuments,
    noNextActionLabel: copy.commitments.labels.noNextAction,
    readinessTitle: copy.commitments.labels.readinessTitle,
    title: copy.commitments.labels.title,
  }
}

const getEmptyCommitmentInspectorProps = (locale: AppLocale): DealCommitmentInspectorProps => ({
  labels: getCommitmentInspectorLabels(locale),
  state: {
    description: getDealOperationalCopy(locale).commitments.inspectorDescription,
    kind: 'empty',
    title: getDealOperationalCopy(locale).commitments.inspectorTitle,
  } satisfies DealCommitmentInspectorState,
})

export const mapDealCommitmentInspectorViewModel = (
  data: DealOperationalCenterDTO,
  selectedInvestorId?: string,
  locale: AppLocale = defaultLocale,
): DealCommitmentInspectorViewModel => {
  if (!selectedInvestorId) {
    return {
      emptyProps: getEmptyCommitmentInspectorProps(locale),
    }
  }

  const selectedProps = mapDealCommitmentInspectorProps(data, selectedInvestorId, locale)

  if (selectedProps.state.kind === 'empty') {
    return {
      emptyProps: getEmptyCommitmentInspectorProps(locale),
    }
  }

  return {
    emptyProps: getEmptyCommitmentInspectorProps(locale),
    selectedInvestorId,
    selectedProps,
  }
}

export const mapDealCommitmentInspectorProps = (
  data: DealOperationalCenterDTO,
  investorId: string,
  locale: AppLocale = defaultLocale,
): DealCommitmentInspectorProps => {
  const investor = data.investors.find((candidate) => candidate.id === investorId)

  if (!investor) {
    return getEmptyCommitmentInspectorProps(locale)
  }

  return {
    labels: getCommitmentInspectorLabels(locale),
    state: mapCommitmentInspectorReadyState(data, investor, locale),
  }
}

const mapCommitmentInspectorReadyState = (
  data: DealOperationalCenterDTO,
  investor: InvestorOperationDTO,
  locale: AppLocale,
): DealCommitmentInspectorReadyState => {
  const blockers = selectRelatedBlockers(data, investor)
  const documents = selectRelatedDocuments(data, investor, blockers)
  const readiness = mapCommitmentInspectorReadinessViewModel(investor, blockers, locale)

  return {
    activity: selectRelatedActivity(data, investor, blockers, documents).map((activity) =>
      mapActivity(activity, locale),
    ),
    blockers: blockers.map((blocker) => mapBlocker(blocker, data, locale)),
    documents: documents.map((document) => mapDocument(document, data.documents.groups, locale)),
    investor: mapInvestorSummary(investor, readiness.status, locale),
    kind: 'ready',
    nextAction: readiness.nextAction,
    readiness: readiness.record,
  }
}

const mapInvestorSummary = (
  investor: InvestorOperationDTO,
  status: DealCommitmentInvestorSummary['status'],
  locale: AppLocale,
): DealCommitmentInvestorSummary => ({
  commitmentLabel: `${formatMoney(investor.commitmentAmount, locale)} ${
    getDealOperationalCopy(locale).commitments.columns.commitment
  }`,
  contactLabel: investor.investorEmail ?? getDealOperationalCopy(locale).commitments.labels.noEmail,
  entityName: getEntityName(investor, locale),
  id: investor.id,
  name: investor.investorName,
  status,
  ...(investor.lastActivityAt
    ? {
        lastActivityDateTime: investor.lastActivityAt,
        lastActivityLabel: `${getDealOperationalCopy(locale).documents.updatedPrefix} ${formatDateTimeLabel(
          investor.lastActivityAt,
          locale,
        )}`,
      }
    : {}),
})

const selectRelatedBlockers = (
  data: DealOperationalCenterDTO,
  investor: InvestorOperationDTO,
): readonly ClosingBlockerDTO[] =>
  data.blockers
    .filter(
      (blocker) =>
        investor.blockerIds.includes(blocker.id) ||
        blocker.relatedInvestorIds.includes(investor.id),
    )
    .sort(compareBlockers)

const compareBlockers = (left: ClosingBlockerDTO, right: ClosingBlockerDTO): number =>
  Number(left.resolved) - Number(right.resolved) ||
  blockerSeverityRank[left.severity] - blockerSeverityRank[right.severity] ||
  left.title.localeCompare(right.title)

const selectRelatedDocuments = (
  data: DealOperationalCenterDTO,
  investor: InvestorOperationDTO,
  blockers: readonly ClosingBlockerDTO[],
): readonly DocumentRequirementDTO[] => {
  const relatedDocumentIds = new Set([
    ...investor.documentIds,
    ...blockers.flatMap((blocker) => blocker.relatedDocumentIds),
  ])

  return data.documents.requirements
    .filter(
      (document) =>
        relatedDocumentIds.has(document.id) || document.relatedInvestorId === investor.id,
    )
    .sort(compareDocuments)
}

const compareDocuments = (left: DocumentRequirementDTO, right: DocumentRequirementDTO): number =>
  Number(isDocumentBlocking(right)) - Number(isDocumentBlocking(left)) ||
  documentStatusRank[left.status] - documentStatusRank[right.status] ||
  compareOptionalDate(left.dueDate, right.dueDate) ||
  left.label.localeCompare(right.label)

const selectRelatedActivity = (
  data: DealOperationalCenterDTO,
  investor: InvestorOperationDTO,
  blockers: readonly ClosingBlockerDTO[],
  documents: readonly DocumentRequirementDTO[],
): readonly ActivityEventDTO[] => {
  const blockerIds = new Set(blockers.map((blocker) => blocker.id))
  const documentIds = new Set(documents.map((document) => document.id))

  return data.activity
    .filter(
      (activity) =>
        ('relatedInvestorId' in activity && activity.relatedInvestorId === investor.id) ||
        ('relatedBlockerId' in activity && blockerIds.has(activity.relatedBlockerId)) ||
        ('relatedDocumentId' in activity && documentIds.has(activity.relatedDocumentId)),
    )
    .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt))
    .slice(0, 5)
}

const mapBlocker = (
  blocker: ClosingBlockerDTO,
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): DealCommitmentBlocker => {
  const relatedDocuments = data.documents.requirements.filter((document) =>
    blocker.relatedDocumentIds.includes(document.id),
  )
  const copy = getDealOperationalCopy(locale)

  return {
    description: blocker.description,
    id: blocker.id,
    owner: ownerLabel(blocker.owner, locale),
    severity: blocker.severity,
    severityLabel: severityLabel(blocker.severity, locale),
    surfaceLabel: `${blockerSurfaceLabel(blocker.type, locale)} - ${
      copy.routes[blocker.routeHint]
    }`,
    title: blocker.title,
    ...(getBlockerDueLabel(blocker, data, locale)
      ? { dueLabel: getBlockerDueLabel(blocker, data, locale) }
      : {}),
    ...(getRelatedDocumentLabel(relatedDocuments, locale)
      ? { relatedDocumentLabel: getRelatedDocumentLabel(relatedDocuments, locale) }
      : {}),
    ...(getRelatedInvestorLabel(blocker, data, locale)
      ? { relatedInvestorLabel: getRelatedInvestorLabel(blocker, data, locale) }
      : {}),
  }
}

const mapDocument = (
  document: DocumentRequirementDTO,
  groups: readonly DocumentGroupDTO[],
  locale: AppLocale,
): DealCommitmentEvidenceItem => {
  const group = groups.find((candidate) => candidate.id === document.groupId)
  const copy = getDealOperationalCopy(locale)

  return {
    blockingLabel: getDocumentBlockingLabel(document, locale),
    id: document.id,
    label: document.label,
    owner: copy.documents.owners[document.owner],
    requirementLabel: getDocumentRequirementLabel(document, locale),
    status: {
      kind: document.status,
      label: copy.documents.status[document.status],
    },
    ...(document.dueDate
      ? { dueLabel: `${copy.documents.duePrefix} ${formatDateTimeLabel(document.dueDate, locale)}` }
      : {}),
    ...(document.lastActivityAt
      ? {
          lastActivityDateTime: document.lastActivityAt,
          lastActivityLabel: `${copy.documents.updatedPrefix} ${formatDateTimeLabel(
            document.lastActivityAt,
            locale,
          )}`,
        }
      : {}),
    ...(group
      ? { visibilityLabel: `${group.label} - ${copy.documents.visibility[group.visibility]}` }
      : {}),
  }
}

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

const getDocumentBlockingLabel = (document: DocumentRequirementDTO, locale: AppLocale): string => {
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

const getDocumentRequirementLabel = (
  document: DocumentRequirementDTO,
  locale: AppLocale,
): string => {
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

const mapActivity = (
  activity: ActivityEventDTO,
  locale: AppLocale,
): DealCommitmentActivityItem => ({
  actor: activity.actorLabel,
  dateTime: activity.occurredAt,
  id: activity.id,
  summary: activity.summary,
  timestampLabel: formatDateTimeLabel(activity.occurredAt, locale),
  tone: getCommitmentInspectorActivityTone(activity.eventType),
  typeLabel: getActivityTypeLabel(activity.eventType, locale),
})

const getBlockerDueLabel = (
  blocker: ClosingBlockerDTO,
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): string | undefined => {
  if (blocker.type === 'deadline') {
    return `${
      locale === 'fr-FR' ? 'Clôture cible' : 'Target close'
    } ${formatDateTimeLabel(data.deal.targetCloseDate, locale)}`
  }

  const earliestDueDate = data.documents.requirements
    .filter((document) => blocker.relatedDocumentIds.includes(document.id))
    .map((document) => document.dueDate)
    .filter((dueDate): dueDate is string => dueDate !== undefined)
    .sort()
    .at(0)

  return earliestDueDate
    ? `${getDealOperationalCopy(locale).documents.duePrefix} ${formatDateTimeLabel(
        earliestDueDate,
        locale,
      )}`
    : undefined
}

const getRelatedDocumentLabel = (
  documents: readonly DocumentRequirementDTO[],
  locale: AppLocale,
): string | undefined => {
  if (documents.length === 0) {
    return undefined
  }

  if (documents.length === 1) {
    return documents[0]?.label
  }

  return `${documents.length} ${
    locale === 'fr-FR' ? 'preuve' : 'evidence'
  } ${pluralize(documents.length, locale === 'fr-FR' ? 'élément' : 'item')}`
}

const getRelatedInvestorLabel = (
  blocker: ClosingBlockerDTO,
  data: DealOperationalCenterDTO,
  locale: AppLocale,
): string | undefined => {
  const investors = data.investors.filter((investor) =>
    blocker.relatedInvestorIds.includes(investor.id),
  )

  if (investors.length === 0) {
    return undefined
  }

  if (investors.length === 1) {
    return investors[0]?.investorName
  }

  return `${investors.length} ${pluralize(
    investors.length,
    locale === 'fr-FR' ? 'investisseur' : 'investor',
  )}`
}

const getEntityName = (investor: InvestorOperationDTO, locale: AppLocale): string =>
  investor.entity.kind === 'legal_entity'
    ? investor.entity.legalEntity.name
    : locale === 'fr-FR'
      ? 'Individu'
      : 'Individual'

const compareOptionalDate = (left: string | undefined, right: string | undefined): number => {
  if (left === undefined && right === undefined) {
    return 0
  }

  if (left === undefined) {
    return 1
  }

  if (right === undefined) {
    return -1
  }

  return left.localeCompare(right)
}

const assertNever = (value: never): never => {
  throw new Error(`Unhandled variant: ${String(value)}`)
}
