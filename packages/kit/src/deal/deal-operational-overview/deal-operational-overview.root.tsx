import { cn } from '@repo/ui/lib/utils'

import {
  getOperationalBlockerTotal,
  getOperationalReadinessState,
} from './deal-operational-overview.model'
import type { DealOperationalOverviewRootProps } from './deal-operational-overview.types'

export const DealOperationalOverviewRoot = ({
  busy,
  children,
  className,
  state,
  ...sectionProps
}: DealOperationalOverviewRootProps) => (
  <section
    {...sectionProps}
    aria-busy={busy ?? (state?.kind === 'loading' ? true : undefined)}
    className={cn(
      'w-full overflow-hidden rounded-lg border border-border/70 bg-card text-card-foreground shadow-card',
      className,
    )}
    data-readiness-state={state ? getOperationalReadinessState(state) : undefined}
    data-slot="deal-operational-overview"
    data-state={state?.kind}
    data-total-blocker-count={
      state?.kind === 'ready'
        ? getOperationalBlockerTotal(state.readiness.blockerCounts)
        : undefined
    }
    data-visible-blocker-count={state?.kind === 'ready' ? state.blockers.length : undefined}
  >
    {children}
  </section>
)
