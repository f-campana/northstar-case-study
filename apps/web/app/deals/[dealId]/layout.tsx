import { DealWorkspaceHeader } from '@repo/kit/deal-workspace-header'
import { Building2, CalendarDays, Clock3 } from 'lucide-react'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { resolveLocale } from '@/i18n/config'
import {
  dealOperationsRouteDataError,
  getDealOperationsData,
  isDealOperationsRouteNotFoundError,
} from './data'
import { DealAppShell, type DealAppShellNavItem } from './deal-app-shell'
import {
  getDealHeaderViewModel,
  getDealOperationalRailViewModel,
  mapDealProgressPanelViewModel,
} from './deal-operational-adapters'
import {
  DealOperationalRail,
  DealOperationalRailCard,
  DealOperationalRailMetric,
  DealOperationalRailMetrics,
} from './deal-operational-rail'
import { DealTabLink, DealTabsRoot } from './deal-tabs'
import { DealWorkspaceSidebar } from './deal-workspace-sidebar'

type DealLayoutProps = {
  children: ReactNode
  params: Promise<{ dealId: string }>
}

const sidebarCookieName = 'sidebar_state'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export default async function DealLayout({ children, params }: DealLayoutProps) {
  const { dealId } = await params
  const locale = resolveLocale(await getLocale())
  const [dataResult, t, cookieStore] = await Promise.all([
    getDealOperationsData(dealId, locale),
    getTranslations('DealLayout'),
    cookies(),
  ])

  if (dataResult.isError()) {
    if (isDealOperationsRouteNotFoundError(dataResult.error)) {
      notFound()
    }

    throw dealOperationsRouteDataError(dataResult.error)
  }

  const data = dataResult.value
  const routeDealId = data.deal.slug
  const entityHeader = getDealHeaderViewModel(data.deal, locale)
  const operationalRail = getDealOperationalRailViewModel(data, locale)
  const progressPanel = mapDealProgressPanelViewModel(data, locale)
  const defaultSidebarOpen = cookieStore.get(sidebarCookieName)?.value !== 'false'
  const workspaceLabel = t('workspaceLabel', { title: entityHeader.title })
  const currentLocaleLabel =
    locale === 'fr-FR'
      ? t('sidebar.localeSelector.locales.frFR')
      : t('sidebar.localeSelector.locales.enUS')
  const localeSelectorLabels = {
    currentLocale: t('sidebar.localeSelector.currentLocale', { locale: currentLocaleLabel }),
    label: t('sidebar.localeSelector.label'),
    localeNames: {
      'en-US': t('sidebar.localeSelector.locales.enUS'),
      'fr-FR': t('sidebar.localeSelector.locales.frFR'),
    },
    menuLabel: t('sidebar.localeSelector.menuLabel'),
    triggerLabel: t('sidebar.localeSelector.triggerLabel', { locale: currentLocaleLabel }),
  }
  const tabs = [
    {
      glyph: 'overview',
      href: `/deals/${routeDealId}/overview`,
      label: t('tabs.overview'),
      segment: 'overview',
    },
    {
      badgeLabel: String(data.investors.length),
      glyph: 'commitments',
      href: `/deals/${routeDealId}/commitments`,
      label: t('tabs.commitments'),
      segment: 'commitments',
    },
    {
      badgeLabel: String(data.documents.requirements.length),
      glyph: 'documents',
      href: `/deals/${routeDealId}/documents`,
      label: t('tabs.documents'),
      segment: 'documents',
    },
  ] satisfies readonly DealAppShellNavItem[]

  return (
    <DealAppShell
      defaultSidebarOpen={defaultSidebarOpen}
      header={
        <DealWorkspaceHeader
          backgroundImageSrc="/deal-header-architecture.webp"
          badges={[
            {
              label: entityHeader.statusLabel,
              tone: 'info',
            },
          ]}
          brandMark={<span className="text-lg font-semibold">{entityHeader.brandMark}</span>}
          description={entityHeader.description}
          eyebrow={t('workspace')}
          metrics={[
            {
              icon: <Building2 data-icon="inline-start" />,
              id: 'vehicle',
              label: t('vehicle'),
              value: entityHeader.vehicleLabel,
            },
            {
              icon: <CalendarDays data-icon="inline-start" />,
              id: 'closing-review',
              label: t('closingReview'),
              value: entityHeader.targetCloseDateLabel,
            },
            {
              icon: <Clock3 data-icon="inline-start" />,
              id: 'last-updated',
              label: t('lastUpdated'),
              value: entityHeader.lastUpdatedLabel,
            },
          ]}
          tabs={
            <DealTabsRoot aria-label={t('tabsLabel')}>
              {tabs.map((tab) => (
                <DealTabLink href={tab.href} key={tab.href} segment={tab.segment}>
                  {tab.label}
                </DealTabLink>
              ))}
            </DealTabsRoot>
          }
          title={entityHeader.title}
        />
      }
      openSidebarLabel={t('sidebar.openNavigation')}
      rail={
        <DealOperationalRail dealSlug={routeDealId} progressPanel={progressPanel}>
          <DealOperationalRailCard title={t('rail.operationalSnapshot')}>
            <DealOperationalRailMetrics>
              <DealOperationalRailMetric
                label={t('rail.readiness')}
                value={operationalRail.readinessLabel}
              />
              <DealOperationalRailMetric
                label={t('rail.targetClose')}
                value={operationalRail.targetCloseDateLabel}
              />
              <DealOperationalRailMetric
                label={operationalRail.capitalCalloutLabel}
                value={operationalRail.capitalCalloutValueLabel}
              />
            </DealOperationalRailMetrics>
          </DealOperationalRailCard>
          <DealOperationalRailCard title={t('rail.exceptionQueue')}>
            <DealOperationalRailMetrics>
              <DealOperationalRailMetric
                label={t('rail.criticalBlockers')}
                value={operationalRail.criticalBlockerCountLabel}
              />
              <DealOperationalRailMetric
                label={t('rail.warningBlockers')}
                value={operationalRail.warningBlockerCountLabel}
              />
              <DealOperationalRailMetric
                label={t('rail.documentIssues')}
                value={operationalRail.documentIssueCountLabel}
              />
              <DealOperationalRailMetric
                label={t('rail.blockedInvestors')}
                value={operationalRail.blockedInvestorCountLabel}
              />
            </DealOperationalRailMetrics>
          </DealOperationalRailCard>
        </DealOperationalRail>
      }
      sidebar={
        <DealWorkspaceSidebar
          brandMark={entityHeader.brandMark}
          collapseNavigationLabel={t('sidebar.collapseNavigation')}
          dealTitle={entityHeader.title}
          mobileNavigationDescription={t('sidebar.mobileDescription')}
          mobileNavigationTitle={t('sidebar.mobileTitle')}
          navigationGroupLabel={t('sidebar.navigationGroup')}
          locale={locale}
          localeSelectorLabels={localeSelectorLabels}
          navItems={tabs}
          toggleNavigationLabel={t('sidebar.toggleNavigation')}
          userName={t('sidebar.userName')}
          userRole={t('sidebar.userRole')}
          workspaceLabel={t('sidebar.workspaceName')}
        />
      }
      workspaceLabel={workspaceLabel}
    >
      {children}
    </DealAppShell>
  )
}
