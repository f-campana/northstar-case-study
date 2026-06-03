/**
 * @vitest-environment jsdom
 */

import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RouteInteractionReporter } from './route-interaction-reporter'

const mockState = vi.hoisted(() => ({
  currentPathname: '/deals/northstar-energy/overview' as string | null,
  emitTelemetryEvent: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => mockState.currentPathname,
}))

vi.mock('./telemetry-transport', () => ({
  emitTelemetryEvent: mockState.emitTelemetryEvent,
}))

const reactActEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}

reactActEnvironment.IS_REACT_ACT_ENVIRONMENT = true

describe('RouteInteractionReporter', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
    mockState.currentPathname = '/deals/northstar-energy/overview'
    vi.clearAllMocks()
  })

  it('emits one privacy-safe route-view event per deal route navigation', () => {
    act(() => {
      root.render(createElement(RouteInteractionReporter))
    })

    expect(mockState.emitTelemetryEvent).toHaveBeenCalledTimes(1)
    expect(mockState.emitTelemetryEvent).toHaveBeenLastCalledWith(
      expect.objectContaining({
        metadata: {
          routeKind: 'deal',
          surface: 'app_router',
        },
        name: 'deal_route_viewed',
        route: '/deals/[dealId]/overview',
        type: 'route_interaction',
      }),
    )

    act(() => {
      root.render(createElement(RouteInteractionReporter))
    })

    expect(mockState.emitTelemetryEvent).toHaveBeenCalledTimes(1)

    mockState.currentPathname = '/deals/northstar-energy/commitments'

    act(() => {
      root.render(createElement(RouteInteractionReporter))
    })

    expect(mockState.emitTelemetryEvent).toHaveBeenCalledTimes(2)
    expect(mockState.emitTelemetryEvent).toHaveBeenLastCalledWith(
      expect.objectContaining({
        name: 'deal_route_viewed',
        route: '/deals/[dealId]/commitments',
        type: 'route_interaction',
      }),
    )
  })

  it('does not emit deal route-view telemetry for public routes', () => {
    mockState.currentPathname = '/'

    act(() => {
      root.render(createElement(RouteInteractionReporter))
    })

    expect(mockState.emitTelemetryEvent).not.toHaveBeenCalled()
  })
})
