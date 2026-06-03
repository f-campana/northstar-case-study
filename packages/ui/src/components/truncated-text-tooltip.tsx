'use client'

import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import { cn } from '#lib/utils'

import { Tooltip, TooltipContent, type TooltipContentProps, TooltipTrigger } from './tooltip'

type TruncatedTextTooltipContentProps = Omit<TooltipContentProps, 'children'>

export type TruncatedTextTooltipProps = Omit<ComponentProps<'span'>, 'content'> & {
  readonly content?: ReactNode | undefined
  readonly tooltipContentProps?: TruncatedTextTooltipContentProps | undefined
}

const truncationPixelTolerance = 1

export const TruncatedTextTooltip = ({
  children,
  className,
  content = children,
  tooltipContentProps,
  ...props
}: TruncatedTextTooltipProps) => {
  const textRef = useRef<HTMLSpanElement>(null)
  const [isTruncated, setIsTruncated] = useState(false)
  const updateTruncation = useCallback(() => {
    const textElement = textRef.current

    if (!textElement) {
      setIsTruncated(false)
      return
    }

    setIsTruncated(textElement.scrollWidth > textElement.clientWidth + truncationPixelTolerance)
  }, [])
  const text = (
    <span
      className={cn('block min-w-0 max-w-full truncate', className)}
      data-slot="truncated-text-tooltip"
      data-truncated={isTruncated ? 'true' : 'false'}
      ref={textRef}
      {...props}
    >
      {children}
    </span>
  )

  useEffect(() => {
    updateTruncation()
  })

  useEffect(() => {
    updateTruncation()

    const textElement = textRef.current

    if (!textElement) {
      return
    }

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateTruncation)

      return () => window.removeEventListener('resize', updateTruncation)
    }

    const resizeObserver = new ResizeObserver(updateTruncation)
    resizeObserver.observe(textElement)

    return () => resizeObserver.disconnect()
  }, [updateTruncation])

  if (!isTruncated || content === null || content === undefined) {
    return text
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{text}</TooltipTrigger>
      <TooltipContent {...tooltipContentProps}>{content}</TooltipContent>
    </Tooltip>
  )
}
