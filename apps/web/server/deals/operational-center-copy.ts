import type {
  CommitmentLifecycleState,
  DealLifecycleState,
  KycOperationalStatus,
  SignatureOperationalStatus,
  WireOperationalStatus,
} from '@repo/domain'

import type { AppLocale } from '@/i18n/config'
import type { ReadinessDimensionDTO } from './operational-center-dto'

type FixtureText = {
  readonly activity: Readonly<
    Record<string, { readonly actorLabel: string; readonly summary: string }>
  >
  readonly blockers: Readonly<
    Record<string, { readonly description: string; readonly title: string }>
  >
  readonly documentGroups: Readonly<Record<string, string>>
  readonly documents: Readonly<Record<string, string>>
}

export type OperationalCenterCopy = {
  readonly fixture: FixtureText
  readonly labels: {
    readonly commitmentLifecycle: Record<CommitmentLifecycleState, string>
    readonly dealLifecycle: Record<DealLifecycleState, string>
    readonly kybMissing: string
    readonly readinessDimensions: Record<ReadinessDimensionDTO['id'], string>
    readonly identityStatus: Record<KycOperationalStatus, string>
    readonly signatureStatus: Record<SignatureOperationalStatus, string>
    readonly wireStatus: Record<WireOperationalStatus, string>
  }
}

export const getOperationalCenterCopy = (locale: AppLocale): OperationalCenterCopy =>
  operationalCenterCopyByLocale[locale]

const englishFixtureText = {
  activity: {
    'act-001': {
      actorLabel: 'Northstar Operations',
      summary: 'Demo Alpha Vehicle needs KYB evidence before signature completion.',
    },
    'act-002': {
      actorLabel: 'Demo Beta Vehicle',
      summary: 'Demo Beta Vehicle flagged a wire that still needs finance matching.',
    },
    'act-003': {
      actorLabel: 'Legal Operations',
      summary: 'Demo Gamma proof of address expired and needs a refreshed file.',
    },
    'act-004': {
      actorLabel: 'Signature Desk',
      summary: 'Demo Delta Office completed the subscription package.',
    },
  },
  blockers: {
    'blk-deadline-close': {
      description: 'Target close is approaching with two investor-side exceptions still open.',
      title: 'Closing date needs operator review',
    },
    'blk-document-subscription-bulletin': {
      description: 'The subscription bulletin is uploaded but still under legal review.',
      title: 'Subscription bulletin not approved',
    },
    'blk-kyb-meridian': {
      description: 'UBO declaration and corporate registry extract are missing for the entity.',
      title: 'Demo Alpha KYB evidence incomplete',
    },
    'blk-reconciliation-helix': {
      description:
        'A received Demo Beta transfer has not been matched to the commitment reference.',
      title: 'Demo Beta wire requires reconciliation',
    },
    'blk-wire-riverbend': {
      description:
        'The signed package is complete, but the wire remains pending past the target date.',
      title: 'Demo Gamma wire not received',
    },
  },
  documentGroups: {
    'group-generated-closing': 'Generated closing documents',
    'group-investor-evidence': 'Investor evidence',
    'group-vehicle-setup': 'Vehicle and target setup',
  },
  documents: {
    'doc-alba-identity': 'Demo Delta identity verification',
    'doc-helix-source-of-funds': 'Demo Beta source of funds memo',
    'doc-meridian-ubo': 'Demo Alpha UBO declaration',
    'doc-riverbend-proof-address': 'Demo Gamma proof of address',
    'doc-shareholders-agreement': 'Shareholders agreement',
    'doc-spv-register-extract': 'SPV register extract',
    'doc-subscription-bulletin': 'Subscription bulletin',
    'doc-target-legal-pack': 'Target legal closing pack',
    'doc-wire-instructions': 'Wire instructions package',
  },
} as const satisfies FixtureText

