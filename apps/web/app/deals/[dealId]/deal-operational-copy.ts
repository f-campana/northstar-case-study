import type { AppLocale } from '@/i18n/config'
import type { DealOperationalCenterDTO } from '@/server/deals'

type BlockerOwner = DealOperationalCenterDTO['blockers'][number]['owner']
type BlockerType = DealOperationalCenterDTO['blockers'][number]['type']
type DocumentRequirement = DealOperationalCenterDTO['documents']['requirements'][number]
type DocumentGroup = DealOperationalCenterDTO['documents']['groups'][number]

export const getDealOperationalCopy = (locale: AppLocale) => dealOperationalCopyByLocale[locale]

const englishCopy = {
  capital: {
    committedNotSigned: 'committed capital not yet signed',
    financeAcceptanceNotModeled: 'Finance acceptance is not modeled for matched funds.',
    financeStillNeedsMatch: 'Finance still needs to match received wires.',
    grossCommittedTarget: 'Gross committed / target',
    matchedFunds: 'Matched funds',
    matchedFundsFinancePending: 'Matched funds, finance reconciliation pending',
    matchedProgress: (percent: number) =>
      `${percent}% of received capital matched; finance acceptance pending`,
    netInvestableAfterFees: 'Net investable after fees',
    received: 'Received',
    signed: 'Signed',
    signedNotReceived: 'signed capital not yet received',
    signedNotReceivedShort: 'signed not received',
    unmatchedReceived: 'unmatched received',
    unreceivedSigned: 'Unreceived signed',
  },
  commitments: {
    columns: {
      actions: 'Actions',
      commitment: 'Commitment',
      investor: 'Investor',
      kycKyb: 'KYC/KYB',
      readiness: 'Readiness',
      reconciliation: 'Reconciliation',
      signature: 'Signature',
      status: 'Status',
      wire: 'Wire',
    },
    empty: {
      noDataDescription: 'Invited investors and submitted commitments will appear here.',
      noDataTitle: 'No commitments yet',
      noResultsDescription: 'Clear search or filters to return to all commitments.',
      noResultsTitle: 'No commitments match your search or filters',
    },
    filters: {
      completedKycKyb: 'Completed KYC/KYB',
      needsAttention: 'Needs attention',
      pendingKycKyb: 'Pending KYC/KYB',
      readyForClosing: 'Ready for closing review',
      signaturePending: 'Signature pending',
      wirePending: 'Wire pending',
    },
    footer: {
      emptyTotalCommittedLabel: 'No listed commitments',
      investorsLabel: (count: number) => `${count} ${count === 1 ? 'investor' : 'investors'}`,
      nextPageLabel: 'Next commitments page',
      previousPageLabel: 'Previous commitments page',
      rangeLabel: (start: number, end: number, total: number) => `${start}-${end} of ${total}`,
      rowsPerPageLabel: (pageSize: number) => `${pageSize} rows per page`,
      rowsPerPageOptionLabel: (pageSize: number) => `${pageSize} rows`,
    },
    inspectorTitle: 'Commitment details',
    inspectorDescription: 'Inspect investor readiness, blockers, evidence, and activity.',
    labels: {
      activityTitle: 'Recent investor activity',
      blockersTitle: 'Related blockers',
      documentsTitle: 'Related evidence',
      loadingInspector: 'Loading commitment inspector',
      noActivity: 'No recent investor activity.',
      noBlockers: 'No investor-specific blockers.',
      noDocuments: 'No related evidence.',
      noEmail: 'No email on file',
      noNextAction: 'No investor-specific action is open.',
      readinessTitle: 'Readiness breakdown',
      title: 'Commitment inspector',
    },
    nextAction: {
      blocker: (title: string) => `Review ${title} before closing review.`,
      finance: 'Review finance reconciliation before closing review.',
      identity: 'Review KYC/KYB status before closing review.',
      signature: 'Review signature status before closing review.',
      wire: 'Review wire status before closing review.',
    },
    readinessValues: {
      commitment: 'Commitment',
      expected: 'Expected',
      financeAccepted: 'Finance accepted',
      kybMissing: 'KYB missing',
      matchedFinancePending: 'Matched, finance pending',
      needsReview: 'Needs review',
      notReceived: 'Not received',
      notStarted: 'Not started',
      pending: 'Pending',
      reconciling: 'Reconciling',
      verified: 'Verified',
    },
    row: {
      groupLabels: {
        needsReview: 'Needs review',
        none: 'None',
        ready: 'Ready',
      },
      groupSummaryLabel: (label: string, count: number) =>
        `${label}: ${count} ${count === 1 ? 'investor' : 'investors'}`,
      openDetailsLabel: (investorName: string) => `Open ${investorName} commitment`,
      selectRowLabel: (investorName: string) => `Select ${investorName} commitment`,
    },
    selection: {
      selectAllVisibleLabel: 'Select all visible commitments',
    },
    subtitle: 'Investor readiness across KYC/KYB, signature, and wire',
    title: 'Commitments',
    toolbar: {
      searchPlaceholder: 'Search investors',
      selectedLabel: 'selected',
      workflowFiltersLabel: 'Workflow filters',
    },
  },
  documents: {
    blocking: {
      blocks_closing: 'Blocks closing',
      cleared_for_closing: 'Cleared for closing',
      does_not_block_closing: 'Does not block closing',
    },
    categories: {
      corporate_docs: 'Corporate documents',
      identity: 'Identity evidence',
      management_presentation: 'Management presentation',
      other: 'Document evidence',
      pitch_deck: 'Pitch deck',
      proof_of_address: 'Proof of address',
      shareholders_agreement: 'Shareholders agreement',
      source_of_funds: 'Source of funds',
      subscription_docs: 'Subscription documents',
      ubo_declaration: 'UBO declaration',
      wire_instructions: 'Wire instructions',
    },
    duePrefix: 'Due',
    groupDescriptions: {
      'group-generated-closing':
        'Documents generated for the close and sponsor-side execution package.',
      'group-investor-evidence':
        'Investor-provided evidence needed for KYC, KYB, and subscription checks.',
      'group-vehicle-setup': 'Evidence that the vehicle and target-side setup can support closing.',
    },
    labels: {
      documentBlockingLabel: 'Closing impact',
      documentDueLabel: 'Due',
      documentLastActivityLabel: 'Last activity',
      documentOwnerLabel: 'Owner',
      documentRelatedInvestorLabel: 'Related investor',
      documentRequirementLabel: 'Requirement',
      documentStatusLabel: 'Status',
      documentVisibilityLabel: 'Visibility',
      groupCountLabel: 'Items',
      groupVisibilityLabel: 'Visibility',
      groupsTitle: 'Evidence groups',
      loadingLabel: 'Loading documents evidence',
      noGroupDocumentsLabel: 'No evidence items in this group.',
      noGroupsLabel: 'No document evidence is ready for display.',
      subtitle:
        'Closing evidence across generated documents, investor evidence, and vehicle setup.',
      summaryTitle: 'Evidence summary',
      title: 'Documents',
    },
    owners: {
      deal: 'Deal',
      fund: 'Fund',
      investor: 'Investor',
      legal_entity: 'Legal entity',
      spv: 'SPV',
    },
    requirement: {
      optional: 'Optional',
      required: 'Required',
    },
    status: {
      approved: 'Approved',
      expired: 'Expired',
      missing: 'Missing',
      rejected: 'Rejected',
      under_review: 'Under review',
      uploaded: 'Uploaded',
    },
    summary: {
      approvedLabel: 'Approved',
      blockingCloseLabel: 'Blocking close',
      headlineLabel: (total: number, blocking: number, issues: number) =>
        `${total} ${total === 1 ? 'document' : 'documents'} | ${blocking} blocking close | ${issues} document ${
          issues === 1 ? 'issue' : 'issues'
        }`,
      missingLabel: 'Missing',
      rejectedExpiredLabel: 'Rejected/expired',
      totalLabel: 'Total',
      underReviewLabel: 'Under review',
    },
    updatedPrefix: 'Updated',
    visibility: {
      internal: 'Internal operations',
      investor_visible: 'Investor-visible data room',
      protected: 'Protected close room',
    },
  },
  header: {
    description: (companyName: string, vehicleName: string, jurisdiction: string) =>
      `${companyName} closing operations for ${vehicleName} in ${jurisdiction}.`,
    vehicleValue: (vehicleName: string, jurisdiction: string) => `${vehicleName} - ${jurisdiction}`,
  },
  overview: {
    labels: {
      activityTitle: 'Latest activity',
      blockerCountsLabel: 'Blocker counts by severity',
      blockerDocumentsLabel: 'Documents',
      blockerDueLabel: 'Due',
      blockerInvestorsLabel: 'Investors',
      blockerOwnerLabel: 'Owner',
      blockerSurfaceLabel: 'Surface',
      blockersTitle: 'Priority blockers',
      capitalEconomicsTitle: 'Net economics',
      capitalMetricsTitle: 'Exception evidence',
      capitalProgressAriaLabel: 'Capital reconciliation progress',
      capitalTitle: 'Capital reconciliation',
      dimensionsTitle: 'Readiness dimensions',
      loadingLabel: 'Loading operational overview',
      nextActionLabel: 'Next action',
      noActivityLabel: 'No recent operational activity.',
      noBlockersLabel: 'No priority blockers are open.',
      readinessTitle: 'Closing readiness',
      subtitle:
        'Close-readiness view for priority blockers, capital exceptions, and recent movement.',
      title: 'Overview',
    },
  },
  progress: {
    adminOnly: 'Admin-only deal workspace',
    capitalBreakdownLabel: 'Gross committed breakdown',
    capitalCompositionLabel: 'Gross committed composition',
    entryFees: 'Entry fees',
    progressAriaLabel: 'Deal capital progress',
    progressCappedLabel: 'capped',
    publicWorkspace: 'Public deal workspace',
    restricted: (count: number) => `${count} access requests pending`,
    progressDataStaleDescription: (generatedAt: string) =>
      `Snapshot generated ${generatedAt}; refresh before acting on close readiness.`,
    progressDataStaleLabel: 'Progress data may be stale',
    reviewAccessRequests: (count: number) =>
      `Open commitments queue (${count} access requests pending)`,
    inviteInvestors: 'Invite investors',
    spvFees: 'SPV fees',
    targetCloseOverdueDescription: (targetCloseDate: string, generatedAt: string) =>
      `Target close passed ${targetCloseDate}; fixture snapshot was generated ${generatedAt}.`,
    targetCloseOverdueLabel: 'Target close is overdue',
    title: 'Deal progression',
  },
  readiness: {
    dimensionNoBlockersReady: 'No open blockers in this readiness dimension.',
    dimensionNeedsSourceReview:
      'Source operations still need review before this dimension can be marked ready.',
    dimensionBlocked: (count: number) =>
      `${count} ${count === 1 ? 'blocker' : 'blockers'} blocking this readiness dimension.`,
    dimensionAttention: (count: number) =>
      `${count} ${count === 1 ? 'blocker' : 'blockers'} need operator attention before close.`,
    labels: {
      attention: 'Attention needed',
      blocked: 'Blocked',
      not_started: 'Not started',
      ready: 'Ready',
    },
    nextAction: {
      attention: 'Review operational exceptions before close',
      blocked: 'Resolve blocking operational exceptions before close',
      not_started: 'Start operational readiness review',
      ready: 'Proceed to closing review',
    },
    operationalLabels: {
      attention: 'Attention needed',
      blocked: 'Blocked from close',
      not_started: 'Readiness not started',
      ready: 'Ready for closing review',
    },
  },
  routes: {
    about: 'Overview',
    commitments: 'Commitments',
    documents: 'Documents',
  },
  severity: {
    critical: 'Critical',
    info: 'Info',
    warning: 'Warning',
  },
  surfaces: {
    allocation: 'Capital allocation',
    compliance: 'Compliance',
    deadline: 'Closing readiness',
    document: 'Document operations',
    kyb: 'Investor identity',
    kyc: 'Investor identity',
    reconciliation: 'Capital reconciliation',
    signature: 'Signatures',
    wire: 'Wire operations',
  },
}

