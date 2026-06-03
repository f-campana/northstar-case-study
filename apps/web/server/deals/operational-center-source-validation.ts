import 'server-only'

import { Result } from '@repo/core'
import {
  ClosingBlockerSchema,
  CommitmentLifecycleStateSchema,
  DealLifecycleStateSchema,
  DocumentRequirementSchema,
  type EuroCents,
  KybOperationalStatusSchema,
  KycOperationalStatusSchema,
  SignatureOperationalStatusSchema,
  serializeEuroCentsToNumber,
  WireOperationalStatusSchema,
} from '@repo/domain'
import type { ZodError } from 'zod'
import { z } from 'zod'

import type {
  ActivityEventDTO,
  DealOperationalCenterValidationErrorDTO,
} from './operational-center-dto'
import { DealSlugSchema, IsoDateTimeStringSchema } from './operational-center-dto'
import type { DealOperationalCenterSource } from './operational-center-source'

type SourceCollection = {
  readonly path: string
  readonly ids: readonly string[]
}

type SourceReferenceCandidate = {
  readonly path: string
  readonly target: string
  readonly targetIds: ReadonlySet<string>
  readonly value: string
}

const SourceIdSchema = z.string().min(1)
const SourceEmailSchema = z.email().optional()
const MaxSafeIntegerBigInt = BigInt(Number.MAX_SAFE_INTEGER)

const SourceEuroCentsSchema: z.ZodType<EuroCents> = z
  .bigint()
  .min(0n)
  .max(MaxSafeIntegerBigInt)
  .transform((value) => value as EuroCents)

const DealVehicleSourceSchema = z
  .object({
    jurisdiction: SourceIdSchema,
    name: SourceIdSchema,
    setupStatus: z.enum(['not_started', 'in_progress', 'ready', 'blocked']),
    type: z.enum(['luxembourg_scsp', 'french_sc', 'french_sas']),
  })
  .strict()

const DealAccessSourceSchema = z
  .object({
    pendingAccessRequestCount: z.number().int().nonnegative(),
    sharingMode: z.enum(['disabled', 'request_access', 'anyone_with_link']),
  })
  .strict()

const DealOperationalCenterDealSourceSchema = z
  .object({
    access: DealAccessSourceSchema,
    closingMode: z.enum(['standard', 'ongoing']),
    companyName: SourceIdSchema,
    currency: z.literal('EUR'),
    id: SourceIdSchema,
    lastUpdatedAt: IsoDateTimeStringSchema,
    name: SourceIdSchema,
    slug: DealSlugSchema,
    stage: DealLifecycleStateSchema,
    targetCloseDate: IsoDateTimeStringSchema,
    vehicle: DealVehicleSourceSchema,
  })
  .strict()

const DealOperationalCenterCapitalSourceSchema = z
  .object({
    carryPercent: z.number().finite().nonnegative(),
    committedAmountCents: SourceEuroCentsSchema,
    entryFeesCents: SourceEuroCentsSchema,
    matchedAmountCents: SourceEuroCentsSchema,
    netInvestableAmountCents: SourceEuroCentsSchema,
    receivedAmountCents: SourceEuroCentsSchema,
    signedAmountCents: SourceEuroCentsSchema,
    spvFeeCents: SourceEuroCentsSchema,
    targetAmountCents: SourceEuroCentsSchema,
  })
  .strict()

const ClosingBlockerSourceSchema = ClosingBlockerSchema.extend({
  relatedDocumentIds: z.array(SourceIdSchema),
  relatedInvestorIds: z.array(SourceIdSchema),
  routeHint: z.enum(['about', 'commitments', 'documents']),
}).strict()

const DocumentRequirementSourceSchema = DocumentRequirementSchema.extend({
  blocksClosing: z.boolean(),
  dueDate: IsoDateTimeStringSchema.optional(),
  groupId: SourceIdSchema,
  lastActivityAt: IsoDateTimeStringSchema.optional(),
  relatedInvestorId: SourceIdSchema.optional(),
}).strict()

