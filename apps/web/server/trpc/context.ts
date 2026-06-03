import 'server-only'

import { defaultLocale } from '@/i18n/config'
import { createFixtureDemoRequestContext } from '@/server/auth/fixture-demo-context'
import type { AppRequestContext } from '@/server/auth/request-context'

export type TrpcContext = {
  readonly requestContext: AppRequestContext
}

export const createTrpcContext = async (): Promise<TrpcContext> => ({
  requestContext: createFixtureDemoRequestContext({
    locale: defaultLocale,
    surface: 'trpc',
  }),
})
