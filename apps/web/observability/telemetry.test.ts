import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  createRouteInteractionTelemetryEvent,
  createRuntimeErrorTelemetryEvent,
  getTelemetryCorrelation,
  sanitizeTelemetryEvent,
  sanitizeTelemetryRoute,
  type TelemetryEvent,
} from './telemetry-events'
import {
  createBrowserTelemetryTransport,
  createConsoleTelemetryTransport,
} from './telemetry-transport'
import { mapWebVitalMetricToTelemetryEvent } from './web-vitals'

const timestamp = '2026-05-19T12:00:00.000Z'
const telemetryCorrelation = getTelemetryCorrelation()

describe('frontend telemetry event shaping', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('maps a Web Vitals metric to a privacy-safe telemetry event', () => {
    expect(
      mapWebVitalMetricToTelemetryEvent(
        {
          id: 'v4-123',
          name: 'LCP',
          navigationType: 'navigate',
          rating: 'needs-improvement',
          value: 2450,
        },
        '/deals/northstar-energy/overview?investorEmail=closing@example.com',
        timestamp,
      ),
    ).toEqual({
      ...telemetryCorrelation,
      id: 'v4-123',
      name: 'LCP',
      navigationType: 'navigate',
      rating: 'needs-improvement',
      route: '/deals/[dealId]/overview',
      timestamp,
      type: 'web_vital',
      value: 2450,
    })
  })

  it('ignores unexpected Web Vitals metric names and invalid values', () => {
    expect(
      mapWebVitalMetricToTelemetryEvent(
        {
          name: 'CUSTOM_METRIC',
          value: 1,
        },
        '/',
        timestamp,
      ),
    ).toBeNull()
    expect(
      mapWebVitalMetricToTelemetryEvent(
        {
          name: 'CLS',
          value: Number.NaN,
        },
        '/',
        timestamp,
      ),
    ).toBeNull()
  })

  it('adds sanitized environment and release correlation to telemetry events', () => {
    vi.stubEnv('NEXT_PUBLIC_APP_ENV', 'preview')
    vi.stubEnv('NEXT_PUBLIC_APP_RELEASE', 'release-2026.05.20')

    expect(
      mapWebVitalMetricToTelemetryEvent(
        {
          name: 'INP',
          value: 120,
        },
        '/deals/northstar-energy/commitments',
        timestamp,
      ),
    ).toEqual({
      environment: 'preview',
      name: 'INP',
      release: 'release-2026.05.20',
      route: '/deals/[dealId]/commitments',
      timestamp,
      type: 'web_vital',
      value: 120,
    })
  })

  it('sanitizes route paths to stable route patterns', () => {
    expect(sanitizeTelemetryRoute('/')).toBe('/')
    expect(sanitizeTelemetryRoute('/deals/northstar-energy')).toBe('/deals/[dealId]')
    expect(sanitizeTelemetryRoute('/deals/northstar-energy/commitments')).toBe(
      '/deals/[dealId]/commitments',
    )
    expect(sanitizeTelemetryRoute('/deals/northstar-energy/private-note')).toBe(
      '/deals/[dealId]/[segment]',
    )
    expect(sanitizeTelemetryRoute('/investors/closing@example.com')).toBe('/[route]')
  })

  it('does not emit console telemetry when disabled', () => {
    const calls: Array<[string, TelemetryEvent]> = []
    const transport = createConsoleTelemetryTransport({
      enabled: false,
      logger: (message, event) => calls.push([message, event]),
    })

    transport(sampleWebVitalEvent)

    expect(calls).toEqual([])
  })

  it('emits console telemetry only when enabled', () => {
    const calls: Array<[string, TelemetryEvent]> = []
    const transport = createConsoleTelemetryTransport({
      enabled: true,
      logger: (message, event) => calls.push([message, event]),
    })

    transport(sampleWebVitalEvent)

    expect(calls).toEqual([['[northstar:telemetry]', sampleWebVitalEvent]])
  })

  it('drops sensitive route interaction metadata before transport', () => {
    const event = createRouteInteractionTelemetryEvent({
      metadata: {
        description: 'Raw operational blocker description',
        documentLabel: 'Demo Alpha UBO declaration',
        investorEmail: 'closing@demo-alpha.example',
        investorName: 'Demo Alpha Vehicle',
        legalEntityName: 'Demo Alpha Vehicle LP',
        rawDealId: 'northstar-energy',
        routeKind: 'commitments',
        safeCount: 2,
        surface: 'commitment_inspector',
        valueWithEmail: 'closing@demo-alpha.example',
      },
      name: 'commitment_inspector_opened',
      route: '/deals/northstar-energy/commitments',
      timestamp,
    })

    expect(event).toEqual({
      ...telemetryCorrelation,
      metadata: {
        routeKind: 'commitments',
        safeCount: 2,
        surface: 'commitment_inspector',
      },
      name: 'commitment_inspector_opened',
      route: '/deals/[dealId]/commitments',
      timestamp,
      type: 'route_interaction',
    })
    expect(JSON.stringify(event)).not.toContain('closing@demo-alpha.example')
    expect(JSON.stringify(event)).not.toContain('Demo Alpha Vehicle')
    expect(JSON.stringify(event)).not.toContain('northstar-energy')
    expect(JSON.stringify(event)).not.toContain('Raw operational blocker description')
  })

  it('drops unallowlisted route metadata keys even when values look safe', () => {
    const event = createRouteInteractionTelemetryEvent({
      metadata: {
        amountCents: 125000000,
        blockerText: 'Wire evidence is missing',
        documentId: 'doc-demo-alpha-ubo',
        investorId: 'inv-demo-alpha',
        rawDealId: 'northstar-energy',
        routeKind: 'commitments',
        safeCount: 1,
        surface: 'commitment_inspector',
      },
      name: 'commitment_inspector_opened',
      route: '/deals/northstar-energy/commitments',
      timestamp,
    })

    expect(event).toEqual({
      ...telemetryCorrelation,
      metadata: {
        routeKind: 'commitments',
        safeCount: 1,
        surface: 'commitment_inspector',
      },
      name: 'commitment_inspector_opened',
      route: '/deals/[dealId]/commitments',
      timestamp,
      type: 'route_interaction',
    })
    expect(JSON.stringify(event)).not.toContain('125000000')
    expect(JSON.stringify(event)).not.toContain('doc-demo-alpha-ubo')
    expect(JSON.stringify(event)).not.toContain('inv-demo-alpha')
    expect(JSON.stringify(event)).not.toContain('northstar-energy')
    expect(JSON.stringify(event)).not.toContain('Wire evidence is missing')
  })

  it('sanitizes unknown telemetry events to known privacy-safe fields', () => {
    expect(
      sanitizeTelemetryEvent({
        metadata: {
          legalEntityName: 'Demo Alpha Vehicle LP',
          routeKind: 'commitments',
          rawDealId: 'northstar-energy',
          safeCount: 2,
          amountCents: 125000000,
          documentId: 'doc-demo-alpha-ubo',
          investorId: 'inv-demo-alpha',
          unsafeNested: {
            raw: 'not logged',
          },
        },
        name: 'commitment_inspector_opened',
        rawDealId: 'northstar-energy',
        route: '/deals/northstar-energy/commitments?investorEmail=closing@example.com',
        timestamp,
        type: 'route_interaction',
      }),
    ).toEqual({
      ...telemetryCorrelation,
      metadata: {
        routeKind: 'commitments',
        safeCount: 2,
      },
      name: 'commitment_inspector_opened',
      route: '/deals/[dealId]/commitments',
      timestamp,
      type: 'route_interaction',
    })
  })

  it('creates runtime error telemetry without raw messages or dynamic route data', () => {
    const event = createRuntimeErrorTelemetryEvent({
      digest: 'NEXT_DIGEST_123',
      errorName: 'TypeError',
      route: '/deals/northstar-energy/commitments?investorEmail=closing@example.com',
      source: 'deal_error_boundary',
      timestamp,
    })

    expect(event).toEqual({
      ...telemetryCorrelation,
      digest: 'NEXT_DIGEST_123',
      errorName: 'TypeError',
      route: '/deals/[dealId]/commitments',
      source: 'deal_error_boundary',
      timestamp,
      type: 'runtime_error',
    })
    expect(JSON.stringify(event)).not.toContain('northstar-energy')
    expect(JSON.stringify(event)).not.toContain('closing@example.com')
  })

  it('sanitizes posted runtime error telemetry to the allowed shape', () => {
    expect(
      sanitizeTelemetryEvent({
        digest: 'NEXT_DIGEST_123',
        errorName: 'TypeError',
        message: 'Investor closing@example.com failed to load',
        route: '/deals/northstar-energy/private-note',
        source: 'deal_error_boundary',
        stack: 'not logged',
        timestamp,
        type: 'runtime_error',
      }),
    ).toEqual({
      ...telemetryCorrelation,
      digest: 'NEXT_DIGEST_123',
      errorName: 'TypeError',
      route: '/deals/[dealId]/[segment]',
      source: 'deal_error_boundary',
      timestamp,
      type: 'runtime_error',
    })
  })

  it('allows global runtime error telemetry sources', () => {
    expect(
      createRuntimeErrorTelemetryEvent({
        errorName: 'ReferenceError',
        route: '/deals/northstar-energy/overview?investorEmail=closing@example.com',
        source: 'global_error_boundary',
        timestamp,
      }),
    ).toEqual({
      ...telemetryCorrelation,
      errorName: 'ReferenceError',
      route: '/deals/[dealId]/overview',
      source: 'global_error_boundary',
      timestamp,
      type: 'runtime_error',
    })
  })

  it('keeps browser telemetry no-op in production until a real sink is chosen', () => {
    vi.stubEnv('NODE_ENV', 'production')

    const logger = vi.fn()
    const transport = createBrowserTelemetryTransport({
      logger,
    })

    transport(sampleWebVitalEvent)

    expect(logger).not.toHaveBeenCalled()
  })
})

const sampleWebVitalEvent = {
  ...telemetryCorrelation,
  name: 'CLS',
  route: '/deals/[dealId]/overview',
  timestamp,
  type: 'web_vital',
  value: 0.02,
} satisfies TelemetryEvent
