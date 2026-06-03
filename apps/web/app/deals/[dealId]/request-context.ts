import 'server-only'

import type { AppLocale } from '@/i18n/config'
import { createFixtureDemoRequestContext } from '@/server/auth/fixture-demo-context'
import type { AppRequestContext } from '@/server/auth/request-context'

export type CreateDealRouteRequestContextInput = {
  readonly locale: AppLocale
}

export const createDealRouteRequestContext = async ({
  locale,
}: CreateDealRouteRequestContextInput): Promise<AppRequestContext> =>
  createFixtureDemoRequestContext({
    locale,
    surface: 'rsc_route',
  })
