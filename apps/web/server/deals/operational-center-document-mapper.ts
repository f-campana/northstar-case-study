import type { OperationalCenterCopy } from './operational-center-copy'
import type { DocumentRequirementDTO } from './operational-center-dto'
import type { DocumentRequirementSource } from './operational-center-source'

export const mapDocuments = (
  documents: readonly DocumentRequirementSource[],
  copy: OperationalCenterCopy,
): readonly DocumentRequirementDTO[] =>
  documents.map((document) => ({
    category: document.category,
    closingImpact: mapClosingImpact(document),
    groupId: document.groupId,
    id: document.id,
    label: copy.fixture.documents[document.id] ?? document.label,
    owner: document.owner,
    requirement: document.required ? { kind: 'required' } : { kind: 'optional' },
    status: document.status,
    ...(document.dueDate === undefined ? {} : { dueDate: document.dueDate }),
    ...(document.lastActivityAt === undefined ? {} : { lastActivityAt: document.lastActivityAt }),
    ...(document.relatedInvestorId === undefined
      ? {}
      : { relatedInvestorId: document.relatedInvestorId }),
  }))

const mapClosingImpact = (
  document: DocumentRequirementSource,
): DocumentRequirementDTO['closingImpact'] => {
  if (document.blocksClosing) {
    return { kind: 'blocks_closing' }
  }

  return document.status === 'approved'
    ? { kind: 'cleared_for_closing' }
    : { kind: 'does_not_block_closing' }
}
