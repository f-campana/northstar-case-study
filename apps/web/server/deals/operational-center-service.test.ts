import { summarizeCapitalReconciliation, summarizeClosingReadiness } from '@repo/domain'
import { describe, expect, it } from 'vitest'

import { createFixtureDemoRequestContext } from '../auth/fixture-demo-context'
import { denyAllDealReadPolicy } from '../auth/policy-test-doubles'
import { northstarOperationalFixture } from './fixtures/northstar-energy.fixture'
import {
  LARGE_COMMITMENTS_INVESTOR_COUNT,
  NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG,
} from './fixtures/northstar-large-commitments.fixture'
import { getOperationalCenterCopy } from './operational-center-copy'
import type { DealOperationalCenterRepository } from './operational-center-repository'
import {
  deriveClosingReadiness,
  type GetDealOperationalCenterOptions,
  getDealOperationalCenter,
} from './operational-center-service'
import type { DealOperationalCenterSlug } from './operational-center-source'

const testCopy = getOperationalCenterCopy('en-US')
const fixtureRequestContext = createFixtureDemoRequestContext({
  locale: 'fr-FR',
  now: '2026-05-24T10:00:00.000Z',
  requestId: 'req-service-test',
  surface: 'test',
})
const getFixtureDealOperationalCenter = (
  input: unknown,
  options?: GetDealOperationalCenterOptions,
) => getDealOperationalCenter(input, fixtureRequestContext, options)

