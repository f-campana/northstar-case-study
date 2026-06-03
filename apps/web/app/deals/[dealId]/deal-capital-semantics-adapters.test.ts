import { describe, expect, it } from 'vitest'
import type { AppLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'
import { buildDealOperationalCenter } from '@/server/deals/operational-center-service'

import { northstarOperationalFixture } from '../../../server/deals/fixtures/northstar-energy.fixture'
import {
  mapDealCommitmentInspectorProps,
  mapDealCommitmentInspectorViewModel,
} from './deal-commitment-inspector-adapter'
import { mapDealCommitmentsTableViewModel } from './deal-commitments-table-adapter'
import { mapDealOperationalOverviewProps } from './deal-operational-overview-adapter'
import { mapDealPendingCommitmentsTableViewModel } from './deal-pending-commitments-table-adapter'
import { mapDealProgressPanelProps } from './deal-progress-panel-adapter'

const normalizeFrenchNumber = (value: string): string => value.replace(/\u00a0|\u202f/g, ' ')
const money3_650_000Pattern = /^3(?:\s|\u202f)650(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€$/
const money4_700_000Pattern = /^4(?:\s|\u202f)700(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€$/

describe('Northstar capital and reconciliation semantics adapters', () => {
  it('labels matched aggregate capital as matched funds, not finance-accepted capital', () => {
    const props = mapDealOperationalOverviewProps(getNorthstarData())

    if (props.state.kind !== 'ready') {
      throw new Error(`Expected ready overview state, received ${props.state.kind}`)
    }

    expect(normalizeFrenchNumber(props.state.capital.headlineLabel)).toBe(
      '300 000,00 € reçu non rapproché',
    )
    expect(normalizeFrenchNumber(props.state.capital.matchedLabel)).toBe(
      '3 650 000,00 € Fonds rapprochés',
    )
    expect(props.state.capital.progress.label).toBe(
      '92% du capital reçu rapproché; acceptation finance en attente',
    )
    expect(props.state.capital.metrics).toContainEqual(
      expect.objectContaining({
        description: 'La finance doit encore rapprocher les virements reçus.',
        label: 'Fonds rapprochés',
        tone: 'danger',
        value: expect.stringMatching(money3_650_000Pattern),
      }),
    )
    expect(props.state.capital.headlineLabel).not.toBe('Received capital matched')
  })

  it('shows the progress panel composition as a gross committed breakdown', () => {
    const props = mapDealProgressPanelProps(
      getNorthstarData(),
      () => undefined,
      'fr-FR',
      '2026-05-20T10:00:00.000Z',
    )

    if (props.state.kind !== 'ready') {
      throw new Error(`Expected ready progress panel state, received ${props.state.kind}`)
    }

    expect(props.labels.capitalBreakdownLabel).toBe('Répartition de l’engagement brut')
    expect(props.labels.capitalCompositionLabel).toBe('Composition de l’engagement brut')
    expect(props.state.capital.progress.label).toBe('Engagement brut / cible')
    expect(props.state.capital.breakdown).toContainEqual(
      expect.objectContaining({
        amountLabel: expect.stringMatching(money4_700_000Pattern),
        label: 'Net investissable après frais',
      }),
    )
    expect(props.state.capital.details).toContainEqual(
      expect.objectContaining({
        description: 'La finance doit encore rapprocher les virements reçus.',
        label: 'Fonds rapprochés',
        value: expect.stringMatching(money3_650_000Pattern),
      }),
    )
  })

  it('marks progress data fresh only when the snapshot is recent and target close is future', () => {
    const data = withProgressDates(getNorthstarData('en-US'), {
      generatedAt: '2026-05-26T08:00:00.000Z',
      targetCloseDate: '2026-05-27T17:00:00.000Z',
    })
    const props = mapDealProgressPanelProps(
      data,
      () => undefined,
      'en-US',
      '2026-05-26T10:00:00.000Z',
    )

    if (props.state.kind !== 'ready') {
      throw new Error(`Expected ready progress panel state, received ${props.state.kind}`)
    }

    expect(props.state.dataQuality).toEqual({ kind: 'fresh' })
  })

  it('marks progress data stale when the snapshot is older than a day', () => {
    const data = withProgressDates(getNorthstarData('en-US'), {
      generatedAt: '2026-05-24T08:00:00.000Z',
      targetCloseDate: '2026-05-27T17:00:00.000Z',
    })
    const props = mapDealProgressPanelProps(
      data,
      () => undefined,
      'en-US',
      '2026-05-26T10:00:00.000Z',
    )

    if (props.state.kind !== 'ready') {
      throw new Error(`Expected ready progress panel state, received ${props.state.kind}`)
    }

    expect(props.state.dataQuality).toMatchObject({
      kind: 'stale',
      label: 'Progress data may be stale',
    })
  })

  it('marks progress data as an issue when target close has passed', () => {
    const props = mapDealProgressPanelProps(
      getNorthstarData('en-US'),
      () => undefined,
      'en-US',
      '2026-05-26T10:00:00.000Z',
    )

    if (props.state.kind !== 'ready') {
      throw new Error(`Expected ready progress panel state, received ${props.state.kind}`)
    }

    expect(props.state.dataQuality).toMatchObject({
      kind: 'issue',
      label: 'Target close is overdue',
    })
  })

  it('routes access-request pressure honestly through the commitments queue action', () => {
    const props = mapDealProgressPanelProps(
      getNorthstarData('en-US'),
      () => undefined,
      'en-US',
      '2026-05-20T10:00:00.000Z',
    )

    if (props.state.kind !== 'ready' || props.state.actions.kind !== 'available') {
      throw new Error('Expected ready progress panel actions')
    }

    expect(props.state.actions.primary).toMatchObject({
      availability: 'enabled',
      kind: 'invite',
      label: 'Open commitments queue (3 access requests pending)',
    })
  })

  it('does not turn matched-only investor wires into reconciliation success', () => {
    const table = mapDealCommitmentsTableViewModel(getNorthstarData())

    if (table.state.kind !== 'ready') {
      throw new Error(`Expected ready commitments table state, received ${table.state.kind}`)
    }

    const julien = table.state.rows.find((row) => row.id === 'inv-julien-moreau')
    const alba = table.state.rows.find((row) => row.id === 'inv-alba')

    expect(julien?.readiness.reconciliation).toMatchObject({
      detail: 'Engagement: Virement rapproché | Virement: Rapproché',
      value: 'Rapproché, finance en attente',
      variant: 'reconciling',
    })
    expect(julien?.status.label).toBe('Attention requise')
    expect(alba?.readiness.reconciliation).toMatchObject({
      detail: 'Engagement: Rapproché | Virement: Rapproché',
      value: 'Finance acceptée',
      variant: 'reconciled',
    })
  })

  it('uses the same matched-pending wording in the commitment inspector', () => {
    const data = getNorthstarData()
    const props = mapDealCommitmentInspectorProps(data, 'inv-julien-moreau')

    if (props.state.kind !== 'ready') {
      throw new Error(`Expected ready inspector state, received ${props.state.kind}`)
    }

    expect(props.state.investor.status.label).toBe('Attention requise')
    expect(props.state.readiness.reconciliation).toMatchObject({
      detail: 'Engagement: Virement rapproché | Virement: Rapproché',
      value: 'Rapproché, finance en attente',
      variant: 'reconciling',
    })
    expect(props.state.nextAction).toBe(
      'Revoir le rapprochement finance avant la revue de clôture.',
    )
  })

  it('maps only the selected commitment inspector payload into the route view model', () => {
    const data = getNorthstarData()

    const closedInspector = mapDealCommitmentInspectorViewModel(data)
    const selectedInspector = mapDealCommitmentInspectorViewModel(data, 'inv-meridian')

    expect('propsByInvestorId' in closedInspector).toBe(false)
    expect(closedInspector.selectedProps).toBeUndefined()
    expect(selectedInspector.selectedInvestorId).toBe('inv-meridian')
    expect(selectedInspector.selectedProps?.state.kind).toBe('ready')
    expect('propsByInvestorId' in selectedInspector).toBe(false)
  })

  it('projects URL-selected commitment inspectors into controlled table row state', () => {
    const table = mapDealCommitmentsTableViewModel(getNorthstarData(), 'inv-meridian')

    if (table.state.kind !== 'ready') {
      throw new Error(`Expected ready commitments table state, received ${table.state.kind}`)
    }

    expect(table.state.rowState).toEqual({
      drawerOpen: true,
      kind: 'active',
      rowId: 'inv-meridian',
    })
  })

  it('maps pending commitments separately from operational readiness rows', () => {
    const data = getNorthstarData()
    const pending = mapDealPendingCommitmentsTableViewModel(data)
    const operational = mapDealCommitmentsTableViewModel(data)

    if (pending.state.kind !== 'ready' || operational.state.kind !== 'ready') {
      throw new Error('Expected ready pending and operational commitment states')
    }

    const firstPendingRow = pending.state.rows[0]
    const disabledPendingRow = pending.state.rows.find((row) => row.id === 'pending-valmont-trust')

    if (!firstPendingRow || !disabledPendingRow) {
      throw new Error('Expected pending commitment fixture rows')
    }

    expect(data.pendingCommitments).toHaveLength(3)
    expect(data.investors.some((investor) => investor.id === 'pending-solaris-growth')).toBe(false)
    expect(pending.state.rows.map((row) => row.id)).toContain('pending-solaris-growth')
    expect(operational.state.rows.map((row) => row.id)).not.toContain('pending-solaris-growth')
    expect('readiness' in firstPendingRow).toBe(false)
    expect(firstPendingRow).toMatchObject({
      action: {
        kind: 'disabled',
        reason: 'fixture_demo_read_only',
      },
    })
    expect(disabledPendingRow).toMatchObject({
      action: {
        kind: 'disabled',
        reason: 'source_of_funds_upload',
      },
    })
  })

  it('maps explicit English locale copy and money formatting', () => {
    const data = getNorthstarData('en-US')
    const overview = mapDealOperationalOverviewProps(data, 'en-US')
    const table = mapDealCommitmentsTableViewModel(data, undefined, 'en-US')

    if (overview.state.kind !== 'ready' || table.state.kind !== 'ready') {
      throw new Error('Expected ready overview and commitment table states')
    }

    const julien = table.state.rows.find((row) => row.id === 'inv-julien-moreau')

    expect(overview.state.capital.headlineLabel).toBe('€300,000.00 unmatched received')
    expect(overview.state.capital.matchedLabel).toBe('€3,650,000.00 Matched funds')
    expect(overview.state.capital.progress.label).toBe(
      '92% of received capital matched; finance acceptance pending',
    )
    expect(julien?.readiness.reconciliation).toMatchObject({
      detail: 'Commitment: Wire matched | Wire: Matched',
      value: 'Matched, finance pending',
      variant: 'reconciling',
    })
  })
})

const getNorthstarData = (locale?: AppLocale): DealOperationalCenterDTO => {
  const result = buildDealOperationalCenter(northstarOperationalFixture, locale)

  if (result.isError()) {
    throw new Error(`Expected Northstar fixture, received ${result.error._tag}`)
  }

  return result.value
}

const withProgressDates = (
  data: DealOperationalCenterDTO,
  dates: {
    readonly generatedAt: string
    readonly targetCloseDate: string
  },
): DealOperationalCenterDTO => ({
  ...data,
  deal: {
    ...data.deal,
    targetCloseDate: dates.targetCloseDate,
  },
  generatedAt: dates.generatedAt,
})
