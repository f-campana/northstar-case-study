'use client'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@repo/ui/components/sidebar'
import { TruncatedTextTooltip } from '@repo/ui/components/truncated-text-tooltip'
import { cn } from '@repo/ui/lib/utils'
import { FileText, House, ListChecks, PanelLeftClose } from 'lucide-react'
import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'
import type { ReactNode } from 'react'

import type { AppLocale } from '@/i18n/config'
import type { DealAppShellNavItem } from './deal-app-shell'
import { DealLocaleSelector, type DealLocaleSelectorLabels } from './deal-locale-selector'

type DealWorkspaceSidebarProps = {
  readonly brandMark: string
  readonly collapseNavigationLabel: string
  readonly dealTitle: string
  readonly mobileNavigationDescription: string
  readonly mobileNavigationTitle: string
  readonly navigationGroupLabel: string
  readonly localeSelectorLabels: DealLocaleSelectorLabels
  readonly locale: AppLocale
  readonly navItems: readonly DealAppShellNavItem[]
  readonly toggleNavigationLabel: string
  readonly userName: string
  readonly userRole: string
  readonly workspaceLabel: string
}

const navIconByGlyph = {
  commitments: <ListChecks data-icon="inline-start" />,
  documents: <FileText data-icon="inline-start" />,
  overview: <House data-icon="inline-start" />,
} as const satisfies Record<DealAppShellNavItem['glyph'], ReactNode>

const whitespacePattern = /\s+/

const getUserInitials = (name: string) => {
  const initials = name
    .trim()
    .split(whitespacePattern)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()

  return initials || 'NC'
}

export const DealWorkspaceSidebar = ({
  brandMark,
  collapseNavigationLabel,
  dealTitle,
  mobileNavigationDescription,
  mobileNavigationTitle,
  navigationGroupLabel,
  locale,
  localeSelectorLabels,
  navItems,
  toggleNavigationLabel,
  userName,
  userRole,
  workspaceLabel,
}: DealWorkspaceSidebarProps) => {
  const { isMobile, setOpenMobile } = useSidebar()
  const selectedSegment = useSelectedLayoutSegment()
  const userInitials = getUserInitials(userName)
  const handleNavigationClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <Sidebar
      className="border-sidebar-border bg-sidebar"
      collapsible="icon"
      data-slot="deal-left-rail"
      mobileDescription={mobileNavigationDescription}
      mobileTitle={mobileNavigationTitle}
      variant="sidebar"
    >
      <SidebarHeader className="p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <div className="flex min-w-0 items-center gap-3 rounded-md border border-sidebar-border bg-background/80 p-2 shadow-card group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:shadow-none">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-command text-command-foreground shadow-card">
            <span className="text-sm font-semibold">{brandMark}</span>
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <TruncatedTextTooltip
              className="text-xs font-medium text-muted-foreground"
              data-slot="deal-sidebar-workspace-label"
            >
              {workspaceLabel}
            </TruncatedTextTooltip>
            <TruncatedTextTooltip
              className="text-sm font-semibold text-foreground"
              data-slot="deal-sidebar-deal-title"
            >
              {dealTitle}
            </TruncatedTextTooltip>
          </div>
          <SidebarTrigger
            className="ml-auto text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden"
            label={collapseNavigationLabel}
          >
            <PanelLeftClose data-icon="inline-start" />
          </SidebarTrigger>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{navigationGroupLabel}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = selectedSegment === item.segment

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      className={cn(
                        'relative',
                        isActive
                          ? 'before:absolute before:inset-y-1 before:left-0 before:w-0.5 before:rounded-full before:bg-primary'
                          : null,
                      )}
                      isActive={isActive}
                      tooltip={item.label}
                    >
                      <Link
                        aria-current={isActive ? 'page' : undefined}
                        href={item.href}
                        onClick={handleNavigationClick}
                      >
                        {navIconByGlyph[item.glyph]}
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.badgeLabel ? (
                      <SidebarMenuBadge>{item.badgeLabel}</SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="mt-auto gap-2 p-3">
        <div data-slot="deal-sidebar-footer-utility">
          <DealLocaleSelector labels={localeSelectorLabels} locale={locale} />
        </div>
        <div
          className="border-sidebar-border/70 border-t pt-2 group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:pt-1"
          data-slot="deal-sidebar-user-region"
        >
          <div
            className="flex min-w-0 items-center gap-2 rounded-md px-1 py-1.5 group-data-[collapsible=icon]:justify-center"
            data-slot="deal-sidebar-user-card"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-command text-command-foreground shadow-card">
              <span className="text-xs font-semibold">{userInitials}</span>
            </div>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <TruncatedTextTooltip
                className="text-xs font-semibold text-sidebar-foreground"
                data-slot="deal-sidebar-user-name"
              >
                {userName}
              </TruncatedTextTooltip>
              <TruncatedTextTooltip
                className="text-xs text-sidebar-foreground/60"
                data-slot="deal-sidebar-user-role"
              >
                {userRole}
              </TruncatedTextTooltip>
            </div>
          </div>
        </div>
      </SidebarFooter>
      <SidebarRail label={toggleNavigationLabel} />
    </Sidebar>
  )
}