const frenchCopy = {
  capital: {
    committedNotSigned: 'capital engagé non signé',
    financeAcceptanceNotModeled:
      'L’acceptation finance n’est pas modélisée pour les fonds rapprochés.',
    financeStillNeedsMatch: 'La finance doit encore rapprocher les virements reçus.',
    grossCommittedTarget: 'Engagement brut / cible',
    matchedFunds: 'Fonds rapprochés',
    matchedFundsFinancePending: 'Fonds rapprochés, rapprochement finance en attente',
    matchedProgress: (percent: number) =>
      `${percent}% du capital reçu rapproché; acceptation finance en attente`,
    netInvestableAfterFees: 'Net investissable après frais',
    received: 'Reçu',
    signed: 'Signé',
    signedNotReceived: 'capital signé non reçu',
    signedNotReceivedShort: 'signé non reçu',
    unmatchedReceived: 'reçu non rapproché',
    unreceivedSigned: 'Signé non reçu',
  },
  commitments: {
    columns: {
      actions: 'Actions',
      commitment: 'Engagement',
      investor: 'Investisseur',
      kycKyb: 'KYC/KYB',
      readiness: 'Préparation',
      reconciliation: 'Rapprochement',
      signature: 'Signature',
      status: 'Statut',
      wire: 'Virement',
    },
    empty: {
      noDataDescription: 'Les investisseurs invités et engagements soumis apparaîtront ici.',
      noDataTitle: 'Aucun engagement',
      noResultsDescription:
        'Effacez la recherche ou les filtres pour revenir à tous les engagements.',
      noResultsTitle: 'Aucun engagement ne correspond à la recherche ou aux filtres',
    },
    filters: {
      completedKycKyb: 'KYC/KYB terminé',
      needsAttention: 'Attention requise',
      pendingKycKyb: 'KYC/KYB en attente',
      readyForClosing: 'Prêt pour revue de clôture',
      signaturePending: 'Signature en attente',
      wirePending: 'Virement en attente',
    },
    footer: {
      emptyTotalCommittedLabel: 'Aucun engagement listé',
      investorsLabel: (count: number) =>
        `${count} ${count === 1 ? 'investisseur' : 'investisseurs'}`,
      nextPageLabel: 'Page suivante des engagements',
      previousPageLabel: 'Page précédente des engagements',
      rangeLabel: (start: number, end: number, total: number) => `${start}-${end} sur ${total}`,
      rowsPerPageLabel: (pageSize: number) => `${pageSize} lignes par page`,
      rowsPerPageOptionLabel: (pageSize: number) => `${pageSize} lignes`,
    },
    inspectorTitle: 'Détails de l’engagement',
    inspectorDescription:
      'Inspecter la préparation investisseur, les blocages, les preuves et l’activité.',
    labels: {
      activityTitle: 'Activité investisseur récente',
      blockersTitle: 'Blocages liés',
      documentsTitle: 'Preuves liées',
      loadingInspector: 'Chargement de l’inspecteur engagement',
      noActivity: 'Aucune activité investisseur récente.',
      noBlockers: 'Aucun blocage spécifique à l’investisseur.',
      noDocuments: 'Aucune preuve liée.',
      noEmail: 'Aucun email renseigné',
      noNextAction: 'Aucune action spécifique à l’investisseur.',
      readinessTitle: 'Détail de préparation',
      title: 'Inspecteur engagement',
    },
    nextAction: {
      blocker: (title: string) => `Revoir ${title} avant la revue de clôture.`,
      finance: 'Revoir le rapprochement finance avant la revue de clôture.',
      identity: 'Revoir le statut KYC/KYB avant la revue de clôture.',
      signature: 'Revoir le statut de signature avant la revue de clôture.',
      wire: 'Revoir le statut de virement avant la revue de clôture.',
    },
    readinessValues: {
      commitment: 'Engagement',
      expected: 'Attendu',
      financeAccepted: 'Finance acceptée',
      kybMissing: 'KYB manquant',
      matchedFinancePending: 'Rapproché, finance en attente',
      needsReview: 'Revue requise',
      notReceived: 'Non reçu',
      notStarted: 'Non démarré',
      pending: 'En attente',
      reconciling: 'Rapprochement en cours',
      verified: 'Vérifié',
    },
    row: {
      groupLabels: {
        needsReview: 'Revue requise',
        none: 'Aucun',
        ready: 'Pret',
      },
      groupSummaryLabel: (label: string, count: number) =>
        `${label}: ${count} ${count === 1 ? 'investisseur' : 'investisseurs'}`,
      openDetailsLabel: (investorName: string) => `Ouvrir l’engagement de ${investorName}`,
      selectRowLabel: (investorName: string) => `Sélectionner l’engagement de ${investorName}`,
    },
    selection: {
      selectAllVisibleLabel: 'Sélectionner tous les engagements visibles',
    },
    subtitle: 'Préparation investisseurs sur KYC/KYB, signature et virement',
    title: 'Engagements',
    toolbar: {
      searchPlaceholder: 'Rechercher des investisseurs',
      selectedLabel: 'sélectionné',
      workflowFiltersLabel: 'Filtres workflow',
    },
  },
  documents: {
    blocking: {
      blocks_closing: 'Bloque la clôture',
      cleared_for_closing: 'Validé pour clôture',
      does_not_block_closing: 'Ne bloque pas la clôture',
    },
    categories: {
      corporate_docs: 'Documents corporate',
      identity: 'Justificatif identité',
      management_presentation: 'Présentation management',
      other: 'Justificatif documentaire',
      pitch_deck: 'Pitch deck',
      proof_of_address: 'Justificatif de domicile',
      shareholders_agreement: 'Pacte actionnaires',
      source_of_funds: 'Origine des fonds',
      subscription_docs: 'Documents de souscription',
      ubo_declaration: 'Déclaration UBO',
      wire_instructions: 'Instructions de virement',
    },
    duePrefix: 'Échéance',
    groupDescriptions: {
      'group-generated-closing':
        'Documents générés pour la clôture et le dossier d’exécution sponsor.',
      'group-investor-evidence':
        'Justificatifs fournis par les investisseurs pour les contrôles KYC, KYB et souscription.',
      'group-vehicle-setup':
        'Preuves que le véhicule et la configuration cible peuvent supporter la clôture.',
    },
    labels: {
      documentBlockingLabel: 'Impact clôture',
      documentDueLabel: 'Échéance',
      documentLastActivityLabel: 'Dernière activité',
      documentOwnerLabel: 'Responsable',
      documentRelatedInvestorLabel: 'Investisseur lié',
      documentRequirementLabel: 'Exigence',
      documentStatusLabel: 'Statut',
      documentVisibilityLabel: 'Visibilité',
      groupCountLabel: 'Éléments',
      groupVisibilityLabel: 'Visibilité',
      groupsTitle: 'Groupes de preuves',
      loadingLabel: 'Chargement des preuves documentaires',
      noGroupDocumentsLabel: 'Aucun élément de preuve dans ce groupe.',
      noGroupsLabel: 'Aucune preuve documentaire n’est prête à être affichée.',
      subtitle:
        'Preuves de clôture sur documents générés, justificatifs investisseurs et véhicule.',
      summaryTitle: 'Synthèse des preuves',
      title: 'Documents',
    },
    owners: {
      deal: 'Deal',
      fund: 'Fonds',
      investor: 'Investisseur',
      legal_entity: 'Entité juridique',
      spv: 'SPV',
    },
    requirement: {
      optional: 'Optionnel',
      required: 'Requis',
    },
    status: {
      approved: 'Approuvé',
      expired: 'Expiré',
      missing: 'Manquant',
      rejected: 'Rejeté',
      under_review: 'En revue',
      uploaded: 'Téléversé',
    },
    summary: {
      approvedLabel: 'Approuvés',
      blockingCloseLabel: 'Bloquants clôture',
      headlineLabel: (total: number, blocking: number, issues: number) =>
        `${total} ${total === 1 ? 'document' : 'documents'} | ${blocking} bloquants clôture | ${issues} ${
          issues === 1 ? 'problème document' : 'problèmes document'
        }`,
      missingLabel: 'Manquants',
      rejectedExpiredLabel: 'Rejetés/expirés',
      totalLabel: 'Total',
      underReviewLabel: 'En revue',
    },
    updatedPrefix: 'Mis à jour',
    visibility: {
      internal: 'Opérations internes',
      investor_visible: 'Data room investisseur',
      protected: 'Espace clôture protégé',
    },
  },
  header: {
    description: (companyName: string, vehicleName: string, jurisdiction: string) =>
      `Opérations de clôture ${companyName} pour ${vehicleName} au ${jurisdiction}.`,
    vehicleValue: (vehicleName: string, jurisdiction: string) => `${vehicleName} - ${jurisdiction}`,
  },
  overview: {
    labels: {
      activityTitle: 'Dernière activité',
      blockerCountsLabel: 'Blocages par sévérité',
      blockerDocumentsLabel: 'Documents',
      blockerDueLabel: 'Échéance',
      blockerInvestorsLabel: 'Investisseurs',
      blockerOwnerLabel: 'Responsable',
      blockerSurfaceLabel: 'Surface',
      blockersTitle: 'Blocages prioritaires',
      capitalEconomicsTitle: 'Économie nette',
      capitalMetricsTitle: 'Preuves d’exception',
      capitalProgressAriaLabel: 'Progression du rapprochement capital',
      capitalTitle: 'Rapprochement capital',
      dimensionsTitle: 'Dimensions de préparation',
      loadingLabel: 'Chargement de la vue opérationnelle',
      nextActionLabel: 'Prochaine action',
      noActivityLabel: 'Aucune activité opérationnelle récente.',
      noBlockersLabel: 'Aucun blocage prioritaire ouvert.',
      readinessTitle: 'Préparation clôture',
      subtitle:
        'Vue de préparation clôture pour blocages, exceptions capital et mouvements récents.',
      title: 'Vue d’ensemble',
    },
  },
  progress: {
    adminOnly: 'Espace deal admin uniquement',
    capitalBreakdownLabel: 'Répartition de l’engagement brut',
    capitalCompositionLabel: 'Composition de l’engagement brut',
    entryFees: 'Frais d’entrée',
    progressAriaLabel: 'Progression capital du deal',
    progressCappedLabel: 'plafonné',
    publicWorkspace: 'Espace deal public',
    restricted: (count: number) => `${count} demandes d’accès en attente`,
    progressDataStaleDescription: (generatedAt: string) =>
      `Instantané généré ${generatedAt} ; actualisez avant d’agir sur la préparation clôture.`,
    progressDataStaleLabel: 'Les données de progression peuvent être obsolètes',
    reviewAccessRequests: (count: number) =>
      `Ouvrir la file engagements (${count} demandes d’accès en attente)`,
    inviteInvestors: 'Inviter des investisseurs',
    spvFees: 'Frais SPV',
    targetCloseOverdueDescription: (targetCloseDate: string, generatedAt: string) =>
      `La clôture cible est passée ${targetCloseDate} ; l’instantané fixture a été généré ${generatedAt}.`,
    targetCloseOverdueLabel: 'La clôture cible est dépassée',
    title: 'Progression du deal',
  },
  readiness: {
    dimensionNoBlockersReady: 'Aucun blocage ouvert sur cette dimension de préparation.',
    dimensionNeedsSourceReview:
      'Les opérations sources doivent encore être revues avant de marquer cette dimension prête.',
    dimensionBlocked: (count: number) =>
      `${count} ${count === 1 ? 'blocage bloque' : 'blocages bloquent'} cette dimension.`,
    dimensionAttention: (count: number) =>
      `${count} ${count === 1 ? 'blocage requiert' : 'blocages requièrent'} une attention avant clôture.`,
    labels: {
      attention: 'Attention requise',
      blocked: 'Bloqué',
      not_started: 'Non démarré',
      ready: 'Prêt',
    },
    nextAction: {
      attention: 'Revoir les exceptions opérationnelles avant clôture',
      blocked: 'Résoudre les exceptions bloquantes avant clôture',
      not_started: 'Démarrer la revue de préparation opérationnelle',
      ready: 'Passer à la revue de clôture',
    },
    operationalLabels: {
      attention: 'Attention requise',
      blocked: 'Bloqué pour clôture',
      not_started: 'Préparation non démarrée',
      ready: 'Prêt pour revue de clôture',
    },
  },
  routes: {
    about: 'Vue d’ensemble',
    commitments: 'Engagements',
    documents: 'Documents',
  },
  severity: {
    critical: 'Critique',
    info: 'Info',
    warning: 'À surveiller',
  },
  surfaces: {
    allocation: 'Allocation capital',
    compliance: 'Conformité',
    deadline: 'Préparation clôture',
    document: 'Opérations documents',
    kyb: 'Identité investisseur',
    kyc: 'Identité investisseur',
    reconciliation: 'Rapprochement capital',
    signature: 'Signatures',
    wire: 'Opérations virements',
  },
} satisfies typeof englishCopy

