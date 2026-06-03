import 'server-only'

import type { AppLocale } from '@/i18n/config'

import type { AppRequestContext, RequestSurface } from './request-context'

export type CreateFixtureDemoRequestContextInput = {
  readonly surface: RequestSurface
  readonly locale: AppLocale
  readonly now?: string
  readonly requestId?: string
}

export const createFixtureDemoRequestContext = ({
  locale,
  now = new Date().toISOString(),
  requestId = createRequestId(),
  surface,
}: CreateFixtureDemoRequestContextInput): AppRequestContext => ({
  accessMode: { kind: 'fixture_demo' },
  locale,
  now,
  requestId,
  surface,
  tenant: { kind: 'none' },
  viewer: { kind: 'anonymous' },
})

const createRequestId = (): string => {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }

  return `fixture-demo-${Date.now().toString(36)}`
}
