'use client'

import { DealCommitmentsTable } from '@repo/kit/deal-commitments-table'

import type { DealCommitmentInspectorViewModel } from '../deal-commitment-inspector-adapter'
import type { DealCommitmentsTableViewModel } from '../deal-commitments-table-adapter'
import { CommitmentInspectorSheet } from './commitment-inspector-sheet'
import { emitCommitmentInspectorOpened } from './commitment-inspector-telemetry'
import { commitmentsTableLabelsByLocale } from './commitments-table-labels'
import { useCommitmentInspectorRouteState } from './use-commitment-inspector-route-state'

type OperationalCommitmentsSectionProps = {
  readonly dealSlug: string
  readonly inspector: DealCommitmentInspectorViewModel
  readonly table: DealCommitmentsTableViewModel
}

export const OperationalCommitmentsSection = ({
  dealSlug,
  inspector,
  table,
}: OperationalCommitmentsSectionProps) => {
  const { controlledTable, updateInspectorRoute } = useCommitmentInspectorRouteState({
    dealSlug,
    table,
  })
  const labels = commitmentsTableLabelsByLocale[table.locale]

  return (
    <DealCommitmentsTable
      {...controlledTable}
      className="min-w-0"
      labels={labels}
      onRowOpen={emitCommitmentInspectorOpened}
      onRowStateChange={updateInspectorRoute}
      renderDetail={(detail) => <CommitmentInspectorSheet detail={detail} inspector={inspector} />}
    />
  )
}
