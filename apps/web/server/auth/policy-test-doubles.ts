import 'server-only'

import { Result } from '@repo/core'

import type { DealReadPolicy } from './policy'

export const allowFixtureDemoOperationalCenterPolicy: DealReadPolicy = {
  canReadOperationalCenter({ dealSlug, requestContext }) {
    return Result.Ok({
      dealSlug,
      permission: 'deal.read_operational_center',
      requestContext,
    })
  },
}

export const denyAllDealReadPolicy: DealReadPolicy = {
  canReadOperationalCenter() {
    return Result.Error({
      _tag: 'AccessDenied',
      reason: 'insufficient_permissions',
    })
  },
}
