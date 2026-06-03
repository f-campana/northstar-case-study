import { Result } from '@repo/core'
import { describe, expect, it } from 'vitest'

import {
  type DealOperationalCenterDTO,
  type GetDealOperationalCenterError,
  GetDealOperationalCenterOutputSchema,
} from '../../deals'

import { createTrpcContext } from '../context'
import { createCaller } from '../root'
import { mapGetDealOperationalCenterResult } from './deal-router'

describe('dealRouter', () => {
  it('creates a fixture-demo request context for server callers', async () => {
    const context = await createTrpcContext()

    expect(context.requestContext).toMatchObject({
      accessMode: { kind: 'fixture_demo' },
      locale: 'fr-FR',
      surface: 'trpc',
      tenant: { kind: 'none' },
      viewer: { kind: 'anonymous' },
    })
  })

  it('returns the operational center DTO through the server caller', async () => {
    const caller = createCaller(await createTrpcContext())

    const output = await caller.deal.getOperationalCenter({ dealId: 'northstar-energy' })

    expect(output._tag).toBe('Ok')

    if (output._tag !== 'Ok') {
      throw new Error(`Expected Ok output, received ${output._tag}`)
    }

    expect(output.data.deal.slug).toBe('northstar-energy')
    expect(output.data.capital.economics.netInvestableAmount.currency).toBe('EUR')
  })

  it('returns a typed unsupported-deal output', async () => {
    const caller = createCaller(await createTrpcContext())

    const output = await caller.deal.getOperationalCenter({ dealId: 'not-northstar' })

    expect(output).toEqual({
      _tag: 'UnsupportedDeal',
      dealId: 'not-northstar',
    })
  })

  it('rejects invalid input through tRPC validation', async () => {
    const caller = createCaller(await createTrpcContext())

    await expect(caller.deal.getOperationalCenter({ dealId: '   ' })).rejects.toThrow()
    await expect(caller.deal.getOperationalCenter({ dealId: 'Northstar Energy' })).rejects.toThrow()
  })

  it('maps validation errors to the output union', () => {
    const error = {
      _tag: 'ValidationError',
      error: {
        _tag: 'DanglingReference',
        path: 'activity.act-001.relatedBlockerId',
        target: 'blockers.blk-missing',
      },
    } satisfies GetDealOperationalCenterError

    const output = mapGetDealOperationalCenterResult(
      Result.Error<DealOperationalCenterDTO, GetDealOperationalCenterError>(error),
    )

    expect(output).toEqual({
      _tag: 'ValidationError',
      error: {
        _tag: 'DanglingReference',
        path: 'activity.act-001.relatedBlockerId',
        target: 'blockers.blk-missing',
      },
    })
  })

  it('maps access errors to the output union', () => {
    const output = mapGetDealOperationalCenterResult(
      Result.Error<DealOperationalCenterDTO, GetDealOperationalCenterError>({
        _tag: 'AccessDenied',
        reason: 'insufficient_permissions',
      }),
    )

    expect(output).toEqual({
      _tag: 'AccessDenied',
      reason: 'insufficient_permissions',
    })
    expect(GetDealOperationalCenterOutputSchema.parse(output)).toEqual(output)
  })

  it('keeps negative capital reconciliation errors serializable through the output schema', () => {
    const error = {
      _tag: 'ReconciliationError',
      error: {
        _tag: 'NegativeAmount',
        amount: {
          amountMinor: -1,
          currency: 'EUR',
        },
        field: 'targetAmountCents',
      },
    } satisfies GetDealOperationalCenterError

    const output = mapGetDealOperationalCenterResult(
      Result.Error<DealOperationalCenterDTO, GetDealOperationalCenterError>(error),
    )

    expect(GetDealOperationalCenterOutputSchema.parse(output)).toEqual(output)
  })
})
