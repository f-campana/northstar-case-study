'use client'

import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useIsMobile } from '#hooks/use-mobile'
import { cn } from '#lib/utils'

import { Button } from './button'
import { Input } from './input'
import { Separator } from './separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet'
import { Skeleton } from './skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'

const sidebarCookieName = 'sidebar_state'
const sidebarCookieMaxAge = 60 * 60 * 24 * 7
const sidebarWidth = '16rem'
const sidebarWidthMobile = '18rem'
const sidebarWidthIcon = '3.5rem'
const sidebarKeyboardShortcut = 'b'

export type SidebarContextValue = {
  readonly state: 'expanded' | 'collapsed'
  readonly open: boolean
  readonly setOpen: (open: boolean | ((open: boolean) => boolean)) => void
  readonly openMobile: boolean
  readonly setOpenMobile: (open: boolean) => void
  readonly isMobile: boolean
  readonly toggleSidebar: () => void
}

const SidebarContext = createContext<SidebarContextValue | null>(null)

export const useSidebar = (): SidebarContextValue => {
  const context = useContext(SidebarContext)

  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.')
  }

  return context
}

export type SidebarProviderProps = ComponentProps<'div'> & {
  readonly defaultOpen?: boolean | undefined
  readonly open?: boolean | undefined
  readonly onOpenChange?: ((open: boolean) => void) | undefined
}

export const SidebarProvider = ({
  children,
  className,
  defaultOpen = true,
  onOpenChange,
  open: controlledOpen,
  style,
  ...props
}: SidebarProviderProps) => {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = useState(false)
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const open = controlledOpen ?? uncontrolledOpen

  const setOpen = useCallback(
    (value: boolean | ((open: boolean) => boolean)) => {
      const nextOpen = typeof value === 'function' ? value(open) : value

      if (onOpenChange) {
        onOpenChange(nextOpen)
      } else {
        setUncontrolledOpen(nextOpen)
      }

      // biome-ignore lint/suspicious/noDocumentCookie: Keep parity with shadcn sidebar persistence.
      document.cookie = `${sidebarCookieName}=${nextOpen}; path=/; max-age=${sidebarCookieMaxAge}`
    },
    [onOpenChange, open],
  )

  const toggleSidebar = useCallback(() => {
    if (isMobile) {
      setOpenMobile((currentOpen) => !currentOpen)
      return
    }

    setOpen((currentOpen) => !currentOpen)
  }, [isMobile, setOpen])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === sidebarKeyboardShortcut && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleSidebar])

  const state = open ? 'expanded' : 'collapsed'
  const contextValue = useMemo<SidebarContextValue>(
    () => ({
      isMobile,
      open,
      openMobile,
      setOpen,
      setOpenMobile,
      state,
      toggleSidebar,
    }),
    [isMobile, open, openMobile, setOpen, state, toggleSidebar],
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>
        <div
          className={cn(
            'group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar',
            className,
          )}
          data-slot="sidebar-wrapper"
          style={
            {
              '--sidebar-width': sidebarWidth,
              '--sidebar-width-icon': sidebarWidthIcon,
              ...style,
            } as CSSProperties
          }
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

export type SidebarProps = ComponentProps<'div'> & {
  readonly side?: 'left' | 'right' | undefined
  readonly variant?: 'sidebar' | 'floating' | 'inset' | undefined
  readonly collapsible?: 'offcanvas' | 'icon' | 'none' | undefined
  readonly mobileTitle?: string | undefined
  readonly mobileDescription?: string | undefined
}

const defaultSidebarMobileTitle = 'Sidebar'
const defaultSidebarMobileDescription = 'Displays the mobile navigation sidebar.'

export const Sidebar = ({
  children,
  className,
  collapsible = 'offcanvas',
  dir,
  mobileDescription = defaultSidebarMobileDescription,
  mobileTitle = defaultSidebarMobileTitle,
  side = 'left',
  style,
  variant = 'sidebar',
  ...props
}: SidebarProps) => {
  const { isMobile, openMobile, setOpenMobile, state } = useSidebar()

  if (collapsible === 'none') {
    return (
      <div
        className={cn(
          'flex h-full w-[var(--sidebar-width)] flex-col bg-sidebar text-sidebar-foreground',
          className,
        )}
        data-slot="sidebar"
        style={style}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet onOpenChange={setOpenMobile} open={openMobile}>
        <SheetContent
          className="w-[var(--sidebar-width)] max-w-none gap-0 overflow-hidden bg-sidebar p-0 text-sidebar-foreground"
          data-mobile="true"
          data-sidebar="sidebar"
          data-slot="sidebar"
          dir={dir}
          side={side}
          style={
            {
              '--sidebar-width': sidebarWidthMobile,
              ...style,
            } as CSSProperties
          }
          {...props}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{mobileTitle}</SheetTitle>
            <SheetDescription>{mobileDescription}</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="group peer hidden text-sidebar-foreground md:block"
      data-collapsible={state === 'collapsed' ? collapsible : ''}
      data-side={side}
      data-slot="sidebar"
      data-state={state}
      data-variant={variant}
    >
      <div
        className={cn(
          'relative w-[var(--sidebar-width)] bg-transparent transition-[width] duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none',
          'group-data-[collapsible=offcanvas]:w-0',
          'group-data-[side=right]:rotate-180',
          variant === 'floating' || variant === 'inset'
            ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]'
            : 'group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)]',
        )}
        data-slot="sidebar-gap"
      />
      <div
        className={cn(
          'fixed inset-y-0 z-10 hidden h-svh w-[var(--sidebar-width)] transition-[left,right,width] duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex',
          variant === 'floating' || variant === 'inset'
            ? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]'
            : 'group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)] group-data-[side=left]:border-r group-data-[side=right]:border-l',
          className,
        )}
        data-side={side}
        data-slot="sidebar-container"
        style={style}
        {...props}
      >
        <div
          className="flex size-full flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow-card"
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export type SidebarTriggerProps = ComponentProps<typeof Button> & {
  readonly label?: string | undefined
}

export const SidebarTrigger = ({
  'aria-label': ariaLabel,
  children,
  className,
  label = 'Toggle Sidebar',
  onClick,
  ...props
}: SidebarTriggerProps) => {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      aria-label={ariaLabel ?? label}
      className={cn('size-8 px-0', className)}
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      size="icon"
      variant="ghost"
      {...props}
    >
      {children ?? <SidebarTriggerGlyph />}
      <span className="sr-only">{label}</span>
    </Button>
  )
}

export type SidebarRailProps = ComponentProps<'button'> & {
  readonly label?: string | undefined
}

export const SidebarRail = ({
  'aria-label': ariaLabel,
  className,
  label = 'Toggle Sidebar',
  title,
  ...props
}: SidebarRailProps) => {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      aria-label={ariaLabel ?? label}
      className={cn(
        'absolute inset-y-0 z-20 hidden w-4 cursor-w-resize transition-all ease-[var(--ease-standard)] after:absolute after:inset-y-0 after:left-1/2 after:w-px hover:after:bg-sidebar-border sm:flex',
        'group-data-[side=left]:-right-4 group-data-[side=right]:left-0 group-data-[side=right]:cursor-e-resize',
        'group-data-[collapsible=icon]:cursor-e-resize group-data-[side=right]:group-data-[collapsible=icon]:cursor-w-resize',
        className,
      )}
      data-sidebar="rail"
      data-slot="sidebar-rail"
      onClick={toggleSidebar}
      tabIndex={-1}
      title={title ?? label}
      type="button"
      {...props}
    />
  )
}

