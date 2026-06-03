import { describe, expect, it } from 'vitest'
import {
  getNorthstarLargeCommitmentsFixture,
  LARGE_COMMITMENTS_INVESTOR_COUNT,
} from '@/server/deals/fixtures/northstar-large-commitments.fixture'
import type { DealOperationalCenterDTO } from '@/server/deals/operational-center-dto'
import { buildDealOperationalCenter } from '@/server/deals/operational-center-service'
import { mapDealCommitmentInspectorViewModel } from '../deal-commitment-inspector-adapter'
import { mapDealCommitmentsTableViewModel } from '../deal-commitments-table-adapter'
import { mapDealPendingCommitmentsTableViewModel } from '../deal-pending-commitments-table-adapter'

const SELECTED_INVESTOR_ID = 'inv-large-1042'

describe('commitments route payload boundary', () => {
  it('keeps large-fixture inspector detail route-selected instead of precomputed', () => {
    const data = getLargeCommitmentsData()

    const unopenedPayload = mapCommitmentsPayload(data)
    const selectedPayload = mapCommitmentsPayload(data, SELECTED_INVESTOR_ID)

    expect(data.investors).toHaveLength(LARGE_COMMITMENTS_INVESTOR_COUNT)
    expect(unopenedPayload.pending.state.kind).toBe('ready')
    expect(unopenedPayload.inspector.selectedProps).toBeUndefined()
    expect('propsByInvestorId' in unopenedPayload.inspector).toBe(false)
    expect('propsByInvestorId' in selectedPayload.inspector).toBe(false)
    expect(selectedPayload.inspector.selectedInvestorId).toBe(SELECTED_INVESTOR_ID)
    expect(selectedPayload.inspector.selectedProps?.state.kind).toBe('ready')
  })
})

const mapCommitmentsPayload = (data: DealOperationalCenterDTO, selectedInvestorId?: string) => ({
  inspector: mapDealCommitmentInspectorViewModel(data, selectedInvestorId),
  pending: mapDealPendingCommitmentsTableViewModel(data),
  table: mapDealCommitmentsTableViewModel(data, selectedInvestorId),
})

const getLargeCommitmentsData = (): DealOperationalCenterDTO => {
  const result = buildDealOperationalCenter(getNorthstarLargeCommitmentsFixture())

  if (result.isError()) {
    throw new Error(`Expected large commitments fixture, received ${result.error._tag}.`)
  }

  return result.value
}
