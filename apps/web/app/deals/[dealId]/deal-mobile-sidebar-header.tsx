'use client'

import { SidebarTrigger } from '@repo/ui/components/sidebar'
import { Menu } from 'lucide-react'

type DealMobileSidebarHeaderProps = {
  readonly openSidebarLabel: string
  readonly workspaceLabel: string
}

export const DealMobileSidebarHeader = ({
  openSidebarLabel,
  workspaceLabel,
}: DealMobileSidebarHeaderProps) => (
  <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 shadow-card md:hidden">
    <SidebarTrigger label={openSidebarLabel}>
      <Menu data-icon="inline-start" />
    </SidebarTrigger>
    <p className="min-w-0 truncate text-sm font-medium text-foreground">{workspaceLabel}</p>
  </div>
)
