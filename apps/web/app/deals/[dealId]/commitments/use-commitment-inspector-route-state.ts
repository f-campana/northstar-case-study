'use client'

import type { CommitmentTableRowState } from '@repo/kit/deal-commitments-table'
import { useRouter } from 'next/navigation'
import { useMemo, useOptimistic, useTransition } from 'react'

import type { DealCommitmentsTableViewModel } from '../deal-commitments-table-adapter'

const idleCommitmentRowState = { kind: 'idle' } as const satisfies CommitmentTableRowState

type UseCommitmentInspectorRouteStateProps = {
  readonly dealSlug: string
  readonly table: DealCommitmentsTableViewModel
}

export const useCommitmentInspectorRouteState = ({
  dealSlug,
  table,
}: UseCommitmentInspectorRouteStateProps) => {
  const router = useRouter()
  const commitmentsRouteHref = `/deals/${encodeURIComponent(dealSlug)}/commitments`
  const serverRowState = useMemo(() => getCommitmentInspectorRowState(table), [table])
  const [optimisticRowState, setOptimisticRowState] = useOptimistic<
    CommitmentTableRowState,
    CommitmentTableRowState
  >(serverRowState, (_currentRowState, nextRowState) => nextRowState)
  const [, startInspectorRouteTransition] = useTransition()

  const controlledTable = useMemo<DealCommitmentsTableViewModel>(
    () =>
      table.state.kind === 'ready'
        ? {
            ...table,
            state: {
              ...table.state,
              rowState: optimisticRowState,
            },
          }
        : table,
    [optimisticRowState, table],
  )

  const updateInspectorRoute = (nextRowState: CommitmentTableRowState) => {
    startInspectorRouteTransition(() => {
      setOptimisticRowState(nextRowState)

      if (nextRowState.kind === 'active' && nextRowState.drawerOpen) {
        router.replace(
          `${commitmentsRouteHref}?inspector=${encodeURIComponent(nextRowState.rowId)}`,
          {
            scroll: false,
          },
        )
        return
      }

      router.replace(commitmentsRouteHref, { scroll: false })
    })
  }

  return {
    controlledTable,
    updateInspectorRoute,
  }
}

const getCommitmentInspectorRowState = (
  table: DealCommitmentsTableViewModel,
): CommitmentTableRowState =>
  table.state.kind === 'ready'
    ? (table.state.rowState ?? idleCommitmentRowState)
    : idleCommitmentRowState
