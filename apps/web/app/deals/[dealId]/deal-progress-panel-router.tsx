'use client'

import {
  type DealProgressActionEvent,
  DealProgressPanelActions,
  DealProgressPanelCapital,
  DealProgressPanelDataQuality,
  DealProgressPanelError,
  DealProgressPanelHeader,
  DealProgressPanelLoading,
  type DealProgressPanelProps,
  DealProgressPanelRoot,
} from '@repo/kit/deal-progress-panel'
import { useRouter } from 'next/navigation'
import { type ReactNode, useCallback } from 'react'

import type { DealProgressPanelViewModel } from './deal-progress-panel-adapter'

type DealProgressPanelRouterProps = {
  readonly dealSlug: string
  readonly progressPanel: DealProgressPanelViewModel
}

type DealProgressActionHandler = NonNullable<DealProgressPanelProps['onAction']>

const dealProgressPanelTitleId = 'deal-progress-panel-title'

export const DealProgressPanelRouter = ({
  dealSlug,
  progressPanel,
}: DealProgressPanelRouterProps) => {
  const router = useRouter()
  const handleProgressAction = useCallback<DealProgressActionHandler>(
    (event) => {
      if (event.kind === 'retry') {
        router.refresh()
        return
      }

      router.push(`/deals/${dealSlug}/${routeSegmentForProgressAction(event)}`)
    },
    [dealSlug, router],
  )
  const progressPanelProps = {
    ...progressPanel,
    onAction: handleProgressAction,
  } satisfies DealProgressPanelProps

  return (
    <DealProgressPanelRoot
      aria-labelledby={dealProgressPanelTitleId}
      className="max-w-none"
      state={progressPanelProps.state}
    >
      {renderDealProgressPanelContent(progressPanelProps)}
    </DealProgressPanelRoot>
  )
}

const renderDealProgressPanelContent = ({
  labels,
  locale,
  onAction,
  state,
}: DealProgressPanelProps): ReactNode => {
  switch (state.kind) {
    case 'loading':
      return (
        <DealProgressPanelLoading
          label={state.label ?? labels.title}
          titleId={dealProgressPanelTitleId}
        />
      )
    case 'error':
      return (
        <DealProgressPanelError
          onAction={onAction}
          state={state}
          titleId={dealProgressPanelTitleId}
        />
      )
    case 'ready':
      return (
        <>
          <DealProgressPanelHeader
            labels={labels}
            state={state}
            titleId={dealProgressPanelTitleId}
          />
          <DealProgressPanelCapital capital={state.capital} labels={labels} locale={locale} />
          {state.dataQuality.kind !== 'fresh' ? (
            <DealProgressPanelDataQuality dataQuality={state.dataQuality} />
          ) : null}
          <DealProgressPanelActions onAction={onAction} state={state} />
        </>
      )
  }
}

const routeSegmentForProgressAction = (
  event: Exclude<DealProgressActionEvent, { readonly kind: 'retry' }>,
) => {
  switch (event.kind) {
    case 'invite':
    case 'moveToContracting':
    case 'openForInterests':
      return 'commitments'
    case 'closeDeal':
      return 'documents'
  }
}
