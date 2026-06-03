import { describe, expect, it } from 'vitest'

import { dynamic, fetchCache, GET } from './route'

describe('tRPC route handler', () => {
  it('declares a private dynamic route posture', () => {
    expect(dynamic).toBe('force-dynamic')
    expect(fetchCache).toBe('force-no-store')
  })

  it('serves the deal operational center over the HTTP fetch boundary', async () => {
    const input = encodeURIComponent(JSON.stringify({ dealId: 'northstar-energy' }))
    const response = await GET(
      new Request(`http://127.0.0.1:3000/api/trpc/deal.getOperationalCenter?input=${input}`, {
        method: 'GET',
      }),
    )

    const body = (await response.json()) as {
      readonly result?: {
        readonly data?: {
          readonly _tag?: string
          readonly data?: {
            readonly deal?: {
              readonly slug?: string
            }
          }
        }
      }
    }

    expect(response.status, JSON.stringify(body)).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe(
      'private, no-store, no-cache, must-revalidate',
    )
    expect(body.result?.data?._tag).toBe('Ok')
    expect(body.result?.data?.data?.deal?.slug).toBe('northstar-energy')
  })
})
