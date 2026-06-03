import * as Ui from '@repo/ui'
import { Button } from '@repo/ui/components/button'
import { ChartContainer } from '@repo/ui/components/chart'
import { Checkbox } from '@repo/ui/components/checkbox'
import { DropdownMenu } from '@repo/ui/components/dropdown-menu'
import { Sheet } from '@repo/ui/components/sheet'
import { Sidebar, SidebarProvider, useSidebar } from '@repo/ui/components/sidebar'
import { Tooltip } from '@repo/ui/components/tooltip'
import { TruncatedTextTooltip } from '@repo/ui/components/truncated-text-tooltip'
import { cn } from '@repo/ui/lib/utils'
import { describe, expect, it } from 'vitest'

describe('@repo/ui package exports', () => {
  it('supports shadcn-style component and utility subpath imports', () => {
    expect(Button).toBeTypeOf('function')
    expect(ChartContainer).toBeTypeOf('function')
    expect(Checkbox).toBeTypeOf('function')
    expect(DropdownMenu).toBeTypeOf('function')
    expect(Sheet).toBeTypeOf('function')
    expect(Sidebar).toBeTypeOf('function')
    expect(SidebarProvider).toBeTypeOf('function')
    expect(TruncatedTextTooltip).toBeTypeOf('function')
    expect(Tooltip).toBeTypeOf('function')
    expect(useSidebar).toBeTypeOf('function')
    expect(cn('px-2', false, 'px-4')).toBe('px-4')
  })

  it('keeps the sidebar primitive available from the root package surface', () => {
    expect(Ui.Sidebar).toBe(Sidebar)
    expect(Ui.SidebarProvider).toBe(SidebarProvider)
    expect(Ui.TruncatedTextTooltip).toBe(TruncatedTextTooltip)
    expect(Ui.useSidebar).toBe(useSidebar)
  })
})
