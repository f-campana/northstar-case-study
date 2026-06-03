import { cn } from '@repo/ui/lib/utils'
import type { ComponentPropsWithoutRef } from 'react'

export { DealTabLink } from './deal-tab-link'

export const DealTabsRoot = ({ className, ...props }: ComponentPropsWithoutRef<'nav'>) => (
  <nav className={cn('flex flex-wrap gap-1 border-b border-border', className)} {...props} />
)
