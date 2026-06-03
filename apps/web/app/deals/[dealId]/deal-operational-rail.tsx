import type { ReactNode } from 'react'

import type { DealProgressPanelViewModel } from './deal-progress-panel-adapter'
import { DealProgressPanelRouter } from './deal-progress-panel-router'

type DealOperationalRailProps = {
  readonly children?: ReactNode
  readonly dealSlug: string
  readonly progressPanel: DealProgressPanelViewModel
}

export function DealOperationalRail({
  children,
  dealSlug,
  progressPanel,
}: DealOperationalRailProps) {
  return (
    <aside
      aria-label={progressPanel.labels.title}
      className="grid content-start gap-3 lg:sticky lg:top-5"
      data-slot="deal-operational-rail"
    >
      <DealProgressPanelRouter dealSlug={dealSlug} progressPanel={progressPanel} />

      {children}
    </aside>
  )
}

export const DealOperationalRailCard = ({
  children,
  title,
}: {
  readonly children: ReactNode
  readonly title: string
}) => (
  <section className="rounded-lg border border-border bg-background p-4 shadow-card">
    <h2 className="text-sm font-semibold text-foreground">{title}</h2>
    {children}
  </section>
)

export const DealOperationalRailMetrics = ({ children }: { readonly children: ReactNode }) => (
  <div className="mt-3 grid gap-2 text-sm">{children}</div>
)

export const DealOperationalRailMetric = ({
  label,
  value,
}: {
  readonly label: string
  readonly value: string
}) => (
  <div className="flex items-end justify-between gap-3 rounded-md border border-border bg-muted/45 px-3 py-2">
    <span className="text-xs font-medium text-muted-foreground">{label}</span>
    <span className="font-mono text-sm font-semibold tabular-nums text-foreground">{value}</span>
  </div>
)
