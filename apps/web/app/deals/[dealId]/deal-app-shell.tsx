import type { ReactNode } from 'react'

import { DealMobileSidebarHeader } from './deal-mobile-sidebar-header'
import { DealSidebarProvider } from './deal-sidebar-provider'

export type DealAppShellNavItem = {
  readonly href: string
  readonly label: string
  readonly segment: string
  readonly glyph: 'overview' | 'commitments' | 'documents'
  readonly badgeLabel?: string | undefined
}

type DealAppShellBaseProps = {
  readonly children: ReactNode
  readonly defaultSidebarOpen?: boolean | undefined
  readonly header: ReactNode
  readonly openSidebarLabel: string
  readonly rail: ReactNode
  readonly sidebar: ReactNode
  readonly workspaceLabel: string
}

type DealAppShellProps = DealAppShellBaseProps

export function DealAppShell({
  children,
  defaultSidebarOpen = true,
  header,
  openSidebarLabel,
  rail,
  sidebar,
  workspaceLabel,
}: DealAppShellProps) {
  return (
    <DealSidebarProvider defaultOpen={defaultSidebarOpen}>
      {sidebar}
      <main
        className="relative flex min-h-screen w-full flex-1 flex-col bg-muted/25 md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-2 md:peer-data-[state=collapsed]:peer-data-[variant=inset]:rounded-lg md:peer-data-[state=collapsed]:peer-data-[variant=inset]:shadow-card md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-lg md:peer-data-[variant=inset]:shadow-card"
        data-slot="deal-app-shell"
      >
        <div className="min-w-0 px-3 py-4 sm:px-5 sm:py-5 lg:px-6">
          <section className="mx-auto grid w-full max-w-[98rem] gap-4">
            <DealMobileSidebarHeader
              openSidebarLabel={openSidebarLabel}
              workspaceLabel={workspaceLabel}
            />
            {header}
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="order-1 min-w-0">{children}</div>
              <div className="order-2">{rail}</div>
            </div>
          </section>
        </div>
      </main>
    </DealSidebarProvider>
  )
}