const InvestorOperationSourceSchema = z
  .object({
    blockerIds: z.array(SourceIdSchema),
    commitmentAmountCents: SourceEuroCentsSchema,
    commitmentStatus: CommitmentLifecycleStateSchema,
    documentIds: z.array(SourceIdSchema),
    id: SourceIdSchema,
    investorEmail: SourceEmailSchema,
    investorName: SourceIdSchema,
    kybStatus: KybOperationalStatusSchema.optional(),
    kycStatus: KycOperationalStatusSchema,
    lastActivityAt: IsoDateTimeStringSchema.optional(),
    legalEntityName: SourceIdSchema.optional(),
    signatureStatus: SignatureOperationalStatusSchema,
    wireStatus: WireOperationalStatusSchema,
  })
  .strict()

const PendingCommitmentActionStateSourceSchema = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('available'),
    })
    .strict(),
  z
    .object({
      kind: z.literal('disabled'),
      reasonCode: z.literal('source_of_funds_upload'),
    })
    .strict(),
])

const PendingCommitmentSourceSchema = z
  .object({
    action: PendingCommitmentActionStateSourceSchema,
    commitmentAmountCents: SourceEuroCentsSchema,
    entityName: SourceIdSchema,
    id: SourceIdSchema,
    investorEmail: SourceEmailSchema,
    investorName: SourceIdSchema,
    status: z.enum(['submitted', 'under_review', 'needs_information']),
    submittedAt: IsoDateTimeStringSchema,
  })
  .strict()

const DocumentGroupSourceSchema = z
  .object({
    documentIds: z.array(SourceIdSchema),
    id: SourceIdSchema,
    label: SourceIdSchema,
    visibility: z.enum(['internal', 'investor_visible', 'protected']),
  })
  .strict()

const ActivityEventBaseSourceFields = {
  actorLabel: SourceIdSchema,
  id: SourceIdSchema,
  occurredAt: IsoDateTimeStringSchema,
  summary: SourceIdSchema,
} as const

const ActivityEventSourceSchema = z.discriminatedUnion('eventType', [
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('commitment_updated'),
      relatedInvestorId: SourceIdSchema,
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('document_uploaded'),
      relatedDocumentId: SourceIdSchema,
      relatedInvestorId: SourceIdSchema.optional(),
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('document_rejected'),
      relatedDocumentId: SourceIdSchema,
      relatedInvestorId: SourceIdSchema.optional(),
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('signature_sent'),
      relatedInvestorId: SourceIdSchema,
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('signature_completed'),
      relatedInvestorId: SourceIdSchema,
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('wire_flagged'),
      relatedBlockerId: SourceIdSchema,
      relatedInvestorId: SourceIdSchema,
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('wire_matched'),
      relatedInvestorId: SourceIdSchema,
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('blocker_created'),
      relatedBlockerId: SourceIdSchema,
      relatedDocumentId: SourceIdSchema.optional(),
      relatedInvestorId: SourceIdSchema.optional(),
    })
    .strict(),
  z
    .object({
      ...ActivityEventBaseSourceFields,
      eventType: z.literal('blocker_resolved'),
      relatedBlockerId: SourceIdSchema,
      relatedDocumentId: SourceIdSchema.optional(),
      relatedInvestorId: SourceIdSchema.optional(),
    })
    .strict(),
])

export const DealOperationalCenterSourceSchema = z
  .object({
    activity: z.array(ActivityEventSourceSchema),
    blockers: z.array(ClosingBlockerSourceSchema),
    capital: DealOperationalCenterCapitalSourceSchema,
    deal: DealOperationalCenterDealSourceSchema,
    documentGroups: z.array(DocumentGroupSourceSchema),
    documents: z.array(DocumentRequirementSourceSchema),
    generatedAt: IsoDateTimeStringSchema,
    investors: z.array(InvestorOperationSourceSchema),
    pendingCommitments: z.array(PendingCommitmentSourceSchema),
  })
  .strict()

