import { describe, expect, it } from 'vitest'

import { createFixtureDemoRequestContext } from '../auth/fixture-demo-context'
import { createCallerFactory, createTrpcRouter, protectedProcedure } from './init'

describe('protectedProcedure', () => {
  it('rejects anonymous fixture-demo callers before resolver execution', async () => {
    let resolverCalls = 0
    const router = createTrpcRouter({
      privatePing: protectedProcedure.query(() => {
        resolverCalls += 1
        return 'pong'
      }),
    })
    const caller = createCallerFactory(router)({
      requestContext: createFixtureDemoRequestContext({
        locale: 'fr-FR',
        now: '2026-05-24T10:00:00.000Z',
        requestId: 'req-protected-test',
        surface: 'test',
      }),
    })

    await expect(caller.privatePing()).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    })
    expect(resolverCalls).toBe(0)
  })
})
