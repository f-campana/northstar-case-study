'use client'

import { useEffect } from 'react'
import { defaultLocale } from '@/i18n/config'
import messages from '@/messages/fr-FR.json'
import { createRuntimeErrorTelemetryEvent } from '@/observability/telemetry-events'
import { emitTelemetryEvent } from '@/observability/telemetry-transport'

type GlobalErrorProps = {
  readonly error: Error & { digest?: string }
  readonly reset: () => void
}

const globalErrorMessages = messages.RootError

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    emitTelemetryEvent(
      createRuntimeErrorTelemetryEvent({
        digest: error.digest,
        errorName: error.name,
        route: getCurrentPathname(),
        source: 'global_error_boundary',
      }),
    )
  }, [error.digest, error.name])

  return (
    <html lang={defaultLocale}>
      <body>
        <main className="min-h-screen bg-background px-6 py-16 text-foreground">
          <section className="mx-auto grid max-w-3xl gap-4">
            <h1 className="text-2xl font-semibold">{globalErrorMessages.heading}</h1>
            <p className="text-sm leading-6 text-muted-foreground">{globalErrorMessages.body}</p>
            <button
              className="w-fit rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-xs hover:bg-accent hover:text-accent-foreground"
              onClick={reset}
              type="button"
            >
              {globalErrorMessages.reset}
            </button>
          </section>
        </main>
      </body>
    </html>
  )
}

const getCurrentPathname = (): string => {
  if (typeof window === 'undefined') {
    return '/'
  }

  return window.location.pathname
}
