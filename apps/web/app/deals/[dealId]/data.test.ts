import type { ErrorResult, OkResult } from '@repo/core'
import { describe, expect, it } from 'vitest'

import { getDealOperationsData, normalizeDealId } from './data'
import { createDealRouteRequestContext } from './request-context'

type TestResult<Value, ErrorValue> = OkResult<Value, ErrorValue> | ErrorResult<Value, ErrorValue>

describe('deal route data params', () => {
  it('creates a fixture-demo request context for the deal RSC route', async () => {
    const context = await createDealRouteRequestContext({ locale: 'en-US' })

    expect(context).toMatchObject({
      accessMode: { kind: 'fixture_demo' },
      locale: 'en-US',
      surface: 'rsc_route',
      tenant: { kind: 'none' },
      viewer: { kind: 'anonymous' },
    })
  })

  it('accepts the Northstar deal slug', () => {
    expect(expectOkValue(normalizeDealId('northstar-energy'))).toBe('northstar-energy')
  })

  it('trims route params before service loading', async () => {
    expect(expectOkValue(normalizeDealId('  northstar-energy  '))).toBe('northstar-energy')
    expect(expectOkValue(await getDealOperationsData('  northstar-energy  '))).toMatchObject({
      deal: { slug: 'northstar-energy' },
    })
  })

  it('rejects empty route params', () => {
    expectErrorTag(normalizeDealId('   '), 'InvalidDealRouteParam')
  })

  it('rejects invalid slug-shaped route params', async () => {
    expectErrorTag(normalizeDealId('Northstar Energy'), 'InvalidDealRouteParam')
    expectErrorTag(await getDealOperationsData('Northstar Energy'), 'InvalidDealRouteParam')
  })

  it('propagates unsupported deals as typed route data errors', async () => {
    expectErrorTag(await getDealOperationsData('unknown-deal'), 'UnsupportedDeal')
  })
})

const expectOkValue = <Value, ErrorValue>(result: TestResult<Value, ErrorValue>): Value => {
  expect(result.isOk()).toBe(true)

  if (result.isError()) {
    throw new Error('Expected Ok result')
  }

  return result.value
}

const expectErrorTag = <Value, ErrorValue extends { readonly _tag: string }>(
  result: TestResult<Value, ErrorValue>,
  tag: ErrorValue['_tag'],
): void => {
  expect(result.isError()).toBe(true)

  if (result.isOk()) {
    throw new Error('Expected Error result')
  }

  expect(result.error._tag).toBe(tag)
}
