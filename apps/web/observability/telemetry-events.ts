export type WebVitalName = 'CLS' | 'FCP' | 'FID' | 'INP' | 'LCP' | 'TTFB'

export type WebVitalRating = 'good' | 'needs-improvement' | 'poor'

export type TelemetryMetadataValue = string | number | boolean

export type TelemetryMetadata = Readonly<Record<string, TelemetryMetadataValue>>

export type TelemetryCorrelation = {
  readonly environment: string
  readonly release: string
}

export type WebVitalTelemetryEvent = {
  readonly type: 'web_vital'
  readonly name: WebVitalName
  readonly value: number
  readonly rating?: WebVitalRating
  readonly id?: string
  readonly navigationType?: string
  readonly route: string
  readonly timestamp: string
} & TelemetryCorrelation

export type RouteInteractionTelemetryEvent = {
  readonly type: 'route_interaction'
  readonly name: 'commitment_inspector_opened' | 'commitment_inspector_closed' | 'deal_route_viewed'
  readonly route: string
  readonly timestamp: string
  readonly metadata?: TelemetryMetadata
} & TelemetryCorrelation

export type RuntimeErrorTelemetrySource =
  | 'root_error_boundary'
  | 'deal_error_boundary'
  | 'global_error_boundary'

export type RuntimeErrorTelemetryEvent = {
  readonly type: 'runtime_error'
  readonly source: RuntimeErrorTelemetrySource
  readonly route: string
  readonly timestamp: string
  readonly digest?: string
  readonly errorName?: string
} & TelemetryCorrelation

export type TelemetryEvent =
  | WebVitalTelemetryEvent
  | RouteInteractionTelemetryEvent
  | RuntimeErrorTelemetryEvent

type RouteInteractionTelemetryEventInput = {
  readonly name: RouteInteractionTelemetryEvent['name']
  readonly route: string
  readonly timestamp?: string
  readonly metadata?: TelemetryMetadata
}

type RuntimeErrorTelemetryEventInput = {
  readonly source: RuntimeErrorTelemetrySource
  readonly route: string
  readonly timestamp?: string
  readonly digest?: string | undefined
  readonly errorName?: string | undefined
}

const knownDealRouteSegments = new Set(['about', 'commitments', 'documents', 'overview'])
const webVitalNames = new Set<WebVitalName>(['CLS', 'FCP', 'FID', 'INP', 'LCP', 'TTFB'])
const webVitalRatings = new Set<WebVitalRating>(['good', 'needs-improvement', 'poor'])
const routeInteractionNames = new Set<RouteInteractionTelemetryEvent['name']>([
  'commitment_inspector_opened',
  'commitment_inspector_closed',
  'deal_route_viewed',
])
const runtimeErrorSources = new Set<RuntimeErrorTelemetrySource>([
  'root_error_boundary',
  'deal_error_boundary',
  'global_error_boundary',
])
const emailLikeValuePattern = /\b[^\s@]+@[^\s@]+\.[^\s@]+\b/
const maxTelemetryStringLength = 120

const routeInteractionMetadataAllowlist = {
  commitment_inspector_closed: {
    routeKind: new Set(['commitments']),
    safeCount: 'finiteNumber',
    surface: new Set(['commitment_inspector']),
  },
  commitment_inspector_opened: {
    routeKind: new Set(['commitments']),
    safeCount: 'finiteNumber',
    surface: new Set(['commitment_inspector']),
  },
  deal_route_viewed: {
    routeKind: new Set(['deal']),
    surface: new Set(['app_router']),
  },
} as const satisfies Record<
  RouteInteractionTelemetryEvent['name'],
  Readonly<Record<string, ReadonlySet<string> | 'finiteNumber'>>
>

type UnknownRecord = Record<string, unknown>

export const getTelemetryCorrelation = (
  candidate: { readonly environment?: unknown; readonly release?: unknown } = {},
): TelemetryCorrelation => ({
  environment: sanitizeTelemetryString(candidate.environment) ?? getDefaultTelemetryEnvironment(),
  release: sanitizeTelemetryString(candidate.release) ?? getDefaultTelemetryRelease(),
})

