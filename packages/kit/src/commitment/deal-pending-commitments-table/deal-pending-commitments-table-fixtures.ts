import type {
  DealPendingCommitmentsTableLabels,
  PendingCommitmentRow,
} from './deal-pending-commitments-table.types'

export const dealPendingCommitmentsTableLabels = {
  actions: {
    approveLabel: (row) => `Approve ${row.investorName} commitment`,
    approveText: 'Approve',
    rejectLabel: (row) => `Reject ${row.investorName} commitment`,
    rejectText: 'Reject',
  },
  columns: {
    actions: 'Actions',
    commitment: 'Commitment',
    entity: 'Entity',
    investor: 'Investor',
    status: 'Status',
    submitted: 'Submitted',
  },
  loadingLabel: 'Loading pending commitment',
  subtitle: 'Review submitted commitments before they enter operational readiness.',
  title: 'Pending commitments',
} satisfies DealPendingCommitmentsTableLabels

export const pendingCommitmentRows = [
  {
    commitmentLabel: '750 000,00 EUR',
    commitmentSortValue: 75_000_000,
    entityName: 'Demo Submission Alpha SLP',
    id: 'pending-solaris-growth',
    investorInitials: 'SG',
    investorMeta: 'ops@demo-submission-alpha.example',
    investorName: 'Demo Submission Alpha',
    action: {
      kind: 'available',
    },
    status: {
      label: 'Submitted',
      sortValue: 0,
      tone: 'pending',
    },
    submittedLabel: 'Submitted May 16, 2026',
  },
  {
    commitmentLabel: '450 000,00 EUR',
    commitmentSortValue: 45_000_000,
    entityName: 'Demo Submission Beta',
    id: 'pending-cedar-ridge',
    investorInitials: 'CR',
    investorMeta: 'closing@demo-submission-beta.example',
    investorName: 'Demo Submission Beta',
    action: {
      kind: 'available',
    },
    status: {
      label: 'Under review',
      sortValue: 1,
      tone: 'info',
    },
    submittedLabel: 'Submitted May 15, 2026',
  },
  {
    action: {
      kind: 'disabled',
      reason: 'Awaiting source-of-funds upload',
    },
    commitmentLabel: '300 000,00 EUR',
    commitmentSortValue: 30_000_000,
    entityName: 'Demo Submission Gamma',
    id: 'pending-valmont-trust',
    investorInitials: 'VF',
    investorMeta: 'familyoffice@demo-submission-gamma.example',
    investorName: 'Demo Submission Gamma',
    status: {
      label: 'Needs information',
      sortValue: 2,
      tone: 'attention',
    },
    submittedLabel: 'Submitted May 14, 2026',
  },
] satisfies readonly PendingCommitmentRow[]

export const longPendingCommitmentRows = [
  {
    commitmentLabel: '1 250 000,00 EUR',
    commitmentSortValue: 125_000_000,
    entityName:
      'Very Long Institutional Investor Entity Name With Multiple Jurisdictional Suffixes SLP',
    id: 'pending-long-text',
    investorInitials: 'VL',
    investorMeta: 'operations-and-closing-review-team@very-long-investor-name.example',
    investorName:
      'Very Long Institutional Investor Name That Should Truncate Within The Pending Queue',
    action: {
      kind: 'available',
    },
    status: {
      label: 'Submitted',
      tone: 'pending',
    },
    submittedLabel: 'Submitted May 16, 2026 at 09:30',
  },
] satisfies readonly PendingCommitmentRow[]