export type SidebarInsetProps = ComponentProps<'main'>

export const SidebarInset = ({ className, ...props }: SidebarInsetProps) => (
  <main
    className={cn(
      'relative flex w-full flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-lg md:peer-data-[variant=inset]:shadow-card md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-2',
      className,
    )}
    data-slot="sidebar-inset"
    {...props}
  />
)

export type SidebarInputProps = ComponentProps<typeof Input>

export const SidebarInput = ({ className, ...props }: SidebarInputProps) => (
  <Input
    className={cn('h-8 w-full bg-background shadow-none', className)}
    data-sidebar="input"
    data-slot="sidebar-input"
    {...props}
  />
)

export type SidebarHeaderProps = ComponentProps<'div'>

export const SidebarHeader = ({ className, ...props }: SidebarHeaderProps) => (
  <div
    className={cn('flex flex-col gap-2 p-2', className)}
    data-sidebar="header"
    data-slot="sidebar-header"
    {...props}
  />
)

export type SidebarFooterProps = ComponentProps<'div'>

export const SidebarFooter = ({ className, ...props }: SidebarFooterProps) => (
  <div
    className={cn('flex flex-col gap-2 p-2', className)}
    data-sidebar="footer"
    data-slot="sidebar-footer"
    {...props}
  />
)

export type SidebarSeparatorProps = ComponentProps<typeof Separator>

export const SidebarSeparator = ({ className, ...props }: SidebarSeparatorProps) => (
  <Separator
    className={cn('mx-2 w-auto bg-sidebar-border', className)}
    data-sidebar="separator"
    data-slot="sidebar-separator"
    {...props}
  />
)

export type SidebarContentProps = ComponentProps<'div'>

