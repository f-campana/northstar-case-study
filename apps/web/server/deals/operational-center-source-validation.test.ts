import { euroCentsFromMinorUnits } from '@repo/domain'
import { describe, expect, it } from 'vitest'

import { northstarOperationalFixture } from './fixtures/northstar-energy.fixture'
import type { DealOperationalCenterValidationErrorDTO } from './operational-center-dto'
import type { DealOperationalCenterSource } from './operational-center-source'
import { validateDealOperationalCenterSource } from './operational-center-source-validation'

describe('validateDealOperationalCenterSource', () => {
  it('validates the Northstar source boundary before DTO mapping', () => {
    const result = validateDealOperationalCenterSource(cloneNorthstarSource())

    expect(result.isOk()).toBe(true)
  })

  it('returns parsed source output after schema transforms', () => {
    const source = cloneNorthstarSource()
    const result = validateDealOperationalCenterSource({
      ...source,
      deal: {
        ...source.deal,
        slug: ' northstar-energy ',
      },
    })

    expect(result.isOk()).toBe(true)

    if (result.isError()) {
      throw new Error(`Expected trimmed source slug, received ${result.error._tag}`)
    }

    expect(result.value.deal.slug).toBe('northstar-energy')
  })

  it('rejects duplicate source ids inside graph collections', () => {
    const source = cloneNorthstarSource()
    const [firstInvestor] = source.investors

    if (firstInvestor === undefined) {
      throw new Error('Expected at least one investor')
    }

    const invalid = {
      ...source,
      investors: source.investors.map((investor, index) =>
        index === 1 ? { ...investor, id: firstInvestor.id } : investor,
      ),
    }

    const error = expectSourceValidationError(invalid, 'SchemaViolation')

    expect(error).toMatchObject({
      message: `Duplicate source id "${firstInvestor.id}" in investors`,
      path: 'investors[1].id',
    })
  })

  it('rejects dangling source graph references before mappers can transform them', () => {
    const source = cloneNorthstarSource()
    const [blocker] = source.blockers

    if (blocker === undefined) {
      throw new Error('Expected at least one blocker')
    }

    const invalid = {
      ...source,
      blockers: source.blockers.map((candidate) =>
        candidate.id === blocker.id
          ? {
              ...candidate,
              relatedInvestorIds: ['inv-missing'],
            }
          : candidate,
      ),
    }

    const error = expectSourceValidationError(invalid, 'DanglingReference')

    expect(error).toMatchObject({
      path: `blockers.${blocker.id}.relatedInvestorIds[0]`,
      target: 'investors.inv-missing',
    })
  })

  it('rejects source money that cannot cross the DTO boundary safely', () => {
    const source = cloneNorthstarSource()
    const invalid = {
      ...source,
      capital: {
        ...source.capital,
        targetAmountCents: euroCentsFromMinorUnits(BigInt(Number.MAX_SAFE_INTEGER) + 1n),
      },
    }

    const error = expectSourceValidationError(invalid, 'InvalidMoney')

    expect(error).toEqual({
      _tag: 'InvalidMoney',
      path: 'capital.targetAmountCents',
    })
  })

  it('rejects source capital economics drift before DTO derivation', () => {
    const source = cloneNorthstarSource()
    const invalid = {
      ...source,
      capital: {
        ...source.capital,
        netInvestableAmountCents: euroCentsFromMinorUnits(
          source.capital.netInvestableAmountCents + 1n,
        ),
      },
    }

    const error = expectSourceValidationError(invalid, 'CapitalInvariantViolation')

    expect(error).toMatchObject({
      message:
        'source committedAmountCents must equal netInvestableAmountCents + entryFeesCents + spvFeeCents',
    })
  })

  it('rejects invalid source date strings', () => {
    const invalid = {
      ...cloneNorthstarSource(),
      generatedAt: 'not-an-iso-date',
    }

    const error = expectSourceValidationError(invalid, 'InvalidDateTime')

    expect(error).toEqual({
      _tag: 'InvalidDateTime',
      path: 'generatedAt',
    })
  })

  it('rejects source status vocabulary outside the case-study model', () => {
    const source = cloneNorthstarSource()
    const invalid = {
      ...source,
      deal: {
        ...source.deal,
        stage: 'moderation',
      },
    } as unknown as DealOperationalCenterSource

    const error = expectSourceValidationError(invalid, 'SchemaViolation')

    expect(error).toMatchObject({
      path: 'deal.stage',
    })
  })
})

const cloneNorthstarSource = (): DealOperationalCenterSource =>
  structuredClone(northstarOperationalFixture)

const expectSourceValidationError = (
  source: unknown,
  tag: DealOperationalCenterValidationErrorDTO['_tag'],
): DealOperationalCenterValidationErrorDTO => {
  const result = validateDealOperationalCenterSource(source)

  expect(result.isError()).toBe(true)

  if (result.isOk()) {
    throw new Error('Expected source validation to fail')
  }

  expect(result.error._tag).toBe(tag)

  return result.error
}
