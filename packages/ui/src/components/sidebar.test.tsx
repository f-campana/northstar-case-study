import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from '../test/axe'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from './sidebar'

const setMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      addEventListener: vi.fn(),
      addListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches,
      media: query,
      onchange: null,
      removeEventListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  })
}

const renderSidebar = (defaultOpen = true) =>
  render(
    <SidebarProvider defaultOpen={defaultOpen}>
      <Sidebar
        collapsible="icon"
        mobileDescription="Workspace section navigation"
        mobileTitle="Workspace navigation"
      >
        <SidebarHeader>Example app</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Reports">
                    <span aria-hidden="true">R</span>
                    <span>Reports</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Account</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <p>Workspace content</p>
      </SidebarInset>
    </SidebarProvider>,
  )

describe('Sidebar', () => {
  beforeEach(() => {
    setMatchMedia(false)
  })

  it('renders desktop sidebar structure and stable slots', () => {
    const { container } = renderSidebar()

    expect(container.querySelector('[data-slot="sidebar-wrapper"]')).toBeInTheDocument()
    expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute(
      'data-state',
      'expanded',
    )
    expect(container.querySelector('[data-slot="sidebar-header"]')).toHaveTextContent('Example app')
    expect(container.querySelector('[data-slot="sidebar-group-label"]')).toHaveTextContent(
      'Navigation',
    )
    expect(screen.getByRole('button', { name: 'Reports' })).toHaveAttribute('data-active', 'true')
    expect(container.querySelector('[data-slot="sidebar-menu-badge"]')).toHaveTextContent('12')
  })

  it('toggles collapsed state with the trigger and keyboard shortcut', async () => {
    const user = userEvent.setup()
    const { container } = renderSidebar()

    await user.click(container.querySelector('[data-slot="sidebar-trigger"]') as HTMLElement)

    expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute(
      'data-state',
      'collapsed',
    )
    expect(document.cookie).toContain('sidebar_state=false')

    await user.keyboard('{Control>}b{/Control}')

    expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute(
      'data-state',
      'expanded',
    )
    expect(document.cookie).toContain('sidebar_state=true')
  })

  it('uses an off-canvas sheet on mobile', async () => {
    const user = userEvent.setup()
    setMatchMedia(true)
    renderSidebar()

    await user.click(screen.getByRole('button', { name: 'Toggle Sidebar' }))

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Workspace navigation' })).toBeVisible()
    })
    expect(screen.getByRole('dialog', { name: 'Workspace navigation' })).toHaveAttribute(
      'data-mobile',
      'true',
    )
    expect(screen.getByText('Workspace section navigation')).toBeInTheDocument()
  })

  it('renders deterministic skeleton text width without random render output', () => {
    const { container } = render(<SidebarMenuSkeleton showIcon textWidth="62%" />)

    expect(container.querySelector('[data-slot="sidebar-menu-skeleton"]')).toHaveStyle({
      '--skeleton-width': '62%',
    })
    expect(container.querySelector('[data-sidebar="menu-skeleton-icon"]')).toBeInTheDocument()
    expect(container.querySelector('[data-sidebar="menu-skeleton-text"]')).toBeInTheDocument()
  })

  it('has no accessibility violations in a representative desktop composition', async () => {
    const { container } = renderSidebar()

    expect((await axe(container)).violations).toHaveLength(0)
  })
})
