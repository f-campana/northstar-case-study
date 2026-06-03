import type {
  DealDocumentsEvidenceProps,
  DealDocumentsEvidenceReadyState,
} from '@repo/kit/deal-documents-evidence'
import { describe, expect, it } from 'vitest'
import { northstarOperationalFixture } from '../../../server/deals/fixtures/northstar-energy.fixture'
import { buildDealOperationalCenter } from '../../../server/deals/operational-center-service'
import {
  getDealDocumentsEvidenceSummary,
  mapDealDocumentsEvidenceProps,
} from './deal-documents-evidence-adapter'

describe('mapDealDocumentsEvidenceProps', () => {
  it('maps Northstar documents into the DealDocumentsEvidence ready state', () => {
    const props = mapDealDocumentsEvidenceProps(getNorthstarData())
    const state = getReadyState(props)

    expect(props.labels.title).toBe('Documents')
    expect(props.labels.subtitle).toBe(
      'Preuves de clôture sur documents générés, justificatifs investisseurs et véhicule.',
    )
    expect('onAction' in props).toBe(false)
    const summary = getDealDocumentsEvidenceSummary(state.groups)
    expect(summary.headlineLabel).toBe('9 documents | 4 bloquants clôture | 4 problèmes document')
    expect(summary.metrics).toMatchObject([
      { id: 'total', value: '9' },
      { id: 'blocking', tone: 'danger', value: '4' },
      { id: 'missing', tone: 'danger', value: '1' },
      { id: 'under-review', tone: 'pending', value: '1' },
      { id: 'approved', tone: 'success', value: '3' },
      { id: 'rejected-expired', tone: 'attention', value: '2' },
    ])
    expect(state.groups.map((group) => group.label)).toEqual([
      'Documents de clôture générés',
      'Justificatifs investisseurs',
      'Configuration véhicule et cible',
    ])
  })

  it('preserves document statuses, closing impact, and related investors', () => {
    const state = getReadyState(mapDealDocumentsEvidenceProps(getNorthstarData()))
    const documents = state.groups.flatMap((group) => group.documents)

    expect(documents.find((document) => document.id === 'doc-meridian-ubo')).toMatchObject({
      blockingLabel: 'Bloque la clôture',
      blocksClosing: true,
      label: 'Déclaration UBO Demo Alpha',
      relatedInvestorLabel: 'Demo Alpha Vehicle',
      status: { kind: 'missing', label: 'Manquant' },
    })
    expect(documents.find((document) => document.id === 'doc-subscription-bulletin')).toMatchObject(
      {
        blockingLabel: 'Bloque la clôture',
        status: { kind: 'under_review', label: 'En revue' },
      },
    )
    expect(
      documents.find((document) => document.id === 'doc-riverbend-proof-address'),
    ).toMatchObject({
      relatedInvestorLabel: 'Demo Gamma Holdings',
      status: { kind: 'expired', label: 'Expiré' },
    })
    expect(documents.find((document) => document.id === 'doc-target-legal-pack')).toMatchObject({
      blockingLabel: 'Bloque la clôture',
      status: { kind: 'rejected', label: 'Rejeté' },
    })
    expect(
      documents.find((document) => document.id === 'doc-shareholders-agreement'),
    ).toMatchObject({
      blockingLabel: 'Validé pour clôture',
      status: { kind: 'approved', label: 'Approuvé' },
    })
  })
})

const getNorthstarData = () => {
  const result = buildDealOperationalCenter(northstarOperationalFixture)

  if (result.isError()) {
    throw new Error(`Expected Northstar fixture, received ${result.error._tag}`)
  }

  return result.value
}

const getReadyState = (props: DealDocumentsEvidenceProps): DealDocumentsEvidenceReadyState => {
  if (props.state.kind !== 'ready') {
    throw new Error(`Expected ready documents evidence state, received ${props.state.kind}`)
  }

  return props.state
}
