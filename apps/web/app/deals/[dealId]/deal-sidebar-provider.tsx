'use client'

import { SidebarProvider } from '@repo/ui/components/sidebar'
import type { ReactNode } from 'react'

type DealSidebarProviderProps = {
  readonly children: ReactNode
  readonly defaultOpen?: boolean | undefined
}

export const DealSidebarProvider = ({ children, defaultOpen = true }: DealSidebarProviderProps) => (
  <SidebarProvider defaultOpen={defaultOpen}>{children}</SidebarProvider>
)
