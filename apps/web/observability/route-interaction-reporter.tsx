'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { createRouteInteractionTelemetryEvent, sanitizeTelemetryRoute } from './telemetry-events'
import { emitTelemetryEvent } from './telemetry-transport'

export function RouteInteractionReporter() {
  const pathname = usePathname()
  const lastReportedPathnameRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    const currentPathname = pathname ?? '/'

    if (lastReportedPathnameRef.current === currentPathname) {
      return
    }

    lastReportedPathnameRef.current = currentPathname

    if (!isDealRoute(currentPathname)) {
      return
    }

    emitTelemetryEvent(
      createRouteInteractionTelemetryEvent({
        metadata: {
          routeKind: 'deal',
          surface: 'app_router',
        },
        name: 'deal_route_viewed',
        route: currentPathname,
      }),
    )
  }, [pathname])

  return null
}

const isDealRoute = (route: string): boolean => sanitizeTelemetryRoute(route).startsWith('/deals')
