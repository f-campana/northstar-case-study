import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { axe } from '../../test/axe'
import { DealWorkspaceHeader, type DealWorkspaceHeaderProps } from './deal-workspace-header'

const defaultProps = {
  backgroundImageSrc: '/deal-header.webp',
  badges: [
    {
      label: 'Closing review',
      tone: 'info',
    },
  ],
  brandMark: <span>NE</span>,
  description: 'Northstar Energy closing operations for Northstar Energy SCSp in Luxembourg.',
  eyebrow: 'Espace deal',
  metrics: [
    {
      id: 'vehicle',
      label: 'Vehicle',
      value: 'Northstar Energy SCSp - Luxembourg',
    },
    {
      id: 'close',
      label: 'Cloture cible',
      value: '24 May 2026, 19:00',
    },
  ],
  tabs: (
    <nav aria-label="Deal sections">
      <a href="/overview">Overview</a>
    </nav>
  ),
  title: 'Northstar Energy SPV',
} satisfies DealWorkspaceHeaderProps

describe('DealWorkspaceHeader', () => {
  it('renders a dark masthead with title, badges, metrics, and tabs', () => {
    const { container } = render(<DealWorkspaceHeader {...defaultProps} />)

    expect(screen.getByRole('banner')).toHaveAttribute('data-slot', 'deal-workspace-header')
    expect(screen.getByRole('heading', { name: 'Northstar Energy SPV' })).toBeInTheDocument()
    expect(screen.getByText('Closing review')).toHaveAttribute(
      'data-slot',
      'deal-workspace-header-badge',
    )
    expect(screen.getByText('Vehicle')).toBeInTheDocument()
    expect(screen.getByText('Northstar Energy SCSp - Luxembourg')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Deal sections' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="deal-workspace-header-background"]')).toHaveStyle({
      backgroundImage: 'url("/deal-header.webp")',
    })
  })

  it('supports a no-image fallback', () => {
    const { container } = render(
      <DealWorkspaceHeader {...defaultProps} backgroundImageSrc={undefined} />,
    )

    expect(container.querySelector('[data-slot="deal-workspace-header-background"]')).toBeNull()
    expect(
      container.querySelector('[data-slot="deal-workspace-header-overlay"]'),
    ).toBeInTheDocument()
  })

  it('has no accessibility violations in the representative state', async () => {
    const { container } = render(<DealWorkspaceHeader {...defaultProps} />)

    expect((await axe(container)).violations).toHaveLength(0)
  })
})
