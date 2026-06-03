import { StorySection, StoryStack } from '../../stories/story-layout'
import { DealWorkspaceHeader, type DealWorkspaceHeaderProps } from './deal-workspace-header'

const tabs = (
  <nav aria-label="Deal sections" className="flex flex-wrap gap-1 border-b border-border">
    {["Vue d'ensemble", 'Engagements', 'Documents'].map((label, index) => (
      <a
        className={
          index === 1
            ? 'border-primary border-b-2 px-3 py-2 text-foreground text-sm font-medium'
            : 'border-transparent border-b-2 px-3 py-2 text-muted-foreground text-sm font-medium'
        }
        href="/"
        key={label}
      >
        {label}
      </a>
    ))}
  </nav>
)

const defaultProps = {
  backgroundImageSrc: '/deal-header-architecture.webp',
  badges: [
    { label: 'Open', tone: 'success' },
    { label: 'Closing review', tone: 'info' },
  ],
  brandMark: <span className="text-lg font-semibold">NE</span>,
  description: 'Northstar Energy closing operations for Northstar Energy SCSp in Luxembourg.',
  eyebrow: 'Espace deal',
  metrics: [
    { id: 'vehicle', label: 'Vehicle', value: 'Northstar Energy SCSp - Luxembourg' },
    { id: 'close', label: 'Cloture cible', value: '24 May 2026, 19:00' },
    { id: 'updated', label: 'Mise a jour', value: '16 May 2026, 18:30' },
    { id: 'strategy', label: 'Strategy', value: 'Energy Transition' },
  ],
  tabs,
  title: 'Northstar Energy SPV',
} satisfies DealWorkspaceHeaderProps

const renderHeader = (props: Partial<DealWorkspaceHeaderProps> = {}) => (
  <StorySection
    className="w-full max-w-6xl"
    description="Dark deal workspace masthead with attached route tabs."
    title="Deal workspace header"
  >
    <DealWorkspaceHeader {...defaultProps} {...props} />
  </StorySection>
)

const longTitle = 'Northstar Energy SPV Luxembourg Closing Vehicle With Extended Sponsor Context'

export default {
  component: DealWorkspaceHeader,
  title: 'Kit/Deal/DealWorkspaceHeader',
}

export const Default = {
  render: () => renderHeader(),
}

export const NoImageFallback = {
  render: () => renderHeader({ backgroundImageSrc: undefined }),
}

export const LongTitle = {
  render: () => renderHeader({ title: longTitle }),
}

export const ConstrainedWidth = {
  render: () => (
    <StoryStack className="max-w-md">
      <DealWorkspaceHeader {...defaultProps} title={longTitle} />
    </StoryStack>
  ),
}
