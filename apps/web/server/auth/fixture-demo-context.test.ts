import { describe, expect, it } from 'vitest'

import { createFixtureDemoRequestContext } from './fixture-demo-context'

describe('createFixtureDemoRequestContext', () => {
  it('creates an explicit anonymous fixture-demo request context', () => {
    const context = createFixtureDemoRequestContext({
      locale: 'fr-FR',
      now: '2026-05-24T10:00:00.000Z',
      requestId: 'req-test',
      surface: 'test',
    })

    expect(context).toEqual({
      accessMode: { kind: 'fixture_demo' },
      locale: 'fr-FR',
      now: '2026-05-24T10:00:00.000Z',
      requestId: 'req-test',
      surface: 'test',
      tenant: { kind: 'none' },
      viewer: { kind: 'anonymous' },
    })
  })
})