export const sanitizeTelemetryRoute = (route: string | null | undefined): string => {
  const pathname = parsePathname(route)
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 0) {
    return '/'
  }

  if (segments[0] !== 'deals') {
    return '/[route]'
  }

  if (segments.length === 1) {
    return '/deals'
  }

  if (segments.length === 2) {
    return '/deals/[dealId]'
  }

  const routeSegment = segments[2] ?? ''

  if (knownDealRouteSegments.has(routeSegment)) {
    return `/deals/[dealId]/${routeSegment}`
  }

  return '/deals/[dealId]/[segment]'
}

export const sanitizeTelemetryMetadata = (
  name: RouteInteractionTelemetryEvent['name'],
  metadata: unknown,
): TelemetryMetadata | undefined => {
  if (!isRecord(metadata)) {
    return undefined
  }

  const allowedMetadata = routeInteractionMetadataAllowlist[name]
  const safeEntries: Array<readonly [string, TelemetryMetadataValue]> = []

  for (const [key, allowedValue] of Object.entries(allowedMetadata)) {
    const value = metadata[key]

    if (allowedValue === 'finiteNumber') {
      if (typeof value === 'number' && Number.isFinite(value)) {
        safeEntries.push([key, value])
      }

      continue
    }

    if (typeof value === 'string' && allowedValue.has(value)) {
      safeEntries.push([key, value])
    }
  }

  if (safeEntries.length === 0) {
    return undefined
  }

  return Object.fromEntries(safeEntries)
}

export const createRouteInteractionTelemetryEvent = ({
  name,
  route,
  timestamp = new Date().toISOString(),
  metadata,
}: RouteInteractionTelemetryEventInput): RouteInteractionTelemetryEvent => {
  const safeMetadata = sanitizeTelemetryMetadata(name, metadata)

  return {
    type: 'route_interaction',
    name,
    ...getTelemetryCorrelation(),
    route: sanitizeTelemetryRoute(route),
    timestamp,
    ...(safeMetadata ? { metadata: safeMetadata } : {}),
  }
}

export const createRuntimeErrorTelemetryEvent = ({
  source,
  route,
  timestamp = new Date().toISOString(),
  digest,
  errorName,
}: RuntimeErrorTelemetryEventInput): RuntimeErrorTelemetryEvent => {
  const safeDigest = sanitizeTelemetryString(digest)
  const safeErrorName = sanitizeTelemetryString(errorName)

  return {
    type: 'runtime_error',
    source,
    ...getTelemetryCorrelation(),
    route: sanitizeTelemetryRoute(route),
    timestamp,
    ...(safeDigest ? { digest: safeDigest } : {}),
    ...(safeErrorName ? { errorName: safeErrorName } : {}),
  }
}

export const sanitizeTelemetryEvent = (event: unknown): TelemetryEvent | null => {
  if (!isRecord(event)) {
    return null
  }

  if (event.type === 'web_vital') {
    return sanitizeWebVitalTelemetryEvent(event)
  }

  if (event.type === 'route_interaction') {
    return sanitizeRouteInteractionTelemetryEvent(event)
  }

  if (event.type === 'runtime_error') {
    return sanitizeRuntimeErrorTelemetryEvent(event)
  }

  return null
}

export const isWebVitalName = (name: unknown): name is WebVitalName =>
  typeof name === 'string' && webVitalNames.has(name as WebVitalName)

export const isWebVitalRating = (rating: unknown): rating is WebVitalRating =>
  typeof rating === 'string' && webVitalRatings.has(rating as WebVitalRating)

const parsePathname = (route: string | null | undefined): string => {
  const trimmedRoute = route?.trim()

  if (!trimmedRoute) {
    return '/'
  }

  try {
    return new URL(trimmedRoute, 'https://telemetry.local').pathname
  } catch {
    return '/'
  }
}

