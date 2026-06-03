import { Badge } from '@repo/ui/components/badge'
import { cn } from '@repo/ui/lib/utils'
import type { CSSProperties, ReactNode } from 'react'

export type DealWorkspaceHeaderBadgeTone = 'info' | 'success' | 'pending' | 'attention' | 'danger'

export type DealWorkspaceHeaderBadge = {
  readonly label: string
  readonly tone: DealWorkspaceHeaderBadgeTone
}

export type DealWorkspaceHeaderMetric = {
  readonly id: string
  readonly icon?: ReactNode
  readonly label: string
  readonly value: string
}

export type DealWorkspaceHeaderProps = {
  readonly actions?: ReactNode
  readonly backgroundImageSrc?: string | undefined
  readonly badges: readonly DealWorkspaceHeaderBadge[]
  readonly brandMark: ReactNode
  readonly className?: string | undefined
  readonly description?: string | undefined
  readonly eyebrow: string
  readonly metrics: readonly DealWorkspaceHeaderMetric[]
  readonly tabs: ReactNode
  readonly title: string
}

const badgeToneClasses = {
  attention: 'border-command-segment-spv-fees/70 bg-command-muted/80 text-command-segment-spv-fees',
  danger: 'border-status-danger-border/70 bg-command-muted/80 text-status-danger-border',
  info: 'border-command-segment-entry-fees/70 bg-command-muted/80 text-command-segment-entry-fees',
  pending: 'border-command-segment-neutral/60 bg-command-muted/80 text-command-segment-neutral',
  success: 'border-command-progress/70 bg-command-muted/80 text-command-progress',
} as const satisfies Record<DealWorkspaceHeaderBadgeTone, string>

export const DealWorkspaceHeader = ({
  actions,
  backgroundImageSrc,
  badges,
  brandMark,
  className,
  description,
  eyebrow,
  metrics,
  tabs,
  title,
}: DealWorkspaceHeaderProps) => (
  <header
    className={cn(
      'overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-card',
      className,
    )}
    data-slot="deal-workspace-header"
  >
    <div
      className="relative isolate overflow-hidden rounded-t-[inherit] bg-command px-4 py-5 text-command-foreground sm:px-5 lg:px-6"
      data-slot="deal-workspace-header-hero"
    >
      {backgroundImageSrc ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-30 bg-cover bg-center opacity-[0.56] saturate-125 contrast-125"
          data-slot="deal-workspace-header-background"
          style={{ backgroundImage: `url("${backgroundImageSrc}")` } as CSSProperties}
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,var(--command)_0%,var(--command)_14%,var(--command-progress-muted)_34%,var(--command-muted)_52%,var(--command-progress-muted)_70%,var(--command)_91%,var(--command)_100%)] opacity-[0.96]"
        data-slot="deal-workspace-header-overlay"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(116deg,transparent_0%,transparent_18%,var(--command-muted)_18%,var(--command-muted)_34%,transparent_34%,transparent_100%),linear-gradient(72deg,transparent_0%,transparent_56%,var(--command-progress-muted)_56%,var(--command-progress-muted)_70%,transparent_70%,transparent_100%)] opacity-[0.32]"
        data-slot="deal-workspace-header-shade"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_8%,var(--command-muted),transparent_25%),radial-gradient(ellipse_at_18%_92%,var(--command-progress-muted),transparent_28%)] opacity-[0.38]"
        data-slot="deal-workspace-header-shade"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--command)_0%,transparent_30%,transparent_62%,var(--command)_100%)] opacity-[0.58]"
        data-slot="deal-workspace-header-shade"
      />
      <div
        aria-hidden="true"
        className="absolute -top-16 right-[18%] -z-10 size-56 rounded-full bg-command-segment-entry-fees/10 blur-3xl"
        data-slot="deal-workspace-header-glow"
      />

      <div className="grid gap-5">
        <div className="flex min-w-0 items-start justify-between gap-4">
          <div className="flex min-w-0 gap-4">
            <div
              className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-command-border bg-command-muted/80 text-command-foreground shadow-[0_0_36px_-12px_var(--command-segment-entry-fees)]"
              data-slot="deal-workspace-header-brand"
            >
              {brandMark}
            </div>
            <div className="grid min-w-0 gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-command-foreground/70 text-xs font-medium uppercase">
                  {eyebrow}
                </p>
                {badges.map((badge) => (
                  <Badge
                    className={badgeToneClasses[badge.tone]}
                    data-slot="deal-workspace-header-badge"
                    key={`${badge.tone}-${badge.label}`}
                    variant="outline"
                  >
                    {badge.label}
                  </Badge>
                ))}
              </div>
              <div className="grid min-w-0 gap-1">
                <h1 className="text-2xl font-semibold tracking-normal text-command-foreground sm:text-3xl">
                  {title}
                </h1>
                {description ? (
                  <p className="max-w-3xl text-command-foreground/72 text-sm leading-6">
                    {description}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
          {actions ? (
            <div
              className="hidden shrink-0 items-center gap-2 sm:flex"
              data-slot="deal-workspace-header-actions"
            >
              {actions}
            </div>
          ) : null}
        </div>

        {metrics.length > 0 ? (
          <dl
            className="grid gap-3 border-command-border border-t pt-4 sm:grid-cols-2 lg:grid-cols-4"
            data-slot="deal-workspace-header-metrics"
          >
            {metrics.map((metric) => (
              <div
                className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1"
                data-slot="deal-workspace-header-metric"
                key={metric.id}
              >
                {metric.icon ? (
                  <span
                    className="mt-0.5 flex size-4 items-center justify-center text-command-segment-entry-fees"
                    data-slot="deal-workspace-header-metric-icon"
                  >
                    {metric.icon}
                  </span>
                ) : null}
                <dt className="text-command-foreground/62 text-xs font-medium">{metric.label}</dt>
                <dd className="col-start-2 min-w-0 truncate text-sm font-semibold text-command-foreground">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </div>

    <div
      className="relative z-10 bg-card px-4 sm:px-5 lg:px-6"
      data-slot="deal-workspace-header-tabs"
    >
      {tabs}
    </div>
  </header>
)