const dealOperationalCopyByLocale = {
  'en-US': englishCopy,
  'fr-FR': frenchCopy,
} as const satisfies Record<AppLocale, typeof englishCopy>

export type DealOperationalCopy = typeof englishCopy
export type DealOperationalCopyLocale = keyof typeof dealOperationalCopyByLocale
export type DocumentEvidenceCopy = DealOperationalCopy['documents']
export type ReadinessCopy = DealOperationalCopy['readiness']
export type CapitalCopy = DealOperationalCopy['capital']
export type BlockerCopy = Pick<DealOperationalCopy, 'severity' | 'surfaces'>
export type DocumentRequirementKind = keyof DocumentEvidenceCopy['requirement']
export type DocumentClosingImpactKind = keyof DocumentEvidenceCopy['blocking']
export type DocumentStatusKind = keyof DocumentEvidenceCopy['status']
export type DocumentOwnerKind = keyof DocumentEvidenceCopy['owners']
export type DocumentCategoryKind = keyof DocumentEvidenceCopy['categories']
export type DocumentVisibilityKind = keyof DocumentEvidenceCopy['visibility']
export type ReadinessStateKey = keyof DealOperationalCopy['readiness']['labels']
export type SeverityKey = keyof DealOperationalCopy['severity']
export type BlockerOwnerKey = BlockerOwner
export type BlockerTypeKey = BlockerType
export type DocumentRequirementDTO = DocumentRequirement
export type DocumentGroupDTO = DocumentGroup