export const validateDealOperationalCenterSource = (
  data: unknown,
): Result<DealOperationalCenterSource, DealOperationalCenterValidationErrorDTO> => {
  const schemaResult = DealOperationalCenterSourceSchema.safeParse(data)

  if (!schemaResult.success) {
    return Result.Error(mapSourceSchemaViolation(schemaResult.error))
  }

  const source = schemaResult.data as unknown as DealOperationalCenterSource
  const capitalError = validateSourceCapital(source)

  if (capitalError !== null) {
    return Result.Error(capitalError)
  }

  const duplicateError = findDuplicateSourceId(source)

  if (duplicateError !== null) {
    return Result.Error(duplicateError)
  }

  const referenceError = findDanglingSourceReference(source)

  if (referenceError !== null) {
    return Result.Error(referenceError)
  }

  return Result.Ok(source)
}

const mapSourceSchemaViolation = (error: ZodError): DealOperationalCenterValidationErrorDTO => {
  const issue = error.issues[0]
  const path = issue?.path.length ? issue.path.join('.') : 'root'

  if (isMoneyPath(path)) {
    return { _tag: 'InvalidMoney', path }
  }

  if (isDateTimePath(path)) {
    return { _tag: 'InvalidDateTime', path }
  }

  return {
    _tag: 'SchemaViolation',
    message: issue?.message ?? 'Invalid deal operational center source',
    path,
  }
}

const validateSourceCapital = (
  source: DealOperationalCenterSource,
): DealOperationalCenterValidationErrorDTO | null => {
  const serializedCommitted = serializeEuroCentsToNumber(source.capital.committedAmountCents)
  const serializedEntryFees = serializeEuroCentsToNumber(source.capital.entryFeesCents)
  const serializedSpvFee = serializeEuroCentsToNumber(source.capital.spvFeeCents)
  const serializedNetInvestable = serializeEuroCentsToNumber(
    source.capital.netInvestableAmountCents,
  )

  if (
    serializedCommitted.isError() ||
    serializedEntryFees.isError() ||
    serializedSpvFee.isError() ||
    serializedNetInvestable.isError()
  ) {
    return { _tag: 'InvalidMoney', path: 'capital' }
  }

  const economicsTotal =
    serializedEntryFees.value + serializedSpvFee.value + serializedNetInvestable.value

  if (serializedCommitted.value !== economicsTotal) {
    return {
      _tag: 'CapitalInvariantViolation',
      message:
        'source committedAmountCents must equal netInvestableAmountCents + entryFeesCents + spvFeeCents',
    }
  }

  return null
}

const findDuplicateSourceId = (
  source: DealOperationalCenterSource,
): DealOperationalCenterValidationErrorDTO | null => {
  for (const collection of getSourceCollections(source)) {
    const seen = new Set<string>()

    for (const [index, id] of collection.ids.entries()) {
      if (seen.has(id)) {
        return {
          _tag: 'SchemaViolation',
          message: `Duplicate source id "${id}" in ${collection.path}`,
          path: `${collection.path}[${index}].id`,
        }
      }

      seen.add(id)
    }
  }

  return null
}

const findDanglingSourceReference = (
  source: DealOperationalCenterSource,
): DealOperationalCenterValidationErrorDTO | null => {
  for (const candidate of getSourceReferenceCandidates(source)) {
    if (!candidate.targetIds.has(candidate.value)) {
      return {
        _tag: 'DanglingReference',
        path: candidate.path,
        target: candidate.target,
      }
    }
  }

  return null
}

const getSourceCollections = (source: DealOperationalCenterSource): readonly SourceCollection[] => [
  { ids: [source.deal.id], path: 'deal' },
  { ids: source.blockers.map((blocker) => blocker.id), path: 'blockers' },
  {
    ids: source.pendingCommitments.map((pendingCommitment) => pendingCommitment.id),
    path: 'pendingCommitments',
  },
  { ids: source.investors.map((investor) => investor.id), path: 'investors' },
  { ids: source.documents.map((document) => document.id), path: 'documents' },
  { ids: source.documentGroups.map((group) => group.id), path: 'documentGroups' },
  { ids: source.activity.map((activity) => activity.id), path: 'activity' },
]

