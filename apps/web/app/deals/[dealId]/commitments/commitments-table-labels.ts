import type { DealCommitmentsTableLabels } from '@repo/kit/deal-commitments-table'

import type { AppLocale } from '@/i18n/config'
import { getDealOperationalCopy } from '../deal-operational-copy'

const getCommitmentsTableLabels = (locale: AppLocale): DealCommitmentsTableLabels => {
  const copy = getDealOperationalCopy(locale).commitments

  return {
    columns: {
      actions: copy.columns.actions,
      commitment: copy.columns.commitment,
      investor: copy.columns.investor,
      kycKyb: copy.columns.kycKyb,
      readiness: copy.columns.readiness,
      signature: copy.columns.signature,
      status: copy.columns.status,
      wire: copy.columns.wire,
    },
    empty: copy.empty,
    filters: copy.filters,
    footer: {
      emptyTotalCommittedLabel: copy.footer.emptyTotalCommittedLabel,
      investorsLabel: (count) => copy.footer.investorsLabel(count),
      nextPageLabel: copy.footer.nextPageLabel,
      previousPageLabel: copy.footer.previousPageLabel,
      rangeLabel: (start, end, total) => copy.footer.rangeLabel(start, end, total),
      rowsPerPageLabel: (pageSize) => copy.footer.rowsPerPageLabel(pageSize),
      rowsPerPageOptionLabel: (pageSize) => copy.footer.rowsPerPageOptionLabel(pageSize),
    },
    row: {
      groupLabels: copy.row.groupLabels,
      groupSummaryLabel: copy.row.groupSummaryLabel,
      openDetailsLabel: (row) => copy.row.openDetailsLabel(row.investorName),
      selectRowLabel: (row) => copy.row.selectRowLabel(row.investorName),
    },
    selection: copy.selection,
  }
}

export const commitmentsTableLabelsByLocale = {
  'en-US': getCommitmentsTableLabels('en-US'),
  'fr-FR': getCommitmentsTableLabels('fr-FR'),
} satisfies Record<AppLocale, DealCommitmentsTableLabels>
