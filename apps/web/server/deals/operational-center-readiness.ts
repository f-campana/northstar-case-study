import type {
  CapitalReconciliationSummary,
  ClosingBlockerType,
  DocumentRequirementStatus,
  KycOperationalStatus,
  SignatureOperationalStatus,
  WireOperationalStatus,
} from '@repo/domain'
import type { OperationalCenterCopy } from './operational-center-copy'
import type {
  ClosingReadinessDTO,
  ReadinessDimensionDTO,
  ReadinessDimensionStateDTO,
} from './operational-center-dto'
import type {
  ClosingBlockerSource,
  DealOperationalCenterDealSource,
  DocumentRequirementSource,
  InvestorOperationSource,
} from './operational-center-source'

export const deriveClosingReadiness = ({
  blockers,
  capital,
  documents,
  investors,
  summary,
  vehicle,
  copy,
}: {
  readonly summary: { readonly state: ClosingReadinessDTO['state'] }
  readonly blockers: readonly ClosingBlockerSource[]
  readonly investors: readonly InvestorOperationSource[]
  readonly documents: readonly DocumentRequirementSource[]
  readonly capital: CapitalReconciliationSummary
  readonly vehicle: DealOperationalCenterDealSource['vehicle']
  readonly copy: OperationalCenterCopy
}): ClosingReadinessDTO => {
  const dimensions = [
    mapDimension({
      blockers,
      id: 'investor_identity',
      label: copy.labels.readinessDimensions.investor_identity,
      sourceState: getInvestorIdentitySourceState(investors),
      types: ['kyc', 'kyb', 'compliance'],
    }),
    mapDimension({
      blockers,
      id: 'signatures',
      label: copy.labels.readinessDimensions.signatures,
      sourceState: getSignatureSourceState(investors),
      types: ['signature'],
    }),
    mapDimension({
      blockers,
      id: 'wires',
      label: copy.labels.readinessDimensions.wires,
      sourceState: getWireSourceState(investors),
      types: ['wire'],
    }),
    mapDimension({
      blockers,
      id: 'documents',
      label: copy.labels.readinessDimensions.documents,
      sourceState: getDocumentSourceState(documents),
      types: ['document'],
    }),
    mapDimension({
      blockers,
      id: 'capital_reconciliation',
      label: copy.labels.readinessDimensions.capital_reconciliation,
      sourceState: getCapitalSourceState(capital),
      types: ['reconciliation', 'allocation'],
    }),
    mapDimension({
      blockers,
      id: 'vehicle_setup',
      label: copy.labels.readinessDimensions.vehicle_setup,
      sourceState: getVehicleSourceState(vehicle.setupStatus),
      types: ['deadline'],
    }),
  ] as const satisfies readonly ReadinessDimensionDTO[]
  const state = combineReadinessStates([
    summary.state,
    ...dimensions.map((dimension) => dimension.state),
  ])

  return {
    dimensions,
    state,
  }
}

export const deriveInvestorReadinessState = (
  investor: InvestorOperationSource,
  investorBlockers: readonly ClosingBlockerSource[],
): ReadinessDimensionStateDTO =>
  combineReadinessStates([
    getSingleInvestorIdentitySourceState(investor),
    sourceStateFromStatuses([investor.signatureStatus], SIGNATURE_STATUS_READINESS),
    sourceStateFromStatuses([investor.wireStatus], WIRE_STATUS_READINESS),
    readinessStateFromBlockers(investorBlockers),
  ])

const mapDimension = ({
  blockers,
  id,
  label,
  sourceState,
  types,
}: {
  readonly id: ReadinessDimensionDTO['id']
  readonly label: string
  readonly sourceState: ReadinessDimensionStateDTO
  readonly types: readonly ClosingBlockerType[]
  readonly blockers: readonly ClosingBlockerSource[]
}): ReadinessDimensionDTO => {
  const relevant = blockers.filter((blocker) => !blocker.resolved && types.includes(blocker.type))

  return {
    blockerCount: relevant.length,
    id,
    label,
    state: combineReadinessStates([sourceState, readinessStateFromBlockers(relevant)]),
  }
}

const readinessStateFromBlockers = (
  blockers: readonly ClosingBlockerSource[],
): ReadinessDimensionStateDTO =>
  combineReadinessStates(blockers.map((blocker) => BLOCKER_SEVERITY_READINESS[blocker.severity]))

const combineReadinessStates = (
  states: readonly ReadinessDimensionStateDTO[],
): ReadinessDimensionStateDTO => {
  if (states.some((state) => state === 'blocked')) {
    return 'blocked'
  }

  if (states.some((state) => state === 'attention')) {
    return 'attention'
  }

  if (states.some((state) => state === 'not_started')) {
    return 'not_started'
  }

  return 'ready'
}

