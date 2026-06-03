import type { PendingCommitmentDTO } from './operational-center-dto'
import { type MoneySerializationResult, money } from './operational-center-money'
import type { PendingCommitmentSource } from './operational-center-source'

export const mapPendingCommitment = (
  pendingCommitment: PendingCommitmentSource,
): MoneySerializationResult<PendingCommitmentDTO> =>
  money(
    pendingCommitment.commitmentAmountCents,
    `pendingCommitments.${pendingCommitment.id}.commitment`,
  ).map((commitmentAmount) => ({
    action: pendingCommitment.action,
    commitmentAmount,
    entityName: pendingCommitment.entityName,
    id: pendingCommitment.id,
    investorName: pendingCommitment.investorName,
    status: pendingCommitment.status,
    submittedAt: pendingCommitment.submittedAt,
    ...(pendingCommitment.investorEmail === undefined
      ? {}
      : { investorEmail: pendingCommitment.investorEmail }),
  }))