const frenchFixtureText = {
  activity: {
    'act-001': {
      actorLabel: 'Opérations Northstar',
      summary: 'Demo Alpha Vehicle doit fournir les justificatifs KYB avant signature.',
    },
    'act-002': {
      actorLabel: 'Demo Beta Vehicle',
      summary: 'Demo Beta Vehicle a signalé un virement qui doit encore être rapproché.',
    },
    'act-003': {
      actorLabel: 'Opérations juridiques',
      summary: 'Le justificatif de domicile Demo Gamma a expiré et doit être renouvelé.',
    },
    'act-004': {
      actorLabel: 'Équipe signature',
      summary: 'Demo Delta Office a terminé le dossier de souscription.',
    },
  },
  blockers: {
    'blk-deadline-close': {
      description: 'La clôture cible approche avec deux exceptions investisseurs encore ouvertes.',
      title: 'La date de clôture requiert une revue opérateur',
    },
    'blk-document-subscription-bulletin': {
      description: 'Le bulletin de souscription est téléversé mais reste en revue juridique.',
      title: 'Bulletin de souscription non approuvé',
    },
    'blk-kyb-meridian': {
      description: 'La déclaration UBO et l’extrait de registre manquent pour l’entité.',
      title: 'Justificatifs KYB Demo Alpha incomplets',
    },
    'blk-reconciliation-helix': {
      description: 'Un virement Demo Beta reçu n’est pas rapproché avec la référence d’engagement.',
      title: 'Le virement Demo Beta requiert un rapprochement',
    },
    'blk-wire-riverbend': {
      description:
        'Le dossier signé est complet, mais le virement reste en attente après la date cible.',
      title: 'Virement Demo Gamma non reçu',
    },
  },
  documentGroups: {
    'group-generated-closing': 'Documents de clôture générés',
    'group-investor-evidence': 'Justificatifs investisseurs',
    'group-vehicle-setup': 'Configuration véhicule et cible',
  },
  documents: {
    'doc-alba-identity': 'Vérification d’identité Demo Delta',
    'doc-helix-source-of-funds': 'Mémo origine des fonds Demo Beta',
    'doc-meridian-ubo': 'Déclaration UBO Demo Alpha',
    'doc-riverbend-proof-address': 'Justificatif de domicile Demo Gamma',
    'doc-shareholders-agreement': 'Pacte d’actionnaires',
    'doc-spv-register-extract': 'Extrait de registre SPV',
    'doc-subscription-bulletin': 'Bulletin de souscription',
    'doc-target-legal-pack': 'Dossier juridique cible',
    'doc-wire-instructions': 'Dossier instructions de virement',
  },
} as const satisfies FixtureText

const englishLabels = {
  commitmentLifecycle: {
    active: 'Active',
    approved: 'Approved',
    cancelled: 'Cancelled',
    contracting: 'Contracting',
    draft: 'Draft',
    part_signed: 'Part signed',
    pending_review: 'Pending review',
    reconciled: 'Reconciled',
    refunded: 'Refunded',
    rejected: 'Rejected',
    signature_sent: 'Signature sent',
    signed: 'Signed',
    submitted: 'Submitted',
    wire_instructions_sent: 'Wire instructions sent',
    wire_matched: 'Wire matched',
    wire_pending: 'Wire pending',
    wire_received: 'Wire received',
    withdrawn: 'Withdrawn',
  },
  dealLifecycle: {
    awaiting_wires: 'Awaiting wires',
    cancelled: 'Cancelled',
    closed: 'Closed',
    collecting_commitments: 'Collecting commitments',
    contracting: 'Contracting',
    closing_review: 'Closing review',
    draft: 'Draft',
    exited: 'Exited',
    internal_review: 'Internal review',
    open_for_interests: 'Open for interests',
    open_for_preview: 'Open for preview',
    partially_exited: 'Partially exited',
    portfolio_active: 'Portfolio active',
    reviewing_commitments: 'Reviewing commitments',
  },
  identityStatus: {
    approved: 'Approved',
    blocked: 'Blocked',
    expired: 'Expired',
    in_progress: 'In progress',
    not_started: 'Not started',
    pending_review: 'Pending review',
    rejected: 'Rejected',
  },
  kybMissing: 'KYB status missing',
  readinessDimensions: {
    capital_reconciliation: 'Capital reconciliation',
    documents: 'Documents',
    investor_identity: 'Investor identity',
    signatures: 'Signatures',
    vehicle_setup: 'Vehicle setup',
    wires: 'Wires',
  },
  signatureStatus: {
    completed: 'Completed',
    declined: 'Declined',
    expired: 'Expired',
    failed: 'Failed',
    not_sent: 'Not sent',
    part_signed: 'Part signed',
    prepared: 'Prepared',
    sent: 'Sent',
    viewed: 'Viewed',
  },
  wireStatus: {
    failed: 'Failed',
    instructions_sent: 'Instructions sent',
    matched: 'Matched',
    not_requested: 'Not requested',
    partially_matched: 'Partially matched',
    pending: 'Pending',
    received: 'Received',
    reconciled: 'Reconciled',
    returned: 'Returned',
    under_review: 'Under review',
    unmatched: 'Unmatched',
  },
} as const satisfies OperationalCenterCopy['labels']

