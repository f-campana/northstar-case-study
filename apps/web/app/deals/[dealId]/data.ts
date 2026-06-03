import 'server-only'

import { Result } from '@repo/core'
import { fromZod } from '@repo/core/adapters/zod'
import { cache } from 'react'

import { type AppLocale, defaultLocale } from '@/i18n/config'
import {
  type DealOperationalCenterDTO,
  type GetDealOperationalCenterError,
  GetOperationalCenterInputSchema,
  getDealOperationalCenter,
} from '@/server/deals'

import { createDealRouteRequestContext } from './request-context'

export type DealOperationsRouteData = DealOperationalCenterDTO

export type InvalidDealRouteParamError = {
  readonly _tag: 'InvalidDealRouteParam'
  readonly dealId: string
}

export type DealOperationsRouteDataError =
  | InvalidDealRouteParamError
  | GetDealOperationalCenterError

export async function isSupportedDealId(dealId: string): Promise<boolean> {
  return (await getDealOperationsData(dealId)).isOk()
}

export function normalizeDealId(dealId: string): Result<string, InvalidDealRouteParamError> {
  return fromZod(GetOperationalCenterInputSchema, { dealId })
    .map((input) => input.dealId)
    .mapError(() => ({
      _tag: 'InvalidDealRouteParam',
      dealId,
    }))
}

export const getDealOperationsData = cache(async function getDealOperationsData(
  dealId: string,
  locale: AppLocale = defaultLocale,
): Promise<Result<DealOperationsRouteData, DealOperationsRouteDataError>> {
  const normalizedDealId = normalizeDealId(dealId)

  if (normalizedDealId.isError()) {
    return Promise.resolve(Result.Error(normalizedDealId.error))
  }

  const requestContext = await createDealRouteRequestContext({ locale })
  const result = await getDealOperationalCenter(
    { dealId: normalizedDealId.value, locale },
    requestContext,
  )

  return result.mapError((error): DealOperationsRouteDataError => error)
})

export const isDealOperationsRouteNotFoundError = (error: DealOperationsRouteDataError): boolean =>
  error._tag === 'InvalidDealRouteParam' || error._tag === 'UnsupportedDeal'

export const dealOperationsRouteDataError = (error: DealOperationsRouteDataError): Error =>
  new Error(`Unable to load deal operational center: ${error._tag}`)
