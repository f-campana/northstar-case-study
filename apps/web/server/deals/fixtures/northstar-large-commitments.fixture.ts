import 'server-only'

import { euroCentsFromMinorUnits, euroCentsToMinorUnits } from '@repo/domain'
import type { DealOperationalCenterSlug } from '../operational-center-source'
import { dealOperationalCenterSlugFromString } from '../operational-center-source'
import {
  type NorthstarInvestorOperationFixture,
  type NorthstarOperationalFixture,
  northstarOperationalFixture,
} from './northstar-energy.fixture'

export const NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG: DealOperationalCenterSlug =
  dealOperationalCenterSlugFromString('northstar-energy-large-fixture')
export const LARGE_COMMITMENTS_INVESTOR_COUNT = 3_000

let cachedFixture: NorthstarOperationalFixture | undefined

export const getNorthstarLargeCommitmentsFixture = (): NorthstarOperationalFixture => {
  cachedFixture ??= createNorthstarLargeCommitmentsFixture()

  return cachedFixture
}

const createNorthstarLargeCommitmentsFixture = (): NorthstarOperationalFixture => {
  const generatedInvestorCount =
    LARGE_COMMITMENTS_INVESTOR_COUNT - northstarOperationalFixture.investors.length
  const investors = [
    ...northstarOperationalFixture.investors,
    ...Array.from({ length: generatedInvestorCount }, (_, index) => createLargeInvestor(index)),
  ]
  const capital = getLargeFixtureCapital(investors)

  return {
    ...northstarOperationalFixture,
    capital,
    deal: {
      ...northstarOperationalFixture.deal,
      id: 'deal-northstar-energy-large-fixture',
      name: 'Northstar Energy Large Fixture SPV',
      slug: NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG,
    },
    investors,
  }
}

const createLargeInvestor = (index: number): NorthstarInvestorOperationFixture => {
  const base =
    northstarOperationalFixture.investors[index % northstarOperationalFixture.investors.length]

  if (!base) {
    throw new Error('Expected Northstar investor fixture seeds to be present.')
  }

  const sequence = index + 1
  const paddedSequence = sequence.toString().padStart(4, '0')
  const investorName = `Large Fixture Investor ${paddedSequence}`
  const commitmentAmountCents = getLargeInvestorCommitmentAmountCents(sequence)
  const legalEntityName =
    'legalEntityName' in base ? { legalEntityName: `${investorName} Holdings` } : {}

  return {
    ...base,
    commitmentAmountCents: cents(commitmentAmountCents),
    id: `inv-large-${paddedSequence}`,
    investorEmail: `large-investor-${paddedSequence}@example.test`,
    investorName,
    ...legalEntityName,
  }
}

const getLargeFixtureCapital = (
  investors: readonly NorthstarInvestorOperationFixture[],
): NorthstarOperationalFixture['capital'] => {
  const committedAmountCents = sumInvestorCommitments(investors)
  const signedAmountCents = sumInvestorCommitments(
    investors.filter((investor) => investor.signatureStatus === 'completed'),
  )
  const receivedAmountCents = sumInvestorCommitments(
    investors.filter((investor) =>
      ['matched', 'partially_matched', 'received', 'reconciled', 'unmatched'].includes(
        investor.wireStatus,
      ),
    ),
  )
  const matchedAmountCents = sumInvestorCommitments(
    investors.filter((investor) => ['matched', 'reconciled'].includes(investor.wireStatus)),
  )
  const entryFeesCents = (committedAmountCents * 2n) / 100n
  const spvFeeCents = committedAmountCents / 100n

  return {
    ...northstarOperationalFixture.capital,
    committedAmountCents: cents(committedAmountCents),
    entryFeesCents: cents(entryFeesCents),
    matchedAmountCents: cents(matchedAmountCents),
    netInvestableAmountCents: cents(committedAmountCents - entryFeesCents - spvFeeCents),
    receivedAmountCents: cents(receivedAmountCents),
    signedAmountCents: cents(signedAmountCents),
    spvFeeCents: cents(spvFeeCents),
    targetAmountCents: cents(ceilPercent(committedAmountCents, 105n)),
  }
}

const sumInvestorCommitments = (investors: readonly NorthstarInvestorOperationFixture[]) =>
  investors.reduce(
    (total, investor) => total + euroCentsToMinorUnits(investor.commitmentAmountCents),
    0n,
  )

const getLargeInvestorCommitmentAmountCents = (sequence: number) =>
  1_000_000n + BigInt(sequence % 25) * 25_000n

const ceilPercent = (amountMinor: bigint, percent: bigint) => (amountMinor * percent + 99n) / 100n

const cents = (amountMinor: bigint) => euroCentsFromMinorUnits(amountMinor)
