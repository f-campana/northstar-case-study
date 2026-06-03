import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { TooltipProvider } from './tooltip'
import { TruncatedTextTooltip } from './truncated-text-tooltip'

const mockTextMetrics = ({
  clientWidth,
  scrollWidth,
}: {
  readonly clientWidth: number
  readonly scrollWidth: number
}) => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth)
}

const renderWithTooltipProvider = (children: ReactNode) =>
  render(<TooltipProvider delayDuration={0}>{children}</TooltipProvider>)

describe('TruncatedTextTooltip', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows a tooltip only when the text is actually truncated', async () => {
    const user = userEvent.setup()
    mockTextMetrics({ clientWidth: 80, scrollWidth: 180 })
    renderWithTooltipProvider(<TruncatedTextTooltip>Example workspace</TruncatedTextTooltip>)

    const text = screen.getByText('Example workspace')

    await waitFor(() => expect(text).toHaveAttribute('data-truncated', 'true'))
    await user.hover(text)

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Example workspace')
  })

  it('does not render tooltip content when the text fits', async () => {
    const user = userEvent.setup()
    mockTextMetrics({ clientWidth: 180, scrollWidth: 80 })
    renderWithTooltipProvider(<TruncatedTextTooltip>Collapsed label</TruncatedTextTooltip>)

    const text = screen.getByText('Collapsed label')

    await waitFor(() => expect(text).toHaveAttribute('data-truncated', 'false'))
    await user.hover(text)

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })
})
