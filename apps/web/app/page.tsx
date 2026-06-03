import { AlertTriangle, ArrowRight, CalendarDays, Clock3, UsersRound } from 'lucide-react'
import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'

import { resolveLocale } from '@/i18n/config'
import { createFixtureDemoRequestContext } from '@/server/auth/fixture-demo-context'
import { getDealOperationalCenter } from '@/server/deals'

import { formatDateTimeLabel } from './deals/[dealId]/deal-operational-formatting'

const defaultWorkspaceDealId = 'northstar-energy'

export default async function HomePage() {
  const locale = resolveLocale(await getLocale())
  const requestContext = createFixtureDemoRequestContext({
    locale,
    surface: 'rsc_route',
  })
  const [t, dataResult] = await Promise.all([
    getTranslations('HomePage'),
    getDealOperationalCenter({ dealId: defaultWorkspaceDealId, locale }, requestContext),
  ])

  if (dataResult.isError()) {
    throw new Error(`Unable to load workspace deals: ${dataResult.error._tag}`)
  }

  const data = dataResult.value
  const openBlockers = data.blockers.filter((blocker) => !blocker.resolved).length
  const href = `/deals/${data.deal.slug}/overview`

  return (
    <main className="min-h-screen px-6 py-10 sm:py-12">
      <section className="mx-auto grid w-full max-w-6xl gap-8">
        <header className="grid max-w-3xl gap-3">
          <p className="text-sm font-medium text-muted-foreground">{t('eyebrow')}</p>
          <h1 className="text-3xl font-semibold tracking-normal text-foreground sm:text-4xl">
            {t('heading')}
          </h1>
          <p className="text-base leading-7 text-muted-foreground">{t('intro')}</p>
        </header>

        <section aria-labelledby="workspace-deals-title" className="grid gap-4">
          <div className="grid gap-1">
            <h2 className="text-lg font-semibold text-foreground" id="workspace-deals-title">
              {t('activeDealsTitle')}
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">{t('activeDealsIntro')}</p>
          </div>

          <article className="grid gap-5 rounded-lg border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="grid min-w-0 gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold tracking-normal text-foreground">
                    {data.deal.name}
                  </h3>
                  <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    {data.deal.stageLabel}
                  </span>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  {t('dealDescription', {
                    jurisdiction: data.deal.vehicle.jurisdiction,
                    vehicle: data.deal.vehicle.name,
                  })}
                </p>
              </div>

              <Link
                className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                href={href}
              >
                {t('dealLink')}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>

            <dl className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="grid gap-1">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
                  <CalendarDays aria-hidden="true" className="size-3.5" />
                  {t('targetCloseLabel')}
                </dt>
                <dd className="text-sm font-medium text-foreground">
                  {formatDateTimeLabel(data.deal.targetCloseDate, locale)}
                </dd>
              </div>
              <div className="grid gap-1">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
                  <UsersRound aria-hidden="true" className="size-3.5" />
                  {t('investorsLabel')}
                </dt>
                <dd className="text-sm font-medium text-foreground">{data.investors.length}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
                  <AlertTriangle aria-hidden="true" className="size-3.5" />
                  {t('blockersLabel')}
                </dt>
                <dd className="text-sm font-medium text-foreground">{openBlockers}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
                  <Clock3 aria-hidden="true" className="size-3.5" />
                  {t('pendingCommitmentsLabel')}
                </dt>
                <dd className="text-sm font-medium text-foreground">
                  {data.pendingCommitments.length}
                </dd>
              </div>
            </dl>
          </article>
        </section>
      </section>
    </main>
  )
}
