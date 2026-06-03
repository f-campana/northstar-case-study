'use client'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { useSidebar } from '@repo/ui/components/sidebar'
import { cn } from '@repo/ui/lib/utils'
import { Languages } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'

import { type AppLocale, isSupportedLocale } from '@/i18n/config'

export type DealLocaleSelectorLabels = {
  readonly currentLocale: string
  readonly label: string
  readonly localeNames: Record<AppLocale, string>
  readonly menuLabel: string
  readonly triggerLabel: string
}

type DealLocaleSelectorProps = {
  readonly labels: DealLocaleSelectorLabels
  readonly locale: AppLocale
}

const localeOptions = ['fr-FR', 'en-US'] as const satisfies readonly AppLocale[]

const localeShortLabels = {
  'en-US': 'EN',
  'fr-FR': 'FR',
} as const satisfies Record<AppLocale, string>

export const DealLocaleSelector = ({ labels, locale }: DealLocaleSelectorProps) => {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isMobile, setOpenMobile } = useSidebar()
  const [isPending, startTransition] = useTransition()

  const handleLocaleChange = (nextLocale: string) => {
    if (!isSupportedLocale(nextLocale) || nextLocale === locale) {
      return
    }

    const nextSearchParams = new URLSearchParams(searchParams.toString())
    nextSearchParams.set('locale', nextLocale)
    const nextQuery = nextSearchParams.toString()
    const nextHref = nextQuery ? `${pathname}?${nextQuery}` : pathname

    startTransition(() => {
      router.replace(nextHref, { scroll: false })
      router.refresh()

      if (isMobile) {
        setOpenMobile(false)
      }
    })
  }

  return (
    <div className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label={labels.triggerLabel}
            className={cn(
              'flex min-h-9 w-full min-w-0 items-center gap-2 rounded-md px-2 py-2 text-left text-sidebar-foreground text-sm outline-none ring-sidebar-ring transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground',
              'group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0',
            )}
            data-pending={isPending ? 'true' : undefined}
            data-slot="deal-locale-selector-trigger"
            type="button"
          >
            <Languages aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate group-data-[collapsible=icon]:sr-only">
              {labels.label}
            </span>
            <span className="shrink-0 rounded-sm bg-sidebar-accent px-1.5 py-0.5 text-[0.6875rem] font-semibold text-sidebar-accent-foreground group-data-[collapsible=icon]:sr-only">
              {localeShortLabels[locale]}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44" side="right">
          <DropdownMenuLabel>{labels.menuLabel}</DropdownMenuLabel>
          <DropdownMenuRadioGroup onValueChange={handleLocaleChange} value={locale}>
            {localeOptions.map((option) => (
              <DropdownMenuRadioItem key={option} value={option}>
                <span className="min-w-0 flex-1 truncate">{labels.localeNames[option]}</span>
                <span className="text-muted-foreground text-xs">{localeShortLabels[option]}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="sr-only" data-slot="deal-locale-selector-current">
        {labels.currentLocale}
      </p>
    </div>
  )
}