const frenchLabels = {
  commitmentLifecycle: {
    active: 'Actif',
    approved: 'Approuvé',
    cancelled: 'Annulé',
    contracting: 'Contractualisation',
    draft: 'Brouillon',
    part_signed: 'Partiellement signé',
    pending_review: 'En revue',
    reconciled: 'Rapproché',
    refunded: 'Remboursé',
    rejected: 'Rejeté',
    signature_sent: 'Signature envoyée',
    signed: 'Signé',
    submitted: 'Soumis',
    wire_instructions_sent: 'Instructions envoyées',
    wire_matched: 'Virement rapproché',
    wire_pending: 'Virement en attente',
    wire_received: 'Virement reçu',
    withdrawn: 'Retiré',
  },
  dealLifecycle: {
    awaiting_wires: 'En attente des virements',
    cancelled: 'Annulé',
    closed: 'Clôturé',
    collecting_commitments: 'Collecte des engagements',
    contracting: 'Contractualisation',
    closing_review: 'Revue de clôture',
    draft: 'Brouillon',
    exited: 'Sorti',
    internal_review: 'Revue interne',
    open_for_interests: 'Ouvert aux intérêts',
    open_for_preview: 'Ouvert en aperçu',
    partially_exited: 'Sortie partielle',
    portfolio_active: 'Portefeuille actif',
    reviewing_commitments: 'Revue des engagements',
  },
  identityStatus: {
    approved: 'Approuvé',
    blocked: 'Bloqué',
    expired: 'Expiré',
    in_progress: 'En cours',
    not_started: 'Non démarré',
    pending_review: 'En revue',
    rejected: 'Rejeté',
  },
  kybMissing: 'Statut KYB manquant',
  readinessDimensions: {
    capital_reconciliation: 'Rapprochement capital',
    documents: 'Documents',
    investor_identity: 'Identité investisseur',
    signatures: 'Signatures',
    vehicle_setup: 'Configuration véhicule',
    wires: 'Virements',
  },
  signatureStatus: {
    completed: 'Terminée',
    declined: 'Refusée',
    expired: 'Expirée',
    failed: 'Échouée',
    not_sent: 'Non envoyée',
    part_signed: 'Partiellement signée',
    prepared: 'Préparée',
    sent: 'Envoyée',
    viewed: 'Consultée',
  },
  wireStatus: {
    failed: 'Échoué',
    instructions_sent: 'Instructions envoyées',
    matched: 'Rapproché',
    not_requested: 'Non demandé',
    partially_matched: 'Partiellement rapproché',
    pending: 'En attente',
    received: 'Reçu',
    reconciled: 'Rapproché',
    returned: 'Retourné',
    under_review: 'En revue',
    unmatched: 'Non rapproché',
  },
} as const satisfies OperationalCenterCopy['labels']

const operationalCenterCopyByLocale = {
  'en-US': {
    fixture: englishFixtureText,
    labels: englishLabels,
  },
  'fr-FR': {
    fixture: frenchFixtureText,
    labels: frenchLabels,
  },
} as const satisfies Record<AppLocale, OperationalCenterCopy>