export const SidebarContent = ({ className, ...props }: SidebarContentProps) => (
  <div
    className={cn(
      'flex min-h-0 flex-1 flex-col gap-0 overflow-auto group-data-[collapsible=icon]:overflow-hidden',
      className,
    )}
    data-sidebar="content"
    data-slot="sidebar-content"
    {...props}
  />
)

export type SidebarGroupProps = ComponentProps<'div'>

export const SidebarGroup = ({ className, ...props }: SidebarGroupProps) => (
  <div
    className={cn('relative flex w-full min-w-0 flex-col p-2', className)}
    data-sidebar="group"
    data-slot="sidebar-group"
    {...props}
  />
)

export type SidebarGroupLabelProps = ComponentProps<'div'> & {
  readonly asChild?: boolean | undefined
}

export const SidebarGroupLabel = ({
  asChild = false,
  className,
  ...props
}: SidebarGroupLabelProps) => {
  const Comp = asChild ? Slot : 'div'

  return (
    <Comp
      className={cn(
        'flex h-8 shrink-0 items-center rounded-md px-2 text-sidebar-foreground/70 text-xs font-medium outline-none ring-sidebar-ring transition-[margin,opacity] duration-[var(--duration-normal)] ease-[var(--ease-standard)] group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
        className,
      )}
      data-sidebar="group-label"
      data-slot="sidebar-group-label"
      {...props}
    />
  )
}

export type SidebarGroupActionProps = ComponentProps<'button'> & {
  readonly asChild?: boolean | undefined
}

export const SidebarGroupAction = ({
  asChild = false,
  className,
  ...props
}: SidebarGroupActionProps) => {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      className={cn(
        'absolute top-3.5 right-3 flex size-5 items-center justify-center rounded-md p-0 text-sidebar-foreground outline-none ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 group-data-[collapsible=icon]:hidden [&>svg]:size-4 [&>svg]:shrink-0',
        className,
      )}
      data-sidebar="group-action"
      data-slot="sidebar-group-action"
      {...props}
    />
  )
}

export type SidebarGroupContentProps = ComponentProps<'div'>

export const SidebarGroupContent = ({ className, ...props }: SidebarGroupContentProps) => (
  <div
    className={cn('w-full text-sm', className)}
    data-sidebar="group-content"
    data-slot="sidebar-group-content"
    {...props}
  />
)

export type SidebarMenuProps = ComponentProps<'ul'>

export const SidebarMenu = ({ className, ...props }: SidebarMenuProps) => (
  <ul
    className={cn('flex w-full min-w-0 flex-col gap-0.5', className)}
    data-sidebar="menu"
    data-slot="sidebar-menu"
    {...props}
  />
)

export type SidebarMenuItemProps = ComponentProps<'li'>

export const SidebarMenuItem = ({ className, ...props }: SidebarMenuItemProps) => (
  <li
    className={cn('group/menu-item relative', className)}
    data-sidebar="menu-item"
    data-slot="sidebar-menu-item"
    {...props}
  />
)

const sidebarMenuButtonVariants = cva(
  'peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[open=true]:hover:bg-sidebar-accent data-[open=true]:hover:text-sidebar-accent-foreground group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-2 [&>span:last-child]:truncate [&_svg]:size-4 [&_svg]:shrink-0',
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default: 'h-9',
        lg: 'h-12 text-sm group-data-[collapsible=icon]:p-0',
        sm: 'h-8 text-xs',
      },
      variant: {
        default: 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        outline:
          'bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]',
      },
    },
  },
)

export type SidebarMenuButtonProps = ComponentProps<'button'> &
  VariantProps<typeof sidebarMenuButtonVariants> & {
    readonly asChild?: boolean | undefined
    readonly isActive?: boolean | undefined
    readonly tooltip?: string | ComponentProps<typeof TooltipContent> | undefined
  }

export const SidebarMenuButton = ({
  asChild = false,
  className,
  isActive = false,
  size = 'default',
  tooltip,
  variant = 'default',
  ...props
}: SidebarMenuButtonProps) => {
  const Comp = asChild ? Slot : 'button'
  const { isMobile, state } = useSidebar()
  const button = (
    <Comp
      className={cn(sidebarMenuButtonVariants({ className, size, variant }))}
      data-active={isActive ? 'true' : undefined}
      data-sidebar="menu-button"
      data-size={size}
      data-slot="sidebar-menu-button"
      {...props}
    />
  )

  if (!tooltip) {
    return button
  }

  const tooltipProps = typeof tooltip === 'string' ? { children: tooltip } : tooltip

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent
        align="center"
        hidden={state !== 'collapsed' || isMobile}
        side="right"
        {...tooltipProps}
      />
    </Tooltip>
  )
}

export type SidebarMenuActionProps = ComponentProps<'button'> & {
  readonly asChild?: boolean | undefined
  readonly showOnHover?: boolean | undefined
}

