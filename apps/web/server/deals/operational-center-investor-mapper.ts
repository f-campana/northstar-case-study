import type { OperationalCenterCopy } from './operational-center-copy'
import type { InvestorOperationDTO, MoneyMinorUnitsDTO } from './operational-center-dto'
import { type MoneySerializationResult, money } from './operational-center-money'
import { deriveInvestorReadinessState } from './operational-center-readiness'
import type { ClosingBlockerSource, InvestorOperationSource } from './operational-center-source'

export const mapInvestor = (
  investor: InvestorOperationSource,
  blockers: readonly ClosingBlockerSource[],
  copy: OperationalCenterCopy,
): MoneySerializationResult<InvestorOperationDTO> => {
  const unresolvedBlockersById = new Map(
    blockers.filter((blocker) => !blocker.resolved).map((blocker) => [blocker.id, blocker]),
  )
  const investorBlockers = investor.blockerIds
    .map((blockerId) => unresolvedBlockersById.get(blockerId))
    .filter((blocker): blocker is ClosingBlockerSource => blocker !== undefined)

  return money(investor.commitmentAmountCents, `investors.${investor.id}.commitment`).map(
    (commitmentAmount) =>
      buildInvestorOperation({
        commitmentAmount,
        copy,
        investor,
        investorBlockers,
      }),
  )
}

const buildInvestorOperation = ({
  commitmentAmount,
  copy,
  investor,
  investorBlockers,
}: {
  readonly investor: InvestorOperationSource
  readonly investorBlockers: readonly ClosingBlockerSource[]
  readonly commitmentAmount: MoneyMinorUnitsDTO
  readonly copy: OperationalCenterCopy
}): InvestorOperationDTO => {
  const entity =
    investor.legalEntityName === undefined
      ? ({ kind: 'individual' } as const)
      : {
          kind: 'legal_entity' as const,
          legalEntity: {
            kyb:
              investor.kybStatus === undefined
                ? {
                    kind: 'missing' as const,
                    statusLabel: copy.labels.kybMissing,
                  }
                : {
                    kind: 'available' as const,
                    status: investor.kybStatus,
                    statusLabel: copy.labels.identityStatus[investor.kybStatus],
                  },
            name: investor.legalEntityName,
          },
        }

  return {
    blockerIds: investor.blockerIds,
    commitmentAmount,
    commitmentStatus: investor.commitmentStatus,
    commitmentStatusLabel: copy.labels.commitmentLifecycle[investor.commitmentStatus],
    documentIds: investor.documentIds,
    entity,
    id: investor.id,
    investorName: investor.investorName,
    kycStatus: investor.kycStatus,
    kycStatusLabel: copy.labels.identityStatus[investor.kycStatus],
    readinessState: deriveInvestorReadinessState(investor, investorBlockers),
    signatureStatus: investor.signatureStatus,
    signatureStatusLabel: copy.labels.signatureStatus[investor.signatureStatus],
    wireStatus: investor.wireStatus,
    wireStatusLabel: copy.labels.wireStatus[investor.wireStatus],
    ...(investor.investorEmail === undefined ? {} : { investorEmail: investor.investorEmail }),
    ...(investor.lastActivityAt === undefined ? {} : { lastActivityAt: investor.lastActivityAt }),
  }
}
