import { getClosingBlockerSeverityTone } from '@repo/domain'

import type { OperationalCenterCopy } from './operational-center-copy'
import type { ClosingBlockerSource } from './operational-center-source'

export const mapBlocker = (blocker: ClosingBlockerSource, copy: OperationalCenterCopy) => ({
  description: copy.fixture.blockers[blocker.id]?.description ?? blocker.description,
  id: blocker.id,
  owner: blocker.owner,
  relatedDocumentIds: blocker.relatedDocumentIds,
  relatedInvestorIds: blocker.relatedInvestorIds,
  resolved: blocker.resolved,
  routeHint: blocker.routeHint,
  severity: blocker.severity,
  title: copy.fixture.blockers[blocker.id]?.title ?? blocker.title,
  tone: getClosingBlockerSeverityTone(blocker.severity),
  type: blocker.type,
})
