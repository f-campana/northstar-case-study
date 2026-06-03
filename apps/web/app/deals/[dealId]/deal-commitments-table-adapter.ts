import type {
  CommitmentInvestorRow,
  DealCommitmentsTableLifecycleState,
} from '@repo/kit/deal-commitments-table'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'
import { mapCommitmentTableReadinessViewModel } from './deal-commitment-readiness-adapter'
import { getDealOperationalCopy } from './deal-operational-copy'
import { formatDateTimeLabel, formatMoney, pluralize } from './deal-operational-formatting'

type InvestorOperationDTO = DealOperationalCenterDTO['investors'][number]
type ClosingBlockerDTO = DealOperationalCenterDTO['blockers'][number]
type SignatureStatus = InvestorOperationDTO['signatureStatus']
type CommitmentDataIssue = NonNullable<CommitmentInvestorRow['dataIssue']>
type CommitmentDataIssueTone = NonNullable<CommitmentDataIssue['tone']>

const whitespacePattern = /\s+/

const signatureDataIssueToneByStatus: Record<SignatureStatus, CommitmentDataIssueTone | null> = {
  completed: null,
  declined: 'danger',
  expired: 'danger',
  failed: 'danger',
  not_sent: null,
  part_signed: null,
  prepared: null,
  sent: null,
  viewed: null,
}

export type DealCommitmentsTableViewModel = {
  readonly locale: AppLocale
  readonly title: string
  readonly subtitle: string
  readonly toolbar: {
    readonly searchPlaceholder: string
    readonly workflowFiltersLabel: string
    readonly selectedLabel: string
  }
  readonly footer: {
    readonly investorsLabel: string
    readonly totalCommittedLabel: string
    readonly rowsPerPageLabel: string
    readonly rangeLabel: string
  }
  readonly state: DealCommitmentsTableLifecycleState
}

export const mapDealCommitmentsTableViewModel = (
  data: DealOperationalCenterDTO,
  selectedInvestorId?: string,
  locale: AppLocale = defaultLocale,
): DealCommitmentsTableViewModel => {
  const blockerById = new Map(data.blockers.map((blocker) => [blocker.id, blocker]))
  const copy = getDealOperationalCopy(locale).commitments
  const rows = data.investors.map((investor) =>
    mapCommitmentInvestorRow(investor, blockerById, locale),
  )
  const selectedRow = rows.find((row) => row.id === selectedInvestorId && !row.disabled)

  return {
    footer: {
      investorsLabel: copy.footer.investorsLabel(rows.length),
      rangeLabel:
        rows.length === 0
          ? copy.footer.rangeLabel(0, 0, 0)
          : copy.footer.rangeLabel(1, Math.min(rows.length, 8), rows.length),
      rowsPerPageLabel: copy.footer.rowsPerPageLabel(8),
      totalCommittedLabel: `${locale === 'fr-FR' ? 'Total engagé' : 'Overall committed'} ${formatMoney(
        data.capital.committedAmount,
        locale,
      )}`,
    },
    locale,
    state:
      rows.length === 0
        ? {
            description: copy.empty.noDataDescription,
            kind: 'empty',
            title: copy.empty.noDataTitle,
            variant: 'no-data',
          }
        : {
            kind: 'ready',
            pagination: {
              page: 1,
              pageSize: 8,
            },
            ...(selectedRow
              ? {
                  rowState: {
                    drawerOpen: true,
                    kind: 'active',
                    rowId: selectedRow.id,
                  },
                }
              : {}),
            rows,
          },
    subtitle: copy.subtitle,
    title: copy.title,
    toolbar: {
      searchPlaceholder: copy.toolbar.searchPlaceholder,
      selectedLabel: copy.toolbar.selectedLabel,
      workflowFiltersLabel: copy.toolbar.workflowFiltersLabel,
    },
  }
}

const mapCommitmentInvestorRow = (
  investor: InvestorOperationDTO,
  blockerById: ReadonlyMap<string, ClosingBlockerDTO>,
  locale: AppLocale,
): CommitmentInvestorRow => {
  const blockers = investor.blockerIds
    .map((blockerId) => blockerById.get(blockerId))
    .filter((blocker): blocker is ClosingBlockerDTO => blocker !== undefined && !blocker.resolved)
  const dataIssue = getCommitmentDataIssue(investor, blockers, locale)
  const readiness = mapCommitmentTableReadinessViewModel(investor, locale)

  return {
    attention: readiness.attention,
    commitmentLabel: formatMoney(investor.commitmentAmount, locale),
    commitmentSortValue: investor.commitmentAmount.amountMinor,
    entityName: getEntityName(investor, locale),
    id: investor.id,
    investorInitials: getInitials(investor.investorName),
    investorMeta: getInvestorMeta(investor, blockers.length, locale),
    investorName: investor.investorName,
    readiness: readiness.record,
    status: readiness.status,
    ...(dataIssue ? { dataIssue } : {}),
  }
}

const getCommitmentDataIssue = (
  investor: InvestorOperationDTO,
  blockers: readonly ClosingBlockerDTO[],
  locale: AppLocale,
): CommitmentInvestorRow['dataIssue'] => {
  const blockingIssue = blockers.find((blocker) => blocker.severity === 'critical') ?? blockers[0]

  if (blockingIssue) {
    return {
      label: blockingIssue.title,
      tone: blockingIssue.severity === 'critical' ? 'danger' : 'neutral',
    }
  }

  const signatureIssueTone = signatureDataIssueToneByStatus[investor.signatureStatus]

  if (signatureIssueTone !== null) {
    return {
      label: `Signature ${investor.signatureStatusLabel.toLocaleLowerCase(locale)}`,
      tone: signatureIssueTone,
    }
  }

  if (
    investor.entity.kind === 'legal_entity' &&
    investor.entity.legalEntity.kyb.kind === 'missing'
  ) {
    return {
      label: investor.entity.legalEntity.kyb.statusLabel,
      tone: 'neutral',
    }
  }

  return undefined
}

const getEntityName = (investor: InvestorOperationDTO, locale: AppLocale): string =>
  investor.entity.kind === 'legal_entity'
    ? investor.entity.legalEntity.name
    : locale === 'fr-FR'
      ? 'Individu'
      : 'Individual'

const getInvestorMeta = (
  investor: InvestorOperationDTO,
  blockerCount: number,
  locale: AppLocale,
): string => {
  const details = [
    investor.investorEmail,
    blockerCount > 0
      ? `${blockerCount} ${pluralize(blockerCount, locale === 'fr-FR' ? 'blocage' : 'blocker')}`
      : undefined,
    investor.lastActivityAt
      ? `${locale === 'fr-FR' ? 'Mis à jour' : 'Updated'} ${formatDateTimeLabel(
          investor.lastActivityAt,
          locale,
        )}`
      : undefined,
  ].filter((detail): detail is string => detail !== undefined)

  return details.length > 0
    ? details.join(' | ')
    : locale === 'fr-FR'
      ? 'Aucune activité récente'
      : 'No recent activity'
}

const getInitials = (name: string): string => {
  const initials = name
    .trim()
    .split(whitespacePattern)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase()

  return initials || 'IN'
}
