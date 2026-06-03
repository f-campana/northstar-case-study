'use client'

import { type ReactNode, useId } from 'react'
import { match } from 'ts-pattern'

import { ActivitySection as DealOperationalOverviewActivity } from './deal-operational-overview.activity-section'
import { BlockersSection as DealOperationalOverviewBlockers } from './deal-operational-overview.blockers-section'
import { CapitalSection as DealOperationalOverviewCapital } from './deal-operational-overview.capital-section'
import {
  EmptyContent as DealOperationalOverviewEmpty,
  ErrorContent as DealOperationalOverviewError,
  LoadingContent as DealOperationalOverviewLoading,
} from './deal-operational-overview.lifecycle'
import { ReadinessSection as DealOperationalOverviewReadiness } from './deal-operational-overview.readiness-section'
import {
  DealOperationalOverviewHeader,
  DealOperationalOverviewPrimaryGrid,
  DealOperationalOverviewReadyContent,
  DealOperationalOverviewSecondaryGrid,
} from './deal-operational-overview.ready-content'
import { DealOperationalOverviewRoot } from './deal-operational-overview.root'
import type { DealOperationalOverviewProps } from './deal-operational-overview.types'

export type {
  DealOperationalActivityItem,
  DealOperationalActivityTone,
  DealOperationalBlocker,
  DealOperationalBlockerCount,
  DealOperationalBlockerSeverity,
  DealOperationalCapitalSummary,
  DealOperationalMetric,
  DealOperationalMetricTone,
  DealOperationalOverviewActionEvent,
  DealOperationalOverviewActionHandler,
  DealOperationalOverviewEmptyProps,
  DealOperationalOverviewErrorProps,
  DealOperationalOverviewErrorState,
  DealOperationalOverviewGridProps,
  DealOperationalOverviewHeaderProps,
  DealOperationalOverviewLabels,
  DealOperationalOverviewLoadingProps,
  DealOperationalOverviewProps,
  DealOperationalOverviewReadyContentProps,
  DealOperationalOverviewReadyState,
  DealOperationalOverviewRetryAction,
  DealOperationalOverviewRootProps,
  DealOperationalOverviewState,
  DealOperationalProgress,
  DealOperationalReadinessDimension,
  DealOperationalReadinessState,
  DealOperationalReadinessSummary,
} from './deal-operational-overview.types'
export {
  DealOperationalOverviewActivity,
  DealOperationalOverviewBlockers,
  DealOperationalOverviewCapital,
  DealOperationalOverviewEmpty,
  DealOperationalOverviewError,
  DealOperationalOverviewHeader,
  DealOperationalOverviewLoading,
  DealOperationalOverviewPrimaryGrid,
  DealOperationalOverviewReadiness,
  DealOperationalOverviewReadyContent,
  DealOperationalOverviewRoot,
  DealOperationalOverviewSecondaryGrid,
}

const DealOperationalOverviewView = ({
  className,
  labels,
  onAction,
  state,
}: DealOperationalOverviewProps) => {
  const titleId = useId()
  const content = match(state)
    .returnType<ReactNode>()
    .with({ kind: 'loading' }, (loadingState) => (
      <DealOperationalOverviewLoading
        label={loadingState.label ?? labels.loadingLabel}
        titleId={titleId}
      />
    ))
    .with({ kind: 'error' }, (errorState) => (
      <DealOperationalOverviewError onAction={onAction} state={errorState} titleId={titleId} />
    ))
    .with({ kind: 'empty' }, (emptyState) => (
      <DealOperationalOverviewEmpty state={emptyState} titleId={titleId} />
    ))
    .with({ kind: 'ready' }, (readyState) => (
      <DealOperationalOverviewReadyContent labels={labels} state={readyState} titleId={titleId} />
    ))
    .exhaustive()

  return (
    <DealOperationalOverviewRoot aria-labelledby={titleId} className={className} state={state}>
      {content}
    </DealOperationalOverviewRoot>
  )
}

export const DealOperationalOverview = Object.assign(DealOperationalOverviewView, {
  Activity: DealOperationalOverviewActivity,
  Blockers: DealOperationalOverviewBlockers,
  Capital: DealOperationalOverviewCapital,
  Empty: DealOperationalOverviewEmpty,
  Error: DealOperationalOverviewError,
  Header: DealOperationalOverviewHeader,
  Loading: DealOperationalOverviewLoading,
  PrimaryGrid: DealOperationalOverviewPrimaryGrid,
  Readiness: DealOperationalOverviewReadiness,
  Ready: DealOperationalOverviewReadyContent,
  Root: DealOperationalOverviewRoot,
  SecondaryGrid: DealOperationalOverviewSecondaryGrid,
})
