'use client'

import { Button } from '@repo/ui/components/button'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { createRuntimeErrorTelemetryEvent } from '@/observability/telemetry-events'
import { emitTelemetryEvent } from '@/observability/telemetry-transport'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const t = useTranslations('RootError')
  const pathname = usePathname()

  useEffect(() => {
    emitTelemetryEvent(
      createRuntimeErrorTelemetryEvent({
        digest: error.digest,
        errorName: error.name,
        route: pathname,
        source: 'root_error_boundary',
      }),
    )
  }, [error.digest, error.name, pathname])

  return (
    <main className="min-h-screen px-6 py-16">
      <section className="mx-auto grid max-w-3xl gap-4">
        <h1 className="text-2xl font-semibold text-foreground">{t('heading')}</h1>
        <p className="text-sm leading-6 text-muted-foreground">{t('body')}</p>
        <Button className="w-fit" onClick={reset} type="button">
          {t('reset')}
        </Button>
      </section>
    </main>
  )
}
