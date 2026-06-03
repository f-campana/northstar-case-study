import 'server-only'

import { Result } from '@repo/core'
import { fromZod } from '@repo/core/adapters/zod'
import { summarizeCapitalReconciliation, summarizeClosingReadiness } from '@repo/domain'
import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { AppRequestContext } from '@/server/auth/request-context'

import { type AccessError, type DealReadPolicy, fixtureDemoDealReadPolicy } from '../auth/policy'
import { mapBlocker } from './operational-center-blocker-mapper'
import { mapCapital, mapCapitalReconciliationError } from './operational-center-capital-mapper'
import { getOperationalCenterCopy } from './operational-center-copy'
import { mapDocuments } from './operational-center-document-mapper'
import type {
  CapitalReconciliationErrorDTO,
  ClosingReadinessDTO,
  DealOperationalCenterDTO,
  DealOperationalCenterValidationErrorDTO,
  DocumentCenterDTO,
  InvestorOperationDTO,
  MoneySerializationErrorDTO,
  PendingCommitmentDTO,
} from './operational-center-dto'
import { GetOperationalCenterInputSchema } from './operational-center-dto'
import { mapInvestor } from './operational-center-investor-mapper'
import { mapPendingCommitment } from './operational-center-pending-commitment-mapper'
import { deriveClosingReadiness } from './operational-center-readiness'
import {
  type DealOperationalCenterRepository,
  fixtureDealOperationalCenterRepository,
} from './operational-center-repository'
import {
  type DealOperationalCenterSource,
  dealOperationalCenterSlugFromString,
} from './operational-center-source'
import { validateDealOperationalCenterSource } from './operational-center-source-validation'
import { validateDealOperationalCenter } from './operational-center-validation'

export { deriveClosingReadiness } from './operational-center-readiness'

// Fixture-backed service seam for the read-only portfolio demo. A production
// data source must replace fixture selection together with auth and tenancy.
export type GetDealOperationalCenterError =
  | AccessError
  | {
      readonly _tag: 'UnsupportedDeal'
      readonly dealId: string
    }
  | {
      readonly _tag: 'ReconciliationError'
      readonly error: CapitalReconciliationErrorDTO
    }
  | {
      readonly _tag: 'MoneySerializationError'
      readonly error: MoneySerializationErrorDTO
    }
  | {
      readonly _tag: 'ValidationError'
      readonly error: DealOperationalCenterValidationErrorDTO
    }

export type GetDealOperationalCenterOptions = {
  readonly repository?: DealOperationalCenterRepository
  readonly policy?: DealReadPolicy
}

export const getDealOperationalCenter = async (
  input: unknown,
  requestContext: AppRequestContext,
  {
    policy = fixtureDemoDealReadPolicy,
    repository = fixtureDealOperationalCenterRepository,
  }: GetDealOperationalCenterOptions = {},
): Promise<Result<DealOperationalCenterDTO, GetDealOperationalCenterError>> => {
  const parsedInput = fromZod(GetOperationalCenterInputSchema, input).mapError(() => ({
    _tag: 'UnsupportedDeal' as const,
    dealId: 'unknown',
  }))

  if (parsedInput.isError()) {
    return Result.Error(parsedInput.error)
  }

  const dealId = dealOperationalCenterSlugFromString(parsedInput.value.dealId)
  const locale = parsedInput.value.locale ?? defaultLocale
  const access = await policy.canReadOperationalCenter({
    dealSlug: dealId,
    requestContext,
  })

  if (access.isError()) {
    return Result.Error(access.error)
  }

  const source = await repository.findOperationalCenterBySlug({
    access: access.value,
    slug: dealId,
  })

  if (source === null) {
    return Result.Error({ _tag: 'UnsupportedDeal', dealId })
  }

  return buildDealOperationalCenter(source, locale)
}

export const buildDealOperationalCenter = (
  source: DealOperationalCenterSource,
  locale: AppLocale = defaultLocale,
): Result<DealOperationalCenterDTO, GetDealOperationalCenterError> => {
  const sourceValidation = validateDealOperationalCenterSource(source)

  if (sourceValidation.isError()) {
    return Result.Error({
      _tag: 'ValidationError',
      error: sourceValidation.error,
    })
  }

  const copy = getOperationalCenterCopy(locale)
  const capitalResult = summarizeCapitalReconciliation(source.capital)

  if (capitalResult.isError()) {
    const errorResult = mapCapitalReconciliationError(capitalResult.error)

    if (errorResult.isError()) {
      return Result.Error({ _tag: 'MoneySerializationError', error: errorResult.error })
    }

    return Result.Error({ _tag: 'ReconciliationError', error: errorResult.value })
  }

  const readinessSummary = summarizeClosingReadiness({
    blockers: source.blockers,
    hasOperationalInputs: true,
  })
  const documents = mapDocuments(source.documents, copy)
  const blockers = source.blockers.map((blocker) => mapBlocker(blocker, copy))
  const readiness: ClosingReadinessDTO = deriveClosingReadiness({
    blockers: source.blockers,
    capital: capitalResult.value,
    copy,
    documents: source.documents,
    investors: source.investors,
    summary: readinessSummary,
    vehicle: source.deal.vehicle,
  })
  const documentsCenter: DocumentCenterDTO = {
    groups: source.documentGroups.map((group) => ({
      ...group,
      label: copy.fixture.documentGroups[group.id] ?? group.label,
    })),
    requirements: documents,
  }
  const capitalDtoResult = mapCapital(capitalResult.value, source.capital)

  if (capitalDtoResult.isError()) {
    return Result.Error({ _tag: 'MoneySerializationError', error: capitalDtoResult.error })
  }

  const investors: InvestorOperationDTO[] = []
  const pendingCommitments: PendingCommitmentDTO[] = []

  for (const pendingCommitment of source.pendingCommitments) {
    const pendingCommitmentResult = mapPendingCommitment(pendingCommitment)

    if (pendingCommitmentResult.isError()) {
      return Result.Error({
        _tag: 'MoneySerializationError',
        error: pendingCommitmentResult.error,
      })
    }

    pendingCommitments.push(pendingCommitmentResult.value)
  }

  for (const investor of source.investors) {
    const investorResult = mapInvestor(investor, source.blockers, copy)

    if (investorResult.isError()) {
      return Result.Error({ _tag: 'MoneySerializationError', error: investorResult.error })
    }

    investors.push(investorResult.value)
  }

  const dto = {
    _tag: 'DealOperationalCenter',
    activity: source.activity.map((event) => ({
      ...event,
      ...(copy.fixture.activity[event.id] ?? {}),
    })),
    blockers,
    capital: capitalDtoResult.value,
    deal: {
      ...source.deal,
      stageLabel: copy.labels.dealLifecycle[source.deal.stage],
    },
    documents: documentsCenter,
    generatedAt: source.generatedAt,
    investors,
    pendingCommitments,
    readiness,
  } satisfies DealOperationalCenterDTO

  return validateDealOperationalCenter(dto).mapError((error) => ({
    _tag: 'ValidationError' as const,
    error,
  }))
}
