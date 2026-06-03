'use client'

import {
  DealCommitmentInspectorActivity,
  DealCommitmentInspectorActivityItem,
  DealCommitmentInspectorBlocker,
  DealCommitmentInspectorBlockers,
  DealCommitmentInspectorDocument,
  DealCommitmentInspectorDocuments,
  DealCommitmentInspectorEmpty,
  DealCommitmentInspectorError,
  DealCommitmentInspectorHeader,
  DealCommitmentInspectorLoading,
  DealCommitmentInspectorNextAction,
  type DealCommitmentInspectorProps,
  DealCommitmentInspectorReadiness,
  DealCommitmentInspectorRoot,
} from '@repo/kit/deal-commitment-inspector'
import type { DealCommitmentsTableDetailRenderProps } from '@repo/kit/deal-commitments-table'
import { Button } from '@repo/ui/components/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@repo/ui/components/sheet'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'

import type { DealCommitmentInspectorViewModel } from '../deal-commitment-inspector-adapter'
import { emitCommitmentInspectorClosed } from './commitment-inspector-telemetry'

const commitmentInspectorTitleId = 'deal-commitment-inspector-title'

type CommitmentInspectorSheetProps = {
  readonly detail: DealCommitmentsTableDetailRenderProps
  readonly inspector: DealCommitmentInspectorViewModel
}

export const CommitmentInspectorSheet = ({ detail, inspector }: CommitmentInspectorSheetProps) => {
  const inspectorT = useTranslations('DealCommitments.inspector')
  const { onOpenChange, open, rowId } = detail
  const inspectorProps =
    rowId && rowId === inspector.selectedInvestorId ? inspector.selectedProps : undefined
  const visibleInspectorProps =
    inspectorProps ?? (open ? getLoadingCommitmentInspectorProps(inspector.emptyProps) : undefined)
  const inspectorOpen = open && visibleInspectorProps !== undefined
  const handleInspectorOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && open) {
      emitCommitmentInspectorClosed()
    }

    onOpenChange(nextOpen)
  }

  return (
    <Sheet onOpenChange={handleInspectorOpenChange} open={inspectorOpen}>
      <SheetContent className="w-full max-w-[min(100vw,38rem)] gap-0 p-0 sm:max-w-xl" side="right">
        <div className="sticky top-0 z-10 border-b border-border bg-background px-5 py-4">
          <SheetHeader className="pr-20">
            <SheetTitle>{inspectorT('title')}</SheetTitle>
            <SheetDescription>{inspectorT('description')}</SheetDescription>
          </SheetHeader>
          <SheetClose asChild>
            <Button
              aria-label={inspectorT('closeLabel')}
              className="absolute top-4 right-4 h-8 px-3 text-xs"
              type="button"
              variant="outline"
            >
              {inspectorT('closeText')}
            </Button>
          </SheetClose>
        </div>

        <div className="min-w-0 p-4 sm:p-5">
          {visibleInspectorProps ? (
            <DealCommitmentInspectorRoot
              aria-label={visibleInspectorProps.labels.title}
              className="max-w-none"
              state={visibleInspectorProps.state}
            >
              {renderCommitmentInspectorContent(visibleInspectorProps)}
            </DealCommitmentInspectorRoot>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}

const getLoadingCommitmentInspectorProps = (
  emptyProps: DealCommitmentInspectorProps,
): DealCommitmentInspectorProps => ({
  labels: emptyProps.labels,
  state: {
    kind: 'loading',
    label: emptyProps.labels.loadingLabel,
  },
})

const renderCommitmentInspectorContent = ({
  labels,
  onAction,
  state,
}: DealCommitmentInspectorProps): ReactNode => {
  switch (state.kind) {
    case 'loading':
      return (
        <DealCommitmentInspectorLoading
          label={state.label ?? labels.loadingLabel}
          titleId={commitmentInspectorTitleId}
        />
      )
    case 'error':
      return (
        <DealCommitmentInspectorError
          onAction={onAction}
          state={state}
          titleId={commitmentInspectorTitleId}
        />
      )
    case 'empty':
      return <DealCommitmentInspectorEmpty state={state} titleId={commitmentInspectorTitleId} />
    case 'ready':
      return (
        <>
          <DealCommitmentInspectorHeader
            investor={state.investor}
            titleId={commitmentInspectorTitleId}
          />
          <DealCommitmentInspectorNextAction labels={labels} nextAction={state.nextAction} />
          <DealCommitmentInspectorReadiness labels={labels} readiness={state.readiness} />
          <DealCommitmentInspectorBlockers
            emptyLabel={labels.noBlockersLabel}
            title={labels.blockersTitle}
          >
            {state.blockers.map((blocker) => (
              <DealCommitmentInspectorBlocker blocker={blocker} key={blocker.id} labels={labels} />
            ))}
          </DealCommitmentInspectorBlockers>
          <DealCommitmentInspectorDocuments
            emptyLabel={labels.noDocumentsLabel}
            title={labels.documentsTitle}
          >
            {state.documents.map((document) => (
              <DealCommitmentInspectorDocument
                document={document}
                key={document.id}
                labels={labels}
              />
            ))}
          </DealCommitmentInspectorDocuments>
          <DealCommitmentInspectorActivity
            emptyLabel={labels.noActivityLabel}
            title={labels.activityTitle}
          >
            {state.activity.map((item) => (
              <DealCommitmentInspectorActivityItem item={item} key={item.id} />
            ))}
          </DealCommitmentInspectorActivity>
        </>
      )
  }
}