const getSourceReferenceCandidates = (
  source: DealOperationalCenterSource,
): readonly SourceReferenceCandidate[] => {
  const investorIds = new Set(source.investors.map((investor) => investor.id))
  const blockerIds = new Set(source.blockers.map((blocker) => blocker.id))
  const documentIds = new Set(source.documents.map((document) => document.id))
  const groupIds = new Set(source.documentGroups.map((group) => group.id))

  return [
    ...source.investors.flatMap((investor) => [
      ...sourceReferenceCandidates(
        investor.blockerIds,
        blockerIds,
        `investors.${investor.id}.blockerIds`,
        'blockers',
      ),
      ...sourceReferenceCandidates(
        investor.documentIds,
        documentIds,
        `investors.${investor.id}.documentIds`,
        'documents',
      ),
    ]),
    ...source.blockers.flatMap((blocker) => [
      ...sourceReferenceCandidates(
        blocker.relatedInvestorIds,
        investorIds,
        `blockers.${blocker.id}.relatedInvestorIds`,
        'investors',
      ),
      ...sourceReferenceCandidates(
        blocker.relatedDocumentIds,
        documentIds,
        `blockers.${blocker.id}.relatedDocumentIds`,
        'documents',
      ),
    ]),
    ...source.documents.flatMap((document) => [
      sourceReferenceCandidate(
        document.groupId,
        groupIds,
        `documents.${document.id}.groupId`,
        'documentGroups',
      ),
      ...optionalSourceReferenceCandidate(
        document.relatedInvestorId,
        investorIds,
        `documents.${document.id}.relatedInvestorId`,
        'investors',
      ),
    ]),
    ...source.documentGroups.flatMap((group) =>
      sourceReferenceCandidates(
        group.documentIds,
        documentIds,
        `documentGroups.${group.id}.documentIds`,
        'documents',
      ),
    ),
    ...source.activity.flatMap((activity) => sourceActivityReferenceCandidates(activity, source)),
  ]
}

const sourceActivityReferenceCandidates = (
  activity: ActivityEventDTO,
  source: DealOperationalCenterSource,
): readonly SourceReferenceCandidate[] => {
  const investorIds = new Set(source.investors.map((investor) => investor.id))
  const blockerIds = new Set(source.blockers.map((blocker) => blocker.id))
  const documentIds = new Set(source.documents.map((document) => document.id))

  return [
    ...optionalSourceReferenceCandidate(
      'relatedInvestorId' in activity ? activity.relatedInvestorId : undefined,
      investorIds,
      `activity.${activity.id}.relatedInvestorId`,
      'investors',
    ),
    ...optionalSourceReferenceCandidate(
      'relatedDocumentId' in activity ? activity.relatedDocumentId : undefined,
      documentIds,
      `activity.${activity.id}.relatedDocumentId`,
      'documents',
    ),
    ...optionalSourceReferenceCandidate(
      'relatedBlockerId' in activity ? activity.relatedBlockerId : undefined,
      blockerIds,
      `activity.${activity.id}.relatedBlockerId`,
      'blockers',
    ),
  ]
}

const sourceReferenceCandidates = (
  values: readonly string[],
  targetIds: ReadonlySet<string>,
  path: string,
  target: string,
): readonly SourceReferenceCandidate[] =>
  values.map((value, index) => ({
    path: `${path}[${index}]`,
    target: `${target}.${value}`,
    targetIds,
    value,
  }))

const optionalSourceReferenceCandidate = (
  value: string | undefined,
  targetIds: ReadonlySet<string>,
  path: string,
  target: string,
): readonly SourceReferenceCandidate[] =>
  value === undefined ? [] : [sourceReferenceCandidate(value, targetIds, path, target)]

const sourceReferenceCandidate = (
  value: string,
  targetIds: ReadonlySet<string>,
  path: string,
  target: string,
): SourceReferenceCandidate => ({
  path,
  target: `${target}.${value}`,
  targetIds,
  value,
})

const isMoneyPath = (path: string): boolean => path.endsWith('Cents')

const isDateTimePath = (path: string): boolean =>
  path.endsWith('At') || path.endsWith('Date') || path === 'generatedAt'
