import { getOperationalBlockerSummary } from '@repo/kit/deal-operational-overview/model'
import {
  DealOperationalOverviewActivity,
  DealOperationalOverviewBlockers,
  DealOperationalOverviewCapital,
  DealOperationalOverviewHeader,
  type DealOperationalOverviewLabels,
  DealOperationalOverviewPrimaryGrid,
  DealOperationalOverviewReadiness,
  type DealOperationalOverviewReadyState,
  DealOperationalOverviewRoot,
  DealOperationalOverviewSecondaryGrid,
} from '@repo/kit/deal-operational-overview/server'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import type { ReactNode } from 'react'

import { resolveLocale } from '@/i18n/config'
import {
  dealOperationsRouteDataError,
  getDealOperationsData,
  isDealOperationsRouteNotFoundError,
} from '../data'
import { mapDealOperationalOverviewProps } from '../deal-operational-adapters'

type DealOverviewPageProps = {
  params: Promise<{ dealId: string }>
}

const operationalOverviewTitleId = 'deal-operational-overview-title'

export default async function DealOverviewPage({ params }: DealOverviewPageProps) {
  const { dealId } = await params
  const locale = resolveLocale(await getLocale())
  const dataResult = await getDealOperationsData(dealId, locale)

  if (dataResult.isError()) {
    if (isDealOperationsRouteNotFoundError(dataResult.error)) {
      notFound()
    }

    throw dealOperationsRouteDataError(dataResult.error)
  }

  const data = dataResult.value
  const overview = mapDealOperationalOverviewProps(data, locale)

  return (
    <DealOperationalOverviewRoot
      aria-labelledby={operationalOverviewTitleId}
      className={overview.className}
      state={overview.state}
    >
      {overview.state.kind === 'ready'
        ? renderReadyOperationalOverviewContent(overview.labels, overview.state)
        : null}
    </DealOperationalOverviewRoot>
  )
}

const renderReadyOperationalOverviewContent = (
  labels: DealOperationalOverviewLabels,
  state: DealOperationalOverviewReadyState,
): ReactNode => (
  <>
    <DealOperationalOverviewHeader
      readiness={state.readiness}
      subtitle={labels.subtitle}
      title={labels.title}
      titleId={operationalOverviewTitleId}
    />
    <DealOperationalOverviewPrimaryGrid>
      <DealOperationalOverviewReadiness labels={labels} readiness={state.readiness} />
      <DealOperationalOverviewCapital capital={state.capital} labels={labels} />
    </DealOperationalOverviewPrimaryGrid>
    <DealOperationalOverviewSecondaryGrid>
      <DealOperationalOverviewBlockers
        blockers={state.blockers}
        labels={labels}
        summary={getOperationalBlockerSummary(state.readiness)}
      />
      <DealOperationalOverviewActivity activity={state.activity} labels={labels} />
    </DealOperationalOverviewSecondaryGrid>
  </>
)
