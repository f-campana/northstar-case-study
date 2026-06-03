import { notFound, redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'

import { resolveLocale } from '@/i18n/config'
import {
  dealOperationsRouteDataError,
  getDealOperationsData,
  isDealOperationsRouteNotFoundError,
} from '../data'

type LegacyInvestorRouteRedirectProps = {
  params: Promise<{ dealId: string }>
}

export default async function LegacyInvestorRouteRedirectPage({
  params,
}: LegacyInvestorRouteRedirectProps) {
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
  redirect(`/deals/${data.deal.slug}/overview`)
}