export const SidebarMenuAction = ({
  asChild = false,
  className,
  showOnHover = false,
  ...props
}: SidebarMenuActionProps) => {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      className={cn(
        'absolute top-2 right-1.5 flex size-5 items-center justify-center rounded-md p-0 text-sidebar-foreground outline-none ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 group-data-[collapsible=icon]:hidden peer-data-[size=lg]/menu-button:top-3.5 peer-data-[size=sm]/menu-button:top-1.5 [&>svg]:size-4 [&>svg]:shrink-0',
        showOnHover &&
          'opacity-100 md:opacity-0 group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-[active=true]/menu-button:text-sidebar-accent-foreground',
        className,
      )}
      data-sidebar="menu-action"
      data-slot="sidebar-menu-action"
      {...props}
    />
  )
}

export type SidebarMenuBadgeProps = ComponentProps<'div'>

export const SidebarMenuBadge = ({ className, ...props }: SidebarMenuBadgeProps) => (
  <div
    className={cn(
      'pointer-events-none absolute right-1 flex h-5 min-w-5 select-none items-center justify-center rounded-md px-1 text-sidebar-foreground text-xs tabular-nums group-data-[collapsible=icon]:hidden peer-data-[active=true]/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-2 peer-data-[size=lg]/menu-button:top-3.5 peer-data-[size=sm]/menu-button:top-1.5',
      className,
    )}
    data-sidebar="menu-badge"
    data-slot="sidebar-menu-badge"
    {...props}
  />
)

export type SidebarMenuSkeletonProps = ComponentProps<'div'> & {
  readonly showIcon?: boolean | undefined
  readonly textWidth?: CSSProperties['width'] | undefined
}

const sidebarMenuSkeletonTextWidth = '70%'

export const SidebarMenuSkeleton = ({
  className,
  showIcon = false,
  style,
  textWidth = sidebarMenuSkeletonTextWidth,
  ...props
}: SidebarMenuSkeletonProps) => (
  <div
    className={cn('flex h-8 items-center gap-2 rounded-md px-2', className)}
    data-sidebar="menu-skeleton"
    data-slot="sidebar-menu-skeleton"
    style={{ '--skeleton-width': textWidth, ...style } as CSSProperties}
    {...props}
  >
    {showIcon ? <Skeleton className="size-4 rounded-md" data-sidebar="menu-skeleton-icon" /> : null}
    <Skeleton
      className="h-4 max-w-[var(--skeleton-width)] flex-1"
      data-sidebar="menu-skeleton-text"
    />
  </div>
)

export type SidebarMenuSubProps = ComponentProps<'ul'>

export const SidebarMenuSub = ({ className, ...props }: SidebarMenuSubProps) => (
  <ul
    className={cn(
      'mx-3.5 flex min-w-0 flex-col gap-1 border-sidebar-border border-l px-2.5 py-0.5 group-data-[collapsible=icon]:hidden',
      className,
    )}
    data-sidebar="menu-sub"
    data-slot="sidebar-menu-sub"
    {...props}
  />
)

export type SidebarMenuSubItemProps = ComponentProps<'li'>

export const SidebarMenuSubItem = ({ className, ...props }: SidebarMenuSubItemProps) => (
  <li
    className={cn('group/menu-sub-item relative', className)}
    data-sidebar="menu-sub-item"
    data-slot="sidebar-menu-sub-item"
    {...props}
  />
)

export type SidebarMenuSubButtonProps = ComponentProps<'a'> & {
  readonly asChild?: boolean | undefined
  readonly isActive?: boolean | undefined
  readonly size?: 'sm' | 'md' | undefined
}

export const SidebarMenuSubButton = ({
  asChild = false,
  className,
  isActive = false,
  size = 'md',
  ...props
}: SidebarMenuSubButtonProps) => {
  const Comp = asChild ? Slot : 'a'

  return (
    <Comp
      className={cn(
        'flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground outline-none ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[size=md]:text-sm data-[size=sm]:text-xs group-data-[collapsible=icon]:hidden [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
        className,
      )}
      data-active={isActive ? 'true' : undefined}
      data-sidebar="menu-sub-button"
      data-size={size}
      data-slot="sidebar-menu-sub-button"
      {...props}
    />
  )
}

const SidebarTriggerGlyph = () => (
  <span
    aria-hidden="true"
    className="flex size-4 flex-col justify-center gap-0.5"
    data-slot="sidebar-trigger-glyph"
  >
    <span className="h-0.5 w-full rounded-full bg-current" />
    <span className="h-0.5 w-3/4 rounded-full bg-current" />
    <span className="h-0.5 w-full rounded-full bg-current" />
  </span>
)
