'use client'

import { useTranslations } from 'next-intl'

import type { DealCommitmentInspectorViewModel } from '../deal-commitment-inspector-adapter'
import type { DealCommitmentsTableViewModel } from '../deal-commitments-table-adapter'
import type { DealPendingCommitmentsTableViewModel } from '../deal-pending-commitments-table-adapter'
import { OperationalCommitmentsSection } from './operational-commitments-section'
import { PendingCommitmentsSection } from './pending-commitments-section'

type CommitmentsWorkspaceProps = {
  readonly dealSlug: string
  readonly inspector: DealCommitmentInspectorViewModel
  readonly pending: DealPendingCommitmentsTableViewModel
  readonly table: DealCommitmentsTableViewModel
}

export function CommitmentsWorkspace({
  dealSlug,
  inspector,
  pending,
  table,
}: CommitmentsWorkspaceProps) {
  const commitmentsT = useTranslations('DealCommitments')

  return (
    <section
      aria-label={commitmentsT('workspaceLabel')}
      className="min-w-0"
      data-slot="deal-commitments-workspace"
    >
      <PendingCommitmentsSection pending={pending} />
      <OperationalCommitmentsSection dealSlug={dealSlug} inspector={inspector} table={table} />
    </section>
  )
}
