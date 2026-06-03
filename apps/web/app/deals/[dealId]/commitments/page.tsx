import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'

import { resolveLocale } from '@/i18n/config'
import {
  dealOperationsRouteDataError,
  getDealOperationsData,
  isDealOperationsRouteNotFoundError,
} from '../data'
import { mapDealCommitmentInspectorViewModel } from '../deal-commitment-inspector-adapter'
import { mapDealCommitmentsTableViewModel } from '../deal-commitments-table-adapter'
import { mapDealPendingCommitmentsTableViewModel } from '../deal-pending-commitments-table-adapter'
import { CommitmentsWorkspace } from './commitments-workspace'

type DealCommitmentsPageProps = {
  params: Promise<{ dealId: string }>
  searchParams: Promise<{
    inspector?: string | readonly string[] | undefined
  }>
}

export default async function DealCommitmentsPage({
  params,
  searchParams,
}: DealCommitmentsPageProps) {
  const [{ dealId }, query] = await Promise.all([params, searchParams])
  const locale = resolveLocale(await getLocale())
  const dataResult = await getDealOperationsData(dealId, locale)

  if (dataResult.isError()) {
    if (isDealOperationsRouteNotFoundError(dataResult.error)) {
      notFound()
    }

    throw dealOperationsRouteDataError(dataResult.error)
  }

  const data = dataResult.value
  const selectedInspectorId = getSelectedInspectorId(query.inspector)

  return (
    <CommitmentsWorkspace
      dealSlug={data.deal.slug}
      inspector={mapDealCommitmentInspectorViewModel(data, selectedInspectorId, locale)}
      pending={mapDealPendingCommitmentsTableViewModel(data, locale)}
      table={mapDealCommitmentsTableViewModel(data, selectedInspectorId, locale)}
    />
  )
}

const getSelectedInspectorId = (
  value: string | readonly string[] | undefined,
): string | undefined => {
  const selected = Array.isArray(value) ? value.at(0) : value

  if (!selected || selected.length > 120) {
    return undefined
  }

  return selected
}
