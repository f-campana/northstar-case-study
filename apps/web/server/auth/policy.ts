import 'server-only'

import { Result, type Result as ResultType } from '@repo/core'

import type { DealOperationalCenterSlug } from '@/server/deals/operational-center-source'

import type { AppRequestContext } from './request-context'

export type DealReadPermission = 'deal.read_operational_center'

export type AccessDeniedReason =
  | 'fixture_demo_only'
  | 'insufficient_permissions'
  | 'unsupported_access_mode'

export type AccessError =
  | {
      readonly _tag: 'AuthenticationRequired'
    }
  | {
      readonly _tag: 'AccessDenied'
      readonly reason: AccessDeniedReason
    }

export type AuthorizedDealReadContext = {
  readonly requestContext: AppRequestContext
  readonly dealSlug: DealOperationalCenterSlug
  readonly permission: DealReadPermission
}

export type DealReadPolicyInput = {
  readonly requestContext: AppRequestContext
  readonly dealSlug: DealOperationalCenterSlug
}

type MaybePromise<Value> = Promise<Value> | Value

export type DealReadPolicy = {
  readonly canReadOperationalCenter: (
    input: DealReadPolicyInput,
  ) => MaybePromise<ResultType<AuthorizedDealReadContext, AccessError>>
}

export const fixtureDemoDealReadPolicy: DealReadPolicy = {
  canReadOperationalCenter({ dealSlug, requestContext }) {
    if (
      requestContext.accessMode.kind === 'fixture_demo' &&
      requestContext.viewer.kind === 'anonymous' &&
      requestContext.tenant.kind === 'none'
    ) {
      return Result.Ok({
        dealSlug,
        permission: 'deal.read_operational_center',
        requestContext,
      })
    }

    if (requestContext.viewer.kind === 'anonymous') {
      return Result.Error({ _tag: 'AuthenticationRequired' })
    }

    return Result.Error({
      _tag: 'AccessDenied',
      reason: 'unsupported_access_mode',
    })
  },
}
