import 'server-only'

import type {
  Brand,
  CapitalReconciliationInput,
  ClosingBlocker,
  DealLifecycleState,
  DocumentRequirement,
  EuroCents,
  InvestorOperationsRecord,
} from '@repo/domain'

import type {
  ActivityEventDTO,
  ClosingBlockerRouteHintDTO,
  DealAccessDTO,
  DealClosingModeDTO,
  DealVehicleDTO,
  DocumentGroupDTO,
  PendingCommitmentActionStateDTO,
  PendingCommitmentStatusDTO,
} from './operational-center-dto'
import { DealSlugSchema } from './operational-center-dto'

export type DealOperationalCenterSlug = Brand<string, 'DealSlug'>

export type DealOperationalCenterDealSource = {
  readonly id: string
  readonly slug: DealOperationalCenterSlug
  readonly name: string
  readonly companyName: string
  readonly stage: DealLifecycleState
  readonly closingMode: DealClosingModeDTO
  readonly currency: 'EUR'
  readonly vehicle: DealVehicleDTO
  readonly access: DealAccessDTO
  readonly targetCloseDate: string
  readonly lastUpdatedAt: string
}

export type DealOperationalCenterCapitalSource = CapitalReconciliationInput & {
  readonly entryFeesCents: EuroCents
  readonly spvFeeCents: EuroCents
  readonly netInvestableAmountCents: EuroCents
  readonly carryPercent: number
}

export type ClosingBlockerSource = ClosingBlocker & {
  readonly routeHint: ClosingBlockerRouteHintDTO
  readonly relatedInvestorIds: readonly string[]
  readonly relatedDocumentIds: readonly string[]
}

export type DocumentRequirementSource = DocumentRequirement & {
  readonly blocksClosing: boolean
  readonly relatedInvestorId?: string
  readonly groupId: string
  readonly dueDate?: string
  readonly lastActivityAt?: string
}

export type InvestorOperationSource = InvestorOperationsRecord & {
  readonly documentIds: readonly string[]
}

export type PendingCommitmentSource = {
  readonly id: string
  readonly investorName: string
  readonly investorEmail?: string
  readonly entityName: string
  readonly commitmentAmountCents: EuroCents
  readonly submittedAt: string
  readonly status: PendingCommitmentStatusDTO
  readonly action: PendingCommitmentActionStateDTO
}

export type DealOperationalCenterSource = {
  readonly generatedAt: string
  readonly deal: DealOperationalCenterDealSource
  readonly capital: DealOperationalCenterCapitalSource
  readonly blockers: readonly ClosingBlockerSource[]
  readonly pendingCommitments: readonly PendingCommitmentSource[]
  readonly investors: readonly InvestorOperationSource[]
  readonly documents: readonly DocumentRequirementSource[]
  readonly documentGroups: readonly DocumentGroupDTO[]
  readonly activity: readonly ActivityEventDTO[]
}

export const dealOperationalCenterSlugFromString = (value: string): DealOperationalCenterSlug =>
  DealSlugSchema.parse(value) as DealOperationalCenterSlug