const IDENTITY_STATUS_READINESS = {
  approved: 'ready',
  blocked: 'blocked',
  expired: 'blocked',
  in_progress: 'attention',
  not_started: 'attention',
  pending_review: 'attention',
  rejected: 'blocked',
} as const satisfies Record<KycOperationalStatus, ReadinessDimensionStateDTO>

const SIGNATURE_STATUS_READINESS = {
  completed: 'ready',
  declined: 'blocked',
  expired: 'blocked',
  failed: 'blocked',
  not_sent: 'attention',
  part_signed: 'attention',
  prepared: 'attention',
  sent: 'attention',
  viewed: 'attention',
} as const satisfies Record<SignatureOperationalStatus, ReadinessDimensionStateDTO>

const WIRE_STATUS_READINESS = {
  failed: 'blocked',
  instructions_sent: 'attention',
  matched: 'attention',
  not_requested: 'attention',
  partially_matched: 'attention',
  pending: 'attention',
  received: 'attention',
  reconciled: 'ready',
  returned: 'blocked',
  under_review: 'attention',
  unmatched: 'attention',
} as const satisfies Record<WireOperationalStatus, ReadinessDimensionStateDTO>

const DOCUMENT_STATUS_READINESS = {
  approved: 'ready',
  expired: 'blocked',
  missing: 'blocked',
  rejected: 'blocked',
  under_review: 'attention',
  uploaded: 'attention',
} as const satisfies Record<DocumentRequirementStatus, ReadinessDimensionStateDTO>

const BLOCKER_SEVERITY_READINESS = {
  critical: 'blocked',
  info: 'attention',
  warning: 'attention',
} as const satisfies Record<ClosingBlockerSource['severity'], ReadinessDimensionStateDTO>

const VEHICLE_SETUP_STATUS_READINESS = {
  blocked: 'blocked',
  in_progress: 'attention',
  not_started: 'attention',
  ready: 'ready',
} as const satisfies Record<
  DealOperationalCenterDealSource['vehicle']['setupStatus'],
  ReadinessDimensionStateDTO
>

const getInvestorIdentitySourceState = (
  investors: readonly InvestorOperationSource[],
): ReadinessDimensionStateDTO => {
  if (investors.length === 0) {
    return 'not_started'
  }

  return combineReadinessStates(investors.map(getSingleInvestorIdentitySourceState))
}

const getSingleInvestorIdentitySourceState = (
  investor: InvestorOperationSource,
): ReadinessDimensionStateDTO => {
  const statuses: KycOperationalStatus[] = [investor.kycStatus]

  if (investor.kybStatus !== undefined) {
    statuses.push(investor.kybStatus)
  } else if (investor.legalEntityName !== undefined) {
    return 'attention'
  }

  return sourceStateFromStatuses(statuses, IDENTITY_STATUS_READINESS)
}

const getSignatureSourceState = (
  investors: readonly InvestorOperationSource[],
): ReadinessDimensionStateDTO =>
  sourceStateFromStatuses(
    investors.map((investor) => investor.signatureStatus),
    SIGNATURE_STATUS_READINESS,
  )

const getWireSourceState = (
  investors: readonly InvestorOperationSource[],
): ReadinessDimensionStateDTO =>
  sourceStateFromStatuses(
    investors.map((investor) => investor.wireStatus),
    WIRE_STATUS_READINESS,
  )

const getDocumentSourceState = (
  documents: readonly DocumentRequirementSource[],
): ReadinessDimensionStateDTO =>
  sourceStateFromStatuses(
    documents.filter((document) => document.required).map((document) => document.status),
    DOCUMENT_STATUS_READINESS,
  )

const getCapitalSourceState = (
  capital: CapitalReconciliationSummary,
): ReadinessDimensionStateDTO =>
  capital.hasUnmatchedFunds || capital.isOverTarget ? 'attention' : 'ready'

const getVehicleSourceState = (
  setupStatus: DealOperationalCenterDealSource['vehicle']['setupStatus'],
): ReadinessDimensionStateDTO => VEHICLE_SETUP_STATUS_READINESS[setupStatus]

const sourceStateFromStatuses = <Status extends string>(
  statuses: readonly Status[],
  readinessByStatus: Record<Status, ReadinessDimensionStateDTO>,
): ReadinessDimensionStateDTO => {
  if (statuses.length === 0) {
    return 'not_started'
  }

  return combineReadinessStates(statuses.map((status) => readinessByStatus[status]))
}
