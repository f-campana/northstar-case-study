import 'server-only'

import type { AuthorizedDealReadContext } from '../auth/policy'
import {
  NORTHSTAR_DEAL_SLUG,
  northstarOperationalFixture,
} from './fixtures/northstar-energy.fixture'
import {
  getNorthstarLargeCommitmentsFixture,
  NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG,
} from './fixtures/northstar-large-commitments.fixture'
import type {
  DealOperationalCenterSlug,
  DealOperationalCenterSource,
} from './operational-center-source'

export type AuthorizedDealOperationalCenterRead = {
  readonly slug: DealOperationalCenterSlug
  readonly access: AuthorizedDealReadContext
}

export type DealOperationalCenterRepository = {
  readonly findOperationalCenterBySlug: (
    input: AuthorizedDealOperationalCenterRead,
  ) => Promise<DealOperationalCenterSource | null>
}

export const fixtureDealOperationalCenterRepository: DealOperationalCenterRepository = {
  async findOperationalCenterBySlug({ slug }) {
    if (slug === NORTHSTAR_DEAL_SLUG) {
      return structuredClone(northstarOperationalFixture)
    }

    if (
      slug === NORTHSTAR_LARGE_COMMITMENTS_DEAL_SLUG &&
      process.env.NORTHSTAR_E2E_LARGE_COMMITMENTS === '1'
    ) {
      return structuredClone(getNorthstarLargeCommitmentsFixture())
    }

    return null
  },
}