const sanitizeWebVitalTelemetryEvent = (event: UnknownRecord): WebVitalTelemetryEvent | null => {
  if (
    !isWebVitalName(event.name) ||
    typeof event.value !== 'number' ||
    !Number.isFinite(event.value) ||
    typeof event.route !== 'string'
  ) {
    return null
  }

  const timestamp = sanitizeTelemetryTimestamp(event.timestamp)

  if (!timestamp) {
    return null
  }

  const id = sanitizeTelemetryString(event.id)
  const navigationType = sanitizeTelemetryString(event.navigationType)

  return {
    type: 'web_vital',
    name: event.name,
    ...getTelemetryCorrelation(event),
    value: event.value,
    ...(isWebVitalRating(event.rating) ? { rating: event.rating } : {}),
    ...(id ? { id } : {}),
    ...(navigationType ? { navigationType } : {}),
    route: sanitizeTelemetryRoute(event.route),
    timestamp,
  }
}

const sanitizeRouteInteractionTelemetryEvent = (
  event: UnknownRecord,
): RouteInteractionTelemetryEvent | null => {
  if (
    typeof event.name !== 'string' ||
    !routeInteractionNames.has(event.name as RouteInteractionTelemetryEvent['name']) ||
    typeof event.route !== 'string'
  ) {
    return null
  }

  const timestamp = sanitizeTelemetryTimestamp(event.timestamp)

  if (!timestamp) {
    return null
  }

  const metadata = sanitizeTelemetryMetadata(
    event.name as RouteInteractionTelemetryEvent['name'],
    event.metadata,
  )

  return {
    type: 'route_interaction',
    name: event.name as RouteInteractionTelemetryEvent['name'],
    ...getTelemetryCorrelation(event),
    route: sanitizeTelemetryRoute(event.route),
    timestamp,
    ...(metadata ? { metadata } : {}),
  }
}

const sanitizeRuntimeErrorTelemetryEvent = (
  event: UnknownRecord,
): RuntimeErrorTelemetryEvent | null => {
  if (
    typeof event.source !== 'string' ||
    !runtimeErrorSources.has(event.source as RuntimeErrorTelemetrySource) ||
    typeof event.route !== 'string'
  ) {
    return null
  }

  const timestamp = sanitizeTelemetryTimestamp(event.timestamp)

  if (!timestamp) {
    return null
  }

  const digest = sanitizeTelemetryString(event.digest)
  const errorName = sanitizeTelemetryString(event.errorName)

  return {
    type: 'runtime_error',
    source: event.source as RuntimeErrorTelemetrySource,
    ...getTelemetryCorrelation(event),
    route: sanitizeTelemetryRoute(event.route),
    timestamp,
    ...(digest ? { digest } : {}),
    ...(errorName ? { errorName } : {}),
  }
}

const sanitizeTelemetryTimestamp = (timestamp: unknown): string | null => {
  if (typeof timestamp !== 'string') {
    return null
  }

  const parsedTimestamp = new Date(timestamp)

  if (!Number.isFinite(parsedTimestamp.getTime())) {
    return null
  }

  return parsedTimestamp.toISOString()
}

const sanitizeTelemetryString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined
  }

  const trimmedValue = value.trim()

  if (
    trimmedValue.length === 0 ||
    trimmedValue.length > maxTelemetryStringLength ||
    emailLikeValuePattern.test(trimmedValue)
  ) {
    return undefined
  }

  return trimmedValue
}

const getDefaultTelemetryRelease = (): string =>
  sanitizeTelemetryString(
    process.env.NEXT_PUBLIC_APP_RELEASE ??
      process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ??
      process.env.VERCEL_GIT_COMMIT_SHA ??
      process.env.APP_RELEASE ??
      process.env.npm_package_version,
  ) ?? 'local'

const getDefaultTelemetryEnvironment = (): string =>
  sanitizeTelemetryString(
    process.env.NEXT_PUBLIC_APP_ENV ??
      process.env.NEXT_PUBLIC_VERCEL_ENV ??
      process.env.VERCEL_ENV ??
      process.env.APP_ENV ??
      process.env.NODE_ENV,
  ) ?? 'unknown'

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
