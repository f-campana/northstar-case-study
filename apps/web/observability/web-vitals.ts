import {
  getTelemetryCorrelation,
  isWebVitalName,
  isWebVitalRating,
  sanitizeTelemetryRoute,
  type WebVitalTelemetryEvent,
} from './telemetry-events'

export type WebVitalsMetricInput = {
  readonly name: string
  readonly value: number
  readonly rating?: string
  readonly id?: string
  readonly navigationType?: string
}

export const mapWebVitalMetricToTelemetryEvent = (
  metric: WebVitalsMetricInput,
  route: string,
  timestamp = new Date().toISOString(),
): WebVitalTelemetryEvent | null => {
  if (!isWebVitalName(metric.name) || !Number.isFinite(metric.value)) {
    return null
  }

  return {
    type: 'web_vital',
    name: metric.name,
    ...getTelemetryCorrelation(),
    value: metric.value,
    ...(isWebVitalRating(metric.rating) ? { rating: metric.rating } : {}),
    ...(metric.id ? { id: metric.id } : {}),
    ...(metric.navigationType ? { navigationType: metric.navigationType } : {}),
    route: sanitizeTelemetryRoute(route),
    timestamp,
  }
}
