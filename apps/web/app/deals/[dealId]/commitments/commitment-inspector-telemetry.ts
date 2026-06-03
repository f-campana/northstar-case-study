import { createRouteInteractionTelemetryEvent } from '@/observability/telemetry-events'
import { emitTelemetryEvent } from '@/observability/telemetry-transport'

const commitmentsRoutePattern = '/deals/[dealId]/commitments'
const inspectorTelemetryMetadata = {
  routeKind: 'commitments',
  surface: 'commitment_inspector',
} as const

export const emitCommitmentInspectorOpened = () => {
  emitTelemetryEvent(
    createRouteInteractionTelemetryEvent({
      metadata: inspectorTelemetryMetadata,
      name: 'commitment_inspector_opened',
      route: commitmentsRoutePattern,
    }),
  )
}

export const emitCommitmentInspectorClosed = () => {
  emitTelemetryEvent(
    createRouteInteractionTelemetryEvent({
      metadata: inspectorTelemetryMetadata,
      name: 'commitment_inspector_closed',
      route: commitmentsRoutePattern,
    }),
  )
}