describe('getDealOperationalCenter', () => {
  it('returns the Northstar operational center DTO', async () => {
    const result = await getFixtureDealOperationalCenter({ dealId: 'northstar-energy' })

    if (result.isError()) {
      throw new Error(`Expected Northstar to be supported, received ${result.error._tag}`)
    }

    expect(result.value._tag).toBe('DealOperationalCenter')
    expect(result.value.deal.slug).toBe('northstar-energy')
    expect(result.value.deal.stage).toBe('closing_review')
    expect(result.value).not.toHaveProperty('rail')
    expect(result.value).not.toHaveProperty('routes')
    expect(result.value.readiness).not.toHaveProperty('nextActionLabel')
  })

  it('returns a typed unsupported-deal error for unknown deals', async () => {
    const result = await getFixtureDealOperationalCenter({ dealId: 'unknown-deal' })

    expect(result.isError()).toBe(true)

    if (result.isOk()) {
      throw new Error('Expected unknown deal to be unsupported')
    }

    expect(result.error).toEqual({
      _tag: 'UnsupportedDeal',
      dealId: 'unknown-deal',
    })
  })

  it('loads data through the injected operational center repository', async () => {
    const requestedSlugs: DealOperationalCenterSlug[] = []
    const repository: DealOperationalCenterRepository = {
      async findOperationalCenterBySlug({ slug }) {
        requestedSlugs.push(slug)
        return northstarOperationalFixture
      },
    }

    const result = await getFixtureDealOperationalCenter(
      { dealId: 'northstar-energy' },
      { repository },
    )

    if (result.isError()) {
      throw new Error(`Expected repository-backed DTO, received ${result.error._tag}`)
    }

    expect(requestedSlugs).toEqual(['northstar-energy'])
    expect(result.value.deal.slug).toBe('northstar-energy')
  })

  it('validates repository source records before DTO mapping', async () => {
    const source = structuredClone(northstarOperationalFixture)
    const [blocker] = source.blockers

    if (blocker === undefined) {
      throw new Error('Expected at least one blocker')
    }

    const repository: DealOperationalCenterRepository = {
      async findOperationalCenterBySlug() {
        return {
          ...source,
          blockers: source.blockers.map((candidate) =>
            candidate.id === blocker.id
              ? { ...candidate, relatedInvestorIds: ['inv-missing'] }
              : candidate,
          ),
        }
      },
    }

    const result = await getFixtureDealOperationalCenter(
      { dealId: 'northstar-energy' },
      { repository },
    )

    expect(result.isError()).toBe(true)

    if (result.isOk()) {
      throw new Error('Expected invalid repository source to fail')
    }

    expect(result.error).toEqual({
      _tag: 'ValidationError',
      error: {
        _tag: 'DanglingReference',
        path: `blockers.${blocker.id}.relatedInvestorIds[0]`,
        target: 'investors.inv-missing',
      },
    })
  })

  it('returns access errors before repository reads when policy denies access', async () => {
    let repositoryReads = 0
    const repository: DealOperationalCenterRepository = {
      async findOperationalCenterBySlug() {
        repositoryReads += 1
        return northstarOperationalFixture
      },
    }

    const result = await getDealOperationalCenter(
      { dealId: 'northstar-energy' },
      fixtureRequestContext,
      {
        policy: denyAllDealReadPolicy,
        repository,
      },
    )

    expect(result.isError()).toBe(true)

    if (result.isOk()) {
      throw new Error('Expected access denial')
    }

    expect(result.error).toEqual({
      _tag: 'AccessDenied',
      reason: 'insufficient_permissions',
    })
    expect(repositoryReads).toBe(0)
  })

  it('parses unknown service input before reading dealId', async () => {
    const malformedInputs = [
      undefined,
      null,
      {},
      { dealId: 42 },
      { dealId: '' },
      { dealId: 'Invalid Deal Slug' },
    ]

    for (const input of malformedInputs) {
      const result = await getFixtureDealOperationalCenter(input)

      expect(result.isError()).toBe(true)

      if (result.isOk()) {
        throw new Error('Expected malformed input to be unsupported')
      }

      expect(result.error).toEqual({
        _tag: 'UnsupportedDeal',
        dealId: 'unknown',
      })
    }
  })

  it('keeps the large commitments fixture gated behind the e2e flag', async () => {
    const previousValue = process.env.NORTHSTAR_E2E_LARGE_COMMITMENTS
    delete process.env.NORTHSTAR_E2E_LARGE_COMMITMENTS

    try {
      const result = await getFixtureDealOperationalCenter({
        dealId: NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG,
      })

      expect(result.isError()).toBe(true)

      if (result.isOk()) {
        throw new Error('Expected the large commitments fixture to be gated')
      }

      expect(result.error).toEqual({
        _tag: 'UnsupportedDeal',
        dealId: NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG,
      })
    } finally {
      restoreEnvValue('NORTHSTAR_E2E_LARGE_COMMITMENTS', previousValue)
    }
  })

  it('returns the large commitments fixture when e2e explicitly enables it', async () => {
    const previousValue = process.env.NORTHSTAR_E2E_LARGE_COMMITMENTS
    process.env.NORTHSTAR_E2E_LARGE_COMMITMENTS = '1'

    try {
      const result = await getFixtureDealOperationalCenter({
        dealId: NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG,
      })

      if (result.isError()) {
        throw new Error(`Expected large fixture DTO, received ${result.error._tag}`)
      }

      expect(result.value.deal.slug).toBe(NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG)
      expect(result.value.investors).toHaveLength(LARGE_COMMITMENTS_INVESTOR_COUNT)
      expect(
        result.value.investors.find(
          (investor) => investor.investorName === 'Large Fixture Investor 1042',
        ),
      ).toMatchObject({
        id: 'inv-large-1042',
        investorEmail: 'large-investor-1042@example.test',
        investorName: 'Large Fixture Investor 1042',
      })
    } finally {
      restoreEnvValue('NORTHSTAR_E2E_LARGE_COMMITMENTS', previousValue)
    }
  })

  it('serializes money as safe EUR minor-unit DTOs', async () => {
    const result = await getFixtureDealOperationalCenter({ dealId: 'northstar-energy' })

    if (result.isError()) {
      throw new Error(`Expected DTO, received ${result.error._tag}`)
    }

    expect(result.value.capital.targetAmount).toEqual({
      amountMinor: 500_000_000,
      currency: 'EUR',
    })
    expect(result.value.capital.economics.grossCommitted).toEqual({
      amountMinor: 485_000_000,
      currency: 'EUR',
    })
    expect(result.value.capital.economics.netInvestableAmount).toEqual({
      amountMinor: 470_000_000,
      currency: 'EUR',
    })
    expect(result.value.capital.economics.entryFees).toEqual({
      amountMinor: 10_000_000,
      currency: 'EUR',
    })
    expect(result.value.capital.economics.spvFee).toEqual({
      amountMinor: 5_000_000,
      currency: 'EUR',
    })
    expect(
      result.value.capital.economics.netInvestableAmount.amountMinor +
        result.value.capital.economics.entryFees.amountMinor +
        result.value.capital.economics.spvFee.amountMinor,
    ).toBe(result.value.capital.economics.grossCommitted.amountMinor)
    expect(result.value.capital.economics.netInvestableAmount.amountMinor).toBeLessThan(
      result.value.capital.economics.grossCommitted.amountMinor,
    )
    expect(result.value.capital.targetPosition).toEqual({
      kind: 'under_target',
      remainingToTarget: {
        amountMinor: 15_000_000,
        currency: 'EUR',
      },
    })
    expect(result.value.capital.matching).toEqual({
      kind: 'unmatched',
      unmatchedReceived: {
        amountMinor: 30_000_000,
        currency: 'EUR',
      },
    })
  })

  it('localizes fixture-backed operational copy by requested locale', async () => {
    const french = await getFixtureDealOperationalCenter({ dealId: 'northstar-energy' })
    const english = await getFixtureDealOperationalCenter({
      dealId: 'northstar-energy',
      locale: 'en-US',
    })

    if (french.isError() || english.isError()) {
      throw new Error('Expected localized Northstar fixtures to load')
    }

    expect(french.value.deal.stageLabel).toBe('Revue de clôture')
    expect(english.value.deal.stageLabel).toBe('Closing review')
    expect(
      french.value.documents.requirements.find((document) => document.id === 'doc-meridian-ubo')
        ?.label,
    ).toBe('Déclaration UBO Demo Alpha')
    expect(
      english.value.documents.requirements.find((document) => document.id === 'doc-meridian-ubo')
        ?.label,
    ).toBe('Demo Alpha UBO declaration')
    expect(
      french.value.blockers.find((blocker) => blocker.id === 'blk-deadline-close')?.title,
    ).toBe('La date de clôture requiert une revue opérateur')
    expect(
      english.value.blockers.find((blocker) => blocker.id === 'blk-deadline-close')?.title,
    ).toBe('Closing date needs operator review')
  })

  it('computes readiness and blockers from one fixture', async () => {
    const result = await getFixtureDealOperationalCenter({ dealId: 'northstar-energy' })

    if (result.isError()) {
      throw new Error(`Expected DTO, received ${result.error._tag}`)
    }

    expect(result.value.readiness.state).toBe('blocked')
    expect(countUnresolvedBlockersBySeverity(result.value.blockers).critical).toBe(2)
    expect(result.value.blockers.map((blocker) => blocker.routeHint)).toEqual([
      'commitments',
      'commitments',
      'about',
      'documents',
      'about',
    ])
    expect(
      result.value.investors.filter((investor) => investor.readinessState === 'blocked'),
    ).toHaveLength(2)
  })

  it('derives readiness dimensions from source operations and unresolved blockers', async () => {
    const result = await getFixtureDealOperationalCenter({ dealId: 'northstar-energy' })

    if (result.isError()) {
      throw new Error(`Expected DTO, received ${result.error._tag}`)
    }

    expect(dimensionStates(result.value.readiness.dimensions)).toEqual({
      capital_reconciliation: 'attention',
      documents: 'blocked',
      investor_identity: 'blocked',
      signatures: 'attention',
      vehicle_setup: 'attention',
      wires: 'blocked',
    })
    expect(result.value.readiness).not.toHaveProperty('nextActionLabel')
  })

  it('does not mark dimensions ready when source operations are not ready but blockers are absent', () => {
    const readiness = deriveClosingReadiness({
      blockers: [],
      capital: getCapitalSummary(northstarOperationalFixture.capital),
      copy: testCopy,
      documents: northstarOperationalFixture.documents,
      investors: northstarOperationalFixture.investors.map((investor) => ({
        ...investor,
        blockerIds: [],
      })),
      summary: summarizeClosingReadiness({ blockers: [], hasOperationalInputs: true }),
      vehicle: northstarOperationalFixture.deal.vehicle,
    })

    expect(readiness.state).toBe('blocked')
    expect(readiness.dimensions.every((dimension) => dimension.blockerCount === 0)).toBe(true)
    expect(dimensionStates(readiness.dimensions)).toEqual({
      capital_reconciliation: 'attention',
      documents: 'blocked',
      investor_identity: 'blocked',
      signatures: 'attention',
      vehicle_setup: 'attention',
      wires: 'attention',
    })
  })

  it('keeps blockers authoritative when source operations are otherwise ready', () => {
    const blocker = {
      ...northstarOperationalFixture.blockers[4],
      severity: 'critical',
      type: 'deadline',
    } as const
    const readiness = deriveClosingReadiness({
      blockers: [blocker],
      capital: getCapitalSummary({
        ...northstarOperationalFixture.capital,
        matchedAmountCents: northstarOperationalFixture.capital.receivedAmountCents,
      }),
      copy: testCopy,
      documents: northstarOperationalFixture.documents.map((document) => ({
        ...document,
        blocksClosing: false,
        status: 'approved',
      })),
      investors: northstarOperationalFixture.investors.map((investor) => ({
        ...investor,
        blockerIds: [],
        kycStatus: 'approved',
        signatureStatus: 'completed',
        wireStatus: 'reconciled',
        ...('kybStatus' in investor ? { kybStatus: 'approved' as const } : {}),
      })),
      summary: summarizeClosingReadiness({ blockers: [blocker], hasOperationalInputs: true }),
      vehicle: {
        ...northstarOperationalFixture.deal.vehicle,
        setupStatus: 'ready',
      },
    })

    expect(readiness.state).toBe('blocked')
    expect(dimensionStates(readiness.dimensions)).toMatchObject({
      capital_reconciliation: 'ready',
      documents: 'ready',
      investor_identity: 'ready',
      signatures: 'ready',
      vehicle_setup: 'blocked',
      wires: 'ready',
    })
  })

  it('includes investor operational status axes for the commitments route', async () => {
    const result = await getFixtureDealOperationalCenter({ dealId: 'northstar-energy' })

    if (result.isError()) {
      throw new Error(`Expected DTO, received ${result.error._tag}`)
    }

    const meridian = result.value.investors.find((investor) => investor.id === 'inv-meridian')

    expect(meridian).toMatchObject({
      commitmentStatus: 'signature_sent',
      entity: {
        kind: 'legal_entity',
        legalEntity: {
          kyb: {
            kind: 'available',
            status: 'pending_review',
          },
          name: 'Demo Alpha Vehicle LP',
        },
      },
      investorName: 'Demo Alpha Vehicle',
      kycStatus: 'approved',
      readinessState: 'blocked',
      signatureStatus: 'sent',
      wireStatus: 'not_requested',
    })

    expect(result.value.investors.find((investor) => investor.id === 'inv-helix')).toMatchObject({
      readinessState: 'attention',
      wireStatus: 'unmatched',
    })
    expect(
      result.value.investors.find((investor) => investor.id === 'inv-julien-moreau'),
    ).toMatchObject({
      entity: {
        kind: 'individual',
      },
      readinessState: 'attention',
      wireStatus: 'matched',
    })
  })

  it('includes document issue counts for the documents route', async () => {
    const result = await getFixtureDealOperationalCenter({ dealId: 'northstar-energy' })

    if (result.isError()) {
      throw new Error(`Expected DTO, received ${result.error._tag}`)
    }

    const requiredDocuments = result.value.documents.requirements.filter(
      (document) => document.requirement.kind === 'required',
    )

    expect(countDocumentsByStatus(requiredDocuments, 'missing')).toBe(1)
    expect(countDocumentsByStatus(requiredDocuments, 'rejected')).toBe(1)
    expect(countDocumentsByStatus(requiredDocuments, 'expired')).toBe(1)
    expect(
      result.value.documents.requirements.filter(
        (document) => document.closingImpact.kind === 'blocks_closing',
      ),
    ).toHaveLength(4)
    expect(result.value.documents.groups.map((group) => group.id)).toEqual([
      'group-generated-closing',
      'group-investor-evidence',
      'group-vehicle-setup',
    ])
  })
})

const dimensionStates = (
  dimensions: readonly {
    readonly id: string
    readonly state: string
  }[],
) => Object.fromEntries(dimensions.map((dimension) => [dimension.id, dimension.state]))

const countUnresolvedBlockersBySeverity = (
  blockers: readonly {
    readonly resolved: boolean
    readonly severity: 'critical' | 'warning' | 'info'
  }[],
) => {
  const counts = { critical: 0, info: 0, warning: 0 }

  for (const blocker of blockers) {
    if (!blocker.resolved) {
      counts[blocker.severity] += 1
    }
  }

  return counts
}

const getCapitalSummary = (capital: typeof northstarOperationalFixture.capital) => {
  const result = summarizeCapitalReconciliation(capital)

  if (result.isError()) {
    throw new Error(`Expected valid capital fixture, received ${result.error._tag}`)
  }

  return result.value
}

const countDocumentsByStatus = (
  documents: readonly {
    readonly status: string
  }[],
  status: string,
): number => documents.filter((document) => document.status === status).length

const restoreEnvValue = (name: string, value: string | undefined) => {
  if (value === undefined) {
    delete process.env[name]
    return
  }

  process.env[name] = value
}
