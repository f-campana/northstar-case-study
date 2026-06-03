import { expect, type Locator, type Page, test } from '@playwright/test'

const COMMITTED_AMOUNT_PATTERN = /4(?:\s|\u202f)850(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€/
const COMMITMENTS_TAB_LABEL = 'Engagements'
const COLLAPSE_WORKSPACE_NAVIGATION_LABEL = 'Réduire la navigation de l’espace deal'
const DEAL_SECTIONS_NAV_LABEL = 'Sections du deal'
const DOCUMENTS_TAB_LABEL = 'Documents'
const ENGLISH_LOCALE_TRIGGER_PATTERN = /Change language/
const FRENCH_LOCALE_OVERVIEW_URL_PATTERN = /\/deals\/northstar-energy\/overview\?locale=fr-FR/
const ENGLISH_LOCALE_OVERVIEW_URL_PATTERN = /\/deals\/northstar-energy\/overview\?locale=en-US/
const ENGLISH_LOCALE_MENUITEM_PATTERN = /English\s+EN/
const ENGLISH_MONEY_300_000_UNMATCHED_PATTERN = /€300,000\.00 unmatched received/
const FAKE_DOCUMENT_ACTION_PATTERN =
  /upload|request document|approve|reject|mark reviewed|resolve blocker|send reminder/i
const FAKE_INSPECTOR_ACTION_PATTERN = /send reminder|request evidence|approve|match wire/i
const INTERNAL_ROUTE_COPY_PATTERN =
  /rebuild|baseline|scaffold|placeholder|Storybook|adapter not wired|not wired|fake|demo-only|Deferred|Removed|mission-control|mission control|admin dashboard/i
const MERIDIAN_INSPECTOR_URL_PATTERN = /inspector=inv-meridian/
const MONEY_300_000_PATTERN = /300(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€/
const MONEY_450_000_PATTERN = /450(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€/
const MONEY_1_250_000_PATTERN = /1(?:\s|\u202f)250(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€/
const MONEY_1_500_000_PATTERN = /1(?:\s|\u202f)500(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€/
const MONEY_3_650_000_PATTERN = /3(?:\s|\u202f)650(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€/
const MONEY_3_950_000_PATTERN = /3(?:\s|\u202f)950(?:\s|\u202f)000,00(?:\s|\u00a0|\u202f)€/
const FRENCH_LOCALE_MENUITEM_PATTERN = /Français\s+FR/
const FRENCH_LOCALE_TRIGGER_PATTERN = /Changer la langue/
const FRENCH_PROGRESS_COMMITMENTS_QUEUE_ACTION =
  'Ouvrir la file engagements (3 demandes d’accès en attente)'
const OPEN_WORKSPACE_NAVIGATION_LABEL = 'Ouvrir la navigation de l’espace deal'
const OVERVIEW_TAB_LABEL = 'Vue d’ensemble'

async function expectActiveDealTab(page: Page, name: string) {
  await expect(
    page.getByRole('navigation', { name: DEAL_SECTIONS_NAV_LABEL }).getByRole('link', { name }),
  ).toHaveAttribute('aria-current', 'page')
}

async function expectDealShell(page: Page, activeModule: string) {
  const leftRail = page.locator('[data-slot="deal-left-rail"]')
  await expect(leftRail).toBeVisible()
  await expect(leftRail.getByRole('link', { name: activeModule })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(page.locator('[data-slot="deal-workspace-header"]')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'Northstar Energy SPV' })).toBeVisible()
}

async function expectMobileDealShell(page: Page, activeModule: string) {
  await expect(page.locator('[data-slot="deal-workspace-header"]')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'Northstar Energy SPV' })).toBeVisible()
  await expect(page.getByRole('button', { name: OPEN_WORKSPACE_NAVIGATION_LABEL })).toBeVisible()
  await page.getByRole('button', { name: OPEN_WORKSPACE_NAVIGATION_LABEL }).click()

  const mobileRail = page.locator('[data-slot="deal-left-rail"][data-mobile="true"]')
  await expect(mobileRail).toBeVisible()
  await expect(mobileRail.getByRole('link', { name: activeModule })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await page.keyboard.press('Escape')
  await expect(mobileRail).toBeHidden()
}

async function expectSidebarFooterUtilityBeforeUser(page: Page) {
  const utilityAppearsBeforeUser = await page.evaluate(() => {
    const utility = document.querySelector('[data-slot="deal-sidebar-footer-utility"]')
    const user = document.querySelector('[data-slot="deal-sidebar-user-card"]')

    if (!utility || !user) {
      return false
    }

    return Boolean(utility.compareDocumentPosition(user) & Node.DOCUMENT_POSITION_FOLLOWING)
  })

  expect(utilityAppearsBeforeUser).toBe(true)
}

async function expectCommitmentsTable(page: Page) {
  await expect(
    page.getByRole('heading', { name: 'Commitments workflow not available yet' }),
  ).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText(INTERNAL_ROUTE_COPY_PATTERN)

  const table = page.locator('[data-slot="deal-commitments-table"]')
  await expect(table).toBeVisible()
  await expect(table.getByRole('heading', { name: 'Engagements' })).toBeVisible()
  await expect(
    table.getByText('Préparation investisseurs sur KYC/KYB, signature et virement'),
  ).toBeVisible()
  await expect(table.getByLabel('Rechercher des investisseurs')).toBeVisible()
  await expect(table.locator('[data-slot="commitments-workflow-filters"]')).toBeVisible()
  await expect(table.getByRole('table', { name: 'Engagements' })).toBeVisible()
  await expect(table.getByText('Investisseur', { exact: true })).toBeVisible()
  await expect(table.getByText('Engagement', { exact: true })).toBeVisible()
  await expect(table.getByText('KYC/KYB', { exact: true })).toBeVisible()
  await expect(table.getByText('Signature', { exact: true })).toBeVisible()
  await expect(table.getByText('Virement', { exact: true })).toBeVisible()
  await expect(commitmentRow(page, 'Demo Delta Office')).toBeVisible()
  await expect(commitmentRow(page, 'Demo Alpha Vehicle')).toBeVisible()
  await expect(commitmentRow(page, 'Demo Gamma Holdings')).toBeVisible()
  await expect(table.getByText('Demo Delta SARL')).toBeVisible()
  await expect(table.getByText('Demo Alpha Vehicle LP')).toBeVisible()
  await expect(table.getByText(MONEY_1_500_000_PATTERN)).toBeVisible()
  await expect(
    table.getByText(new RegExp(`Overall committed ${COMMITTED_AMOUNT_PATTERN.source}`)),
  ).toHaveCount(0)
  await expect(
    table.getByText(new RegExp(`Total engagé ${COMMITTED_AMOUNT_PATTERN.source}`)),
  ).toBeVisible()
  await expect(table).toContainText('Vérifié')
  await expect(table).toContainText('Signé')
  await expect(commitmentRow(page, 'Demo Delta Office')).toContainText('Rapproché')
  await expect(commitmentRow(page, 'Demo Individual Investor')).toContainText('Rapproché')
  await expect(table).toContainText('Prêt pour revue de clôture')
  await expect(table).toContainText('Attention requise')
}

async function expectPendingCommitmentsQueue(page: Page) {
  const queue = pendingCommitmentsQueue(page)

  await expect(queue).toBeVisible()
  await expect(queue.getByRole('heading', { name: 'Engagements en attente' })).toBeVisible()
  await expect(
    queue.getByText('Examinez les engagements soumis avant leur entrée en suivi opérationnel.'),
  ).toBeVisible()
  await expect(pendingCommitmentRow(page, 'Demo Submission Alpha')).toBeVisible()
  await expect(pendingCommitmentRow(page, 'Demo Submission Beta')).toBeVisible()
  await expect(pendingCommitmentRow(page, 'Demo Submission Gamma')).toBeVisible()
  await expect(pendingCommitmentRow(page, 'Demo Submission Alpha')).toContainText('Soumis')
  await expect(pendingCommitmentRow(page, 'Demo Submission Beta')).toContainText('En revue')
  await expect(pendingCommitmentRow(page, 'Demo Submission Gamma')).toContainText(
    'Informations requises',
  )
  await expect(pendingCommitmentRow(page, 'Demo Submission Gamma')).toContainText(
    'En attente du justificatif d’origine des fonds',
  )
  await expect(queue).toContainText(
    'Démo fixture en lecture seule ; approbation ou rejet non enregistré',
  )
  await expect(
    pendingCommitmentRow(page, 'Demo Submission Alpha').getByRole('button', {
      name: 'Approuver l’engagement de Demo Submission Alpha',
    }),
  ).toBeDisabled()
  await expect(
    pendingCommitmentRow(page, 'Demo Submission Beta').getByRole('button', {
      name: 'Rejeter l’engagement de Demo Submission Beta',
    }),
  ).toBeDisabled()
  await expect(
    pendingCommitmentRow(page, 'Demo Submission Gamma').getByRole('button', {
      name: 'Approuver l’engagement de Demo Submission Gamma',
    }),
  ).toBeDisabled()
}

async function selectDealLocale(page: Page, triggerName: RegExp, optionName: RegExp) {
  const trigger = page.getByRole('button', { name: triggerName })
  await expect(trigger).toBeVisible()
  await trigger.click()

  const option = page.getByRole('menuitemradio', { name: optionName })
  await expect(option).toBeVisible()
  await option.click()
}

async function expectDocumentsEvidence(page: Page) {
  await expect(
    page.getByRole('heading', { name: 'Documents workflow not available yet' }),
  ).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText(INTERNAL_ROUTE_COPY_PATTERN)

  const evidence = page.locator('[data-slot="deal-documents-evidence"]')
  await expect(evidence).toBeVisible()
  await expect(evidence).toHaveAttribute('data-state', 'ready')
  await expect(evidence).toHaveAttribute('data-tone', 'danger')
  await expect(evidence.getByRole('heading', { exact: true, name: 'Documents' })).toBeVisible()
  await expect(
    evidence.getByText(
      'Preuves de clôture sur documents générés, justificatifs investisseurs et véhicule.',
    ),
  ).toBeVisible()
  await expect(evidence.locator('[data-slot="deal-documents-evidence-headline"]')).toContainText(
    '9 documents | 4 bloquants clôture | 4 problèmes document',
  )
  await expect(evidence.locator('[data-slot="deal-documents-evidence-summary"]')).toContainText(
    'Bloquants clôture',
  )
  await expect(evidence.locator('[data-slot="deal-documents-evidence-summary"]')).toContainText(
    'Rejetés/expirés',
  )

  const groups = evidence.locator('[data-slot="deal-documents-evidence-group"]')
  await expect(groups).toHaveCount(3)
  await expect(
    evidence.getByRole('heading', { name: 'Documents de clôture générés' }),
  ).toBeVisible()
  await expect(evidence.getByRole('heading', { name: 'Justificatifs investisseurs' })).toBeVisible()
  await expect(
    evidence.getByRole('heading', { name: 'Configuration véhicule et cible' }),
  ).toBeVisible()
  await expect(groups.filter({ hasText: 'Documents de clôture générés' })).toContainText(
    'Espace clôture protégé',
  )
  await expect(groups.filter({ hasText: 'Justificatifs investisseurs' })).toContainText(
    'Opérations internes',
  )
  await expect(groups.filter({ hasText: 'Configuration véhicule et cible' })).toContainText(
    'Data room investisseur',
  )

  const meridianDocument = evidence.locator(
    '[data-slot="deal-documents-evidence-document"][data-document-id="doc-meridian-ubo"]',
  )
  await expect(meridianDocument).toBeVisible()
  await expect(meridianDocument).toHaveAttribute('data-status', 'missing')
  await expect(meridianDocument).toHaveAttribute('data-tone', 'danger')
  await expect(meridianDocument).toHaveAttribute('data-blocks-closing', 'true')
  await expect(meridianDocument).toContainText('Manquant')
  await expect(meridianDocument).toContainText('Bloque la clôture')
  await expect(meridianDocument).toContainText('Investisseur lié')
  await expect(meridianDocument).toContainText('Demo Alpha Vehicle')

  const subscriptionBulletin = evidence.locator(
    '[data-slot="deal-documents-evidence-document"][data-document-id="doc-subscription-bulletin"]',
  )
  await expect(subscriptionBulletin).toHaveAttribute('data-status', 'under_review')
  await expect(subscriptionBulletin).toContainText('En revue')

  const albaIdentity = evidence.locator(
    '[data-slot="deal-documents-evidence-document"][data-document-id="doc-alba-identity"]',
  )
  await expect(albaIdentity).toHaveAttribute('data-status', 'approved')
  await expect(albaIdentity).toContainText('Approuvé')
  await expect(albaIdentity).toContainText('Validé pour clôture')
  await expect(albaIdentity).toContainText('Demo Delta Office')

  const riverbendProof = evidence.locator(
    '[data-slot="deal-documents-evidence-document"][data-document-id="doc-riverbend-proof-address"]',
  )
  await expect(riverbendProof).toHaveAttribute('data-status', 'expired')
  await expect(riverbendProof).toContainText('Expiré')
  await expect(riverbendProof).toContainText('Demo Gamma Holdings')

  const targetLegalPack = evidence.locator(
    '[data-slot="deal-documents-evidence-document"][data-document-id="doc-target-legal-pack"]',
  )
  await expect(targetLegalPack).toHaveAttribute('data-status', 'rejected')
  await expect(targetLegalPack).toContainText('Rejeté')
  await expect(targetLegalPack).toContainText('Bloque la clôture')

  await expect(evidence.getByRole('button', { name: FAKE_DOCUMENT_ACTION_PATTERN })).toHaveCount(0)
}

function commitmentRow(page: Page, investorName: string) {
  return page.locator('[data-slot="commitment-investor-row"]').filter({ hasText: investorName })
}

function pendingCommitmentsQueue(page: Page) {
  return page.locator('[data-slot="deal-pending-commitments-table"]')
}

function pendingCommitmentRow(page: Page, investorName: string) {
  return page.locator('[data-slot="pending-commitment-row"]').filter({ hasText: investorName })
}

function commitmentInspectorPanel(page: Page) {
  return page.getByRole('dialog', { name: 'Détails de l’engagement' })
}

function commitmentInspectorSheetContent(page: Page) {
  return page.locator('[data-slot="sheet-content"][data-side="right"]')
}

function commitmentInspectorSheetOverlay(page: Page) {
  return page.locator('[data-slot="sheet-overlay"]')
}

async function expectNoHorizontalPageOverflow(page: Page) {
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )

  expect(hasHorizontalOverflow).toBe(false)
}

async function waitForLocatorAnimations(locator: Locator) {
  await locator.evaluate(async (element) => {
    await Promise.all(
      element.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
    )
  })
}

async function expectCommitmentInspectorDrawerOnRight(page: Page) {
  const viewport = page.viewportSize()

  expect(viewport).not.toBeNull()

  if (viewport === null) {
    throw new Error('Expected a viewport size before checking drawer placement.')
  }

  const placement = await commitmentInspectorSheetContent(page).evaluate((element) => {
    const rect = element.getBoundingClientRect()
    const style = window.getComputedStyle(element)

    return {
      cssRight: style.right,
      cssTop: style.top,
      height: rect.height,
      left: rect.left,
      position: style.position,
      width: rect.width,
    }
  })

  expect(placement.position).toBe('fixed')
  expect(Number.parseFloat(placement.cssRight)).toBeCloseTo(0, 0)
  expect(Number.parseFloat(placement.cssTop)).toBeCloseTo(0, 0)
  expect(placement.left).toBeGreaterThanOrEqual(0)
  expect(placement.width).toBeGreaterThan(0)
  expect(placement.width).toBeLessThanOrEqual(viewport.width)
  expect(placement.height).toBeGreaterThan(0)
}

async function expectCommitmentInspectorClosed(page: Page) {
  await expect(commitmentInspectorPanel(page)).toHaveCount(0)
  await expect(page.locator('[data-slot="deal-commitment-inspector-panel"]')).toHaveCount(0)
  await expect(page.locator('[data-slot="deal-commitment-inspector"]')).toHaveCount(0)
  await expect(page.getByText('Aucun engagement sélectionné')).toHaveCount(0)
  await expect(
    page.getByText('Ouvrir un investisseur pour inspecter les blocages et preuves.'),
  ).toHaveCount(0)
}

async function openDemoAlphaInspectorWithKeyboard(page: Page) {
  const demoAlphaRow = commitmentRow(page, 'Demo Alpha Vehicle')

  await expect(demoAlphaRow).toBeVisible()
  await page.getByRole('button', { name: 'Ouvrir l’engagement de Demo Alpha Vehicle' }).focus()
  await Promise.all([page.waitForURL(MERIDIAN_INSPECTOR_URL_PATTERN), page.keyboard.press('Enter')])

  const activeDemoAlphaRow = commitmentRow(page, 'Demo Alpha Vehicle')

  await expect(activeDemoAlphaRow).toHaveAttribute('data-active', 'true')
  await expect(activeDemoAlphaRow).toHaveAttribute('data-drawer-open', 'true')
  await expect(commitmentInspectorPanel(page)).toBeVisible()
  await expect(
    commitmentInspectorPanel(page).getByText('Inspecter la préparation investisseur'),
  ).toBeVisible()
  await expect(
    commitmentInspectorPanel(page).getByRole('button', {
      name: 'Fermer l’inspecteur engagement',
    }),
  ).toBeVisible()
}

async function expectDemoAlphaCommitmentInspector(page: Page) {
  const inspector = commitmentInspectorPanel(page).locator(
    '[data-slot="deal-commitment-inspector"]',
  )

  await expect(inspector).toHaveAttribute('data-state', 'ready')
  await expect(inspector.getByRole('heading', { name: 'Demo Alpha Vehicle' })).toBeVisible()
  await expect(inspector.getByText('Demo Alpha Vehicle LP')).toBeVisible()
  await expect(inspector.getByText('closing@demo-alpha.example')).toBeVisible()
  await expect(
    inspector.getByText(new RegExp(`${MONEY_1_250_000_PATTERN.source} Engagement`)),
  ).toBeVisible()
  await expect(inspector.locator('[data-slot="deal-commitment-readiness"]')).toContainText(
    'KYC: Approuvé',
  )
  await expect(inspector.locator('[data-slot="deal-commitment-readiness"]')).toContainText(
    'KYB: En revue',
  )
  await expect(inspector.locator('[data-slot="deal-commitment-blockers"]')).toContainText(
    'Justificatifs KYB Demo Alpha incomplets',
  )
  await expect(inspector.locator('[data-slot="deal-commitment-documents"]')).toContainText(
    'Déclaration UBO Demo Alpha',
  )
  await expect(inspector.locator('[data-slot="deal-commitment-activity"]')).toContainText(
    'Demo Alpha Vehicle doit fournir les justificatifs KYB avant signature.',
  )
  await expect(inspector.getByRole('button', { name: FAKE_INSPECTOR_ACTION_PATTERN })).toHaveCount(
    0,
  )
}

async function expectOperationalRail(page: Page) {
  const rail = page.locator('[data-slot="deal-operational-rail"]')
  await expect(rail).toBeVisible()
  await expect(rail.locator('[data-slot="deal-progress-panel"]')).toBeVisible()
  await expect(rail.getByRole('heading', { name: 'Progression du deal' })).toBeVisible()
  await expect(rail.getByText('Revue de clôture')).toBeVisible()
  await expect(rail.getByText(COMMITTED_AMOUNT_PATTERN)).toBeVisible()
  await expect(rail.getByRole('heading', { name: 'Instantané opérationnel' })).toBeVisible()
  await expect(rail.getByText('Bloqué', { exact: true })).toBeVisible()
  await expect(rail.getByRole('heading', { name: 'File d’exceptions' })).toBeVisible()
  await expect(rail.getByText('Blocages critiques', { exact: true })).toBeVisible()
}

async function expectOperationalOverview(page: Page) {
  await expect(
    page.getByRole('heading', { name: 'Overview workflow not available yet' }),
  ).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText(INTERNAL_ROUTE_COPY_PATTERN)

  const overview = page.locator('[data-slot="deal-operational-overview"]')
  await expect(overview).toBeVisible()
  await expect(overview).toHaveAttribute('data-state', 'ready')
  await expect(overview).toHaveAttribute('data-readiness-state', 'blocked')
  await expect(overview.getByRole('heading', { name: 'Vue d’ensemble' })).toBeVisible()
  await expect(overview.getByText('Bloqué pour clôture')).toBeVisible()

  const readiness = overview.locator('[data-slot="deal-operational-readiness"]')
  await expect(readiness.getByRole('heading', { name: 'Préparation clôture' })).toBeVisible()
  await expect(
    readiness.getByText('Résoudre les exceptions bloquantes avant clôture'),
  ).toBeVisible()
  await expect(readiness.getByText('Identité investisseur')).toBeVisible()
  await expect(readiness.getByText('Critique')).toBeVisible()
  await expect(readiness.getByText('À surveiller')).toBeVisible()
  await expect(readiness.getByText('Info')).toBeVisible()

  const capital = overview.locator('[data-slot="deal-operational-capital"]')
  await expect(capital.getByRole('heading', { name: 'Rapprochement capital' })).toBeVisible()
  await expect(
    capital.getByText(new RegExp(`${MONEY_300_000_PATTERN.source} reçu non rapproché`)),
  ).toBeVisible()
  await expect(
    capital.getByText(new RegExp(`${MONEY_3_950_000_PATTERN.source} reçu`)),
  ).toBeVisible()
  await expect(
    capital.getByText(new RegExp(`${MONEY_3_650_000_PATTERN.source} Fonds rapprochés`)),
  ).toBeVisible()
  await expect(
    capital.getByText('92% du capital reçu rapproché; acceptation finance en attente'),
  ).toBeVisible()
  await expect(capital.getByText('Preuves d’exception')).toBeVisible()
  await expect(capital.getByText('Signé non reçu', { exact: true })).toBeVisible()
  await expect(
    capital.getByText(new RegExp(`${MONEY_450_000_PATTERN.source} signé non reçu`)),
  ).toBeVisible()
  await expect(capital).not.toContainText(
    new RegExp(`${COMMITTED_AMOUNT_PATTERN.source} committed`),
  )
  await expect(capital).not.toContainText('97% of target committed')
  await expect(capital).not.toContainText('Net investable amount')

  const blockers = overview.locator('[data-slot="deal-operational-blockers"]')
  await expect(blockers.getByRole('heading', { name: 'Blocages prioritaires' })).toBeVisible()
  await expect(blockers.getByText('Le virement Demo Beta requiert un rapprochement')).toBeVisible()
  await expect(blockers.getByText('La date de clôture requiert une revue opérateur')).toBeVisible()
  await expect(blockers.getByText('Justificatifs KYB Demo Alpha incomplets')).toBeVisible()

  const activity = overview.locator('[data-slot="deal-operational-activity"]')
  await expect(activity.getByRole('heading', { name: 'Dernière activité' })).toBeVisible()
  await expect(
    activity.getByText('Demo Delta Office a terminé le dossier de souscription.'),
  ).toBeVisible()
}

test('root route renders the workspace entry and opens Northstar overview', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Espaces deal' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Espaces deal actifs' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Northstar Energy SPV' })).toBeVisible()
  await expect(page.getByText('Northstar Energy SCSp au Luxembourg')).toBeVisible()
  await expect(page.getByText('Blocages ouverts', { exact: true })).toBeVisible()
  await expect(page.getByText('Investisseurs', { exact: true })).toBeVisible()

  const dealLink = page.getByRole('link', { name: 'Ouvrir l’espace' })
  await expect(dealLink).toHaveAttribute('href', '/deals/northstar-energy/overview')
  await dealLink.click()

  await expect(page).toHaveURL('/deals/northstar-energy/overview')
  await expect(page.getByRole('heading', { level: 1, name: 'Northstar Energy SPV' })).toBeVisible()
  await expect(page.locator('[data-slot="deal-operational-overview"]')).toBeVisible()
  await expect(
    page
      .getByRole('navigation', { name: DEAL_SECTIONS_NAV_LABEL })
      .getByRole('link', { name: OVERVIEW_TAB_LABEL }),
  ).toHaveAttribute('aria-current', 'page')
})

test('english locale override renders app and fixture copy in English', async ({ page }) => {
  await page.goto('/deals/northstar-energy/overview?locale=en-US')

  await expect(page).toHaveURL(ENGLISH_LOCALE_OVERVIEW_URL_PATTERN)
  await expect(page.getByRole('heading', { level: 1, name: 'Northstar Energy SPV' })).toBeVisible()
  await expect(
    page.getByRole('navigation', { name: 'Deal sections' }).getByRole('link', {
      name: 'Overview',
    }),
  ).toHaveAttribute('aria-current', 'page')

  const overview = page.locator('[data-slot="deal-operational-overview"]')
  await expect(overview.getByRole('heading', { name: 'Overview' })).toBeVisible()
  await expect(overview.getByText('Blocked from close')).toBeVisible()
  await expect(overview.getByRole('heading', { name: 'Capital reconciliation' })).toBeVisible()
  await expect(overview.getByText(ENGLISH_MONEY_300_000_UNMATCHED_PATTERN)).toBeVisible()
  await expect(overview.getByText('Demo Beta wire requires reconciliation')).toBeVisible()
  await expect(
    overview.getByText('Demo Delta Office completed the subscription package.'),
  ).toBeVisible()
})

test('deal locale selector switches the workspace locale', async ({ page }) => {
  await page.goto('/deals/northstar-energy/overview')

  const localeTrigger = page.locator('[data-slot="deal-locale-selector-trigger"]')
  await expect(localeTrigger).toBeVisible()
  await expect(localeTrigger).toContainText('Langue')

  await selectDealLocale(page, FRENCH_LOCALE_TRIGGER_PATTERN, ENGLISH_LOCALE_MENUITEM_PATTERN)
  await expect(page).toHaveURL(ENGLISH_LOCALE_OVERVIEW_URL_PATTERN)
  await expect(page.locator('[data-slot="deal-operational-overview"]')).toContainText(
    'Capital reconciliation',
  )
  await expect(page.locator('[data-slot="deal-locale-selector-trigger"]')).toContainText('Language')

  await selectDealLocale(page, ENGLISH_LOCALE_TRIGGER_PATTERN, FRENCH_LOCALE_MENUITEM_PATTERN)
  await expect(page).toHaveURL(FRENCH_LOCALE_OVERVIEW_URL_PATTERN)
  await expect(page.locator('[data-slot="deal-operational-overview"]')).toContainText(
    'Rapprochement capital',
  )
  await expect(page.locator('[data-slot="deal-locale-selector-trigger"]')).toContainText('Langue')
})

test('deal sidebar footer keeps language utility above user identity', async ({ page }) => {
  await page.goto('/deals/northstar-energy/overview')

  await expect(page.locator('[data-slot="deal-sidebar-footer-utility"]')).toBeVisible()
  await expect(page.locator('[data-slot="deal-sidebar-user-card"]')).toBeVisible()
  await expectSidebarFooterUtilityBeforeUser(page)
})

test('deal sidebar truncated header labels expose full text with tooltip', async ({ page }) => {
  await page.goto('/deals/northstar-energy/overview')

  const dealTitle = page.locator('[data-slot="deal-sidebar-deal-title"]')

  await expect(dealTitle).toHaveAttribute('data-truncated', 'true')
  await dealTitle.hover()
  await expect(page.getByRole('tooltip')).toHaveText('Northstar Energy SPV')
})

test('deal overview route renders the operational overview', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await page.goto('/deals/northstar-energy')

  await expect(page).toHaveURL('/deals/northstar-energy/overview')
  await expectDealShell(page, OVERVIEW_TAB_LABEL)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  await expectOperationalOverview(page)
  await expectOperationalRail(page)
  await expectActiveDealTab(page, OVERVIEW_TAB_LABEL)

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )

  expect(hasHorizontalOverflow).toBe(false)
})

test('legacy deal about route redirects to overview', async ({ page }) => {
  await page.goto('/deals/northstar-energy/about')

  await expect(page).toHaveURL('/deals/northstar-energy/overview')
  await expectDealShell(page, OVERVIEW_TAB_LABEL)
  await expectOperationalOverview(page)
  await expectActiveDealTab(page, OVERVIEW_TAB_LABEL)
})

test('deal overview avoids page overflow and keeps main content before rail on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ height: 900, width: 390 })
  await page.goto('/deals/northstar-energy/overview')

  await expectMobileDealShell(page, OVERVIEW_TAB_LABEL)
  await expectOperationalOverview(page)
  await expectOperationalRail(page)

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  const overviewAppearsBeforeRail = await page.evaluate(() => {
    const overview = document.querySelector('[data-slot="deal-operational-overview"]')
    const rail = document.querySelector('[data-slot="deal-operational-rail"]')

    if (!overview || !rail) {
      return false
    }

    return Boolean(overview.compareDocumentPosition(rail) & Node.DOCUMENT_POSITION_FOLLOWING)
  })

  expect(hasHorizontalOverflow).toBe(false)
  expect(overviewAppearsBeforeRail).toBe(true)
})

test('deal sidebar collapsed state persists after reload', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await page.goto('/deals/northstar-energy/overview')

  const sidebarState = page.locator('[data-slot="sidebar"][data-state]')

  await expect(sidebarState).toHaveAttribute('data-state', 'expanded')
  await page.getByRole('button', { name: COLLAPSE_WORKSPACE_NAVIGATION_LABEL }).click()
  await expect(sidebarState).toHaveAttribute('data-state', 'collapsed')

  await page.reload()

  await expect(sidebarState).toHaveAttribute('data-state', 'collapsed')
})

test('mobile deal sidebar closes after navigating from a rail link', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 390 })
  await page.goto('/deals/northstar-energy/overview')
  await page.getByRole('button', { name: OPEN_WORKSPACE_NAVIGATION_LABEL }).click()

  const mobileRail = page.locator('[data-slot="deal-left-rail"][data-mobile="true"]')

  await expect(mobileRail).toBeVisible()
  await mobileRail.getByRole('link', { name: DOCUMENTS_TAB_LABEL }).click()
  await expect(page).toHaveURL('/deals/northstar-energy/documents')
  await expect(mobileRail).toBeHidden()
  await expectDocumentsEvidence(page)
})

test('deal progression action opens the commitments workflow', async ({ page }) => {
  await page.goto('/deals/northstar-energy/overview')

  await page
    .locator('[data-slot="deal-progress-panel"]')
    .getByRole('button', { name: FRENCH_PROGRESS_COMMITMENTS_QUEUE_ACTION })
    .click()

  await expect(page).toHaveURL('/deals/northstar-energy/commitments')
  await expectDealShell(page, COMMITMENTS_TAB_LABEL)
  await expectActiveDealTab(page, COMMITMENTS_TAB_LABEL)
  await expectPendingCommitmentsQueue(page)
  await expectCommitmentsTable(page)
})

test('deal commitments route renders the commitments table', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await page.goto('/deals/northstar-energy/commitments')

  await expect(page).toHaveURL('/deals/northstar-energy/commitments')
  await expectDealShell(page, COMMITMENTS_TAB_LABEL)
  await expectActiveDealTab(page, COMMITMENTS_TAB_LABEL)
  await expectPendingCommitmentsQueue(page)
  await expectCommitmentsTable(page)
  await expectCommitmentInspectorClosed(page)
  await expectOperationalRail(page)

  const pendingQueueAppearsBeforeTable = await page.evaluate(() => {
    const queue = document.querySelector('[data-slot="deal-pending-commitments-table"]')
    const table = document.querySelector('[data-slot="deal-commitments-table"]')

    if (!queue || !table) {
      return false
    }

    return Boolean(queue.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING)
  })

  expect(pendingQueueAppearsBeforeTable).toBe(true)
})

test('deal pending commitments queue keeps fixture approve and reject actions disabled', async ({
  page,
}) => {
  await page.goto('/deals/northstar-energy/commitments')
  await expectPendingCommitmentsQueue(page)

  await expect(pendingCommitmentRow(page, 'Demo Submission Alpha')).toBeVisible()
  await expect(pendingCommitmentRow(page, 'Demo Submission Beta')).toBeVisible()
  await expectCommitmentsTable(page)
})

test('deal commitment inspector drawer opens on the right and closes cleanly', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await page.goto('/deals/northstar-energy/commitments')

  await openDemoAlphaInspectorWithKeyboard(page)

  const drawer = commitmentInspectorSheetContent(page)

  await expect(drawer).toHaveCount(1)
  await expect(drawer).toHaveAttribute('data-state', 'open')
  await expect(drawer).toHaveAttribute('data-side', 'right')
  await expectCommitmentInspectorDrawerOnRight(page)
  await expect(commitmentInspectorSheetOverlay(page)).toBeVisible()
  await expectNoHorizontalPageOverflow(page)

  await commitmentInspectorPanel(page)
    .getByRole('button', { name: 'Fermer l’inspecteur engagement' })
    .click()
  await expectCommitmentInspectorClosed(page)
})

test('deal commitment inspector drawer remains usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ height: 900, width: 1440 })
  await page.goto('/deals/northstar-energy/commitments')

  await openDemoAlphaInspectorWithKeyboard(page)
  await expect(commitmentInspectorSheetContent(page)).toHaveAttribute('data-state', 'open')
  await expect(commitmentInspectorSheetOverlay(page)).toBeVisible()
  await expectCommitmentInspectorDrawerOnRight(page)

  await commitmentInspectorPanel(page)
    .getByRole('button', { name: 'Fermer l’inspecteur engagement' })
    .click()
  await expectCommitmentInspectorClosed(page)
})

test('deal commitments table supports search and workflow filters', async ({ page }) => {
  await page.goto('/deals/northstar-energy/commitments')

  await openDemoAlphaInspectorWithKeyboard(page)
  await expectDemoAlphaCommitmentInspector(page)

  await commitmentInspectorPanel(page)
    .getByRole('button', { name: 'Fermer l’inspecteur engagement' })
    .click()
  await expectCommitmentInspectorClosed(page)

  await page.getByLabel('Rechercher des investisseurs').fill('Demo Alpha')
  await expect(commitmentRow(page, 'Demo Alpha Vehicle')).toBeVisible()
  await expect(commitmentRow(page, 'Demo Delta Office')).toHaveCount(0)
  await expect(page.getByText('1 investisseur')).toBeVisible()

  await page.getByLabel('Rechercher des investisseurs').fill('')
  await page.getByRole('button', { name: 'Virement en attente' }).click()
  await expect(commitmentRow(page, 'Demo Alpha Vehicle')).toBeVisible()
  await expect(commitmentRow(page, 'Demo Gamma Holdings')).toBeVisible()
  await expect(commitmentRow(page, 'Demo Delta Office')).toHaveCount(0)
  await expectCommitmentInspectorClosed(page)
})

test('deal commitments row opener is keyboard reachable and selection stays separate', async ({
  page,
}) => {
  await page.goto('/deals/northstar-energy/commitments')

  await expectCommitmentInspectorClosed(page)

  const helixRow = commitmentRow(page, 'Demo Beta Vehicle')
  await expect(helixRow).toBeVisible()
  await page
    .getByRole('checkbox', { name: 'Sélectionner l’engagement de Demo Beta Vehicle' })
    .click()
  await expect(helixRow).toHaveAttribute('data-batch-selected', 'true')
  await expect(helixRow).toHaveAttribute('data-drawer-open', 'false')
  await expectCommitmentInspectorClosed(page)

  const demoAlphaRow = commitmentRow(page, 'Demo Alpha Vehicle')
  await expect(demoAlphaRow).toHaveAttribute('data-drawer-open', 'false')
  await openDemoAlphaInspectorWithKeyboard(page)
  await expect(demoAlphaRow).toHaveAttribute('data-drawer-open', 'true')
  await expect(demoAlphaRow).toHaveAttribute('data-batch-selected', 'false')
  await expect(helixRow).toHaveAttribute('data-batch-selected', 'true')
  await expect(helixRow).toHaveAttribute('data-drawer-open', 'false')
  await expectDemoAlphaCommitmentInspector(page)

  await commitmentInspectorPanel(page)
    .getByRole('button', { name: 'Fermer l’inspecteur engagement' })
    .click()
  await expectCommitmentInspectorClosed(page)
  await expect(demoAlphaRow).toHaveAttribute('data-drawer-open', 'false')
  await expect(helixRow).toHaveAttribute('data-batch-selected', 'true')
})

test('deal commitments route avoids page overflow and keeps main content before rail on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ height: 900, width: 390 })
  await page.goto('/deals/northstar-energy/commitments')

  await expectMobileDealShell(page, COMMITMENTS_TAB_LABEL)
  await expectActiveDealTab(page, COMMITMENTS_TAB_LABEL)
  await expectCommitmentsTable(page)
  await expectOperationalRail(page)
  await openDemoAlphaInspectorWithKeyboard(page)
  await expectDemoAlphaCommitmentInspector(page)
  await waitForLocatorAnimations(commitmentInspectorSheetContent(page))

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  const commitmentsTableAppearsBeforeRail = await page.evaluate(() => {
    const table = document.querySelector('[data-slot="deal-commitments-table"]')
    const rail = document.querySelector('[data-slot="deal-operational-rail"]')

    if (!table || !rail) {
      return false
    }

    return Boolean(table.compareDocumentPosition(rail) & Node.DOCUMENT_POSITION_FOLLOWING)
  })
  const closeButtonBox = await commitmentInspectorPanel(page)
    .getByRole('button', { name: 'Fermer l’inspecteur engagement' })
    .boundingBox()

  expect(hasHorizontalOverflow).toBe(false)
  expect(commitmentsTableAppearsBeforeRail).toBe(true)
  expect(closeButtonBox).not.toBeNull()
  expect(closeButtonBox?.x).toBeGreaterThanOrEqual(0)
  expect((closeButtonBox?.x ?? 0) + (closeButtonBox?.width ?? 0)).toBeLessThanOrEqual(390)
})

test('deal documents route renders document evidence', async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await page.goto('/deals/northstar-energy/overview')

  const tabs = page.getByRole('navigation', { name: DEAL_SECTIONS_NAV_LABEL })

  await tabs.getByRole('link', { name: DOCUMENTS_TAB_LABEL }).click()
  await expect(page).toHaveURL('/deals/northstar-energy/documents')
  await expectDealShell(page, DOCUMENTS_TAB_LABEL)
  await expectActiveDealTab(page, DOCUMENTS_TAB_LABEL)
  await expectDocumentsEvidence(page)
  await expectOperationalRail(page)
})

test('deal documents route avoids page overflow and keeps main content before rail on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ height: 900, width: 390 })
  await page.goto('/deals/northstar-energy/documents')

  await expectMobileDealShell(page, DOCUMENTS_TAB_LABEL)
  await expectActiveDealTab(page, DOCUMENTS_TAB_LABEL)
  await expectDocumentsEvidence(page)
  await expectOperationalRail(page)

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  const documentsEvidenceAppearsBeforeRail = await page.evaluate(() => {
    const evidence = document.querySelector('[data-slot="deal-documents-evidence"]')
    const rail = document.querySelector('[data-slot="deal-operational-rail"]')

    if (!evidence || !rail) {
      return false
    }

    return Boolean(evidence.compareDocumentPosition(rail) & Node.DOCUMENT_POSITION_FOLLOWING)
  })

  expect(hasHorizontalOverflow).toBe(false)
  expect(documentsEvidenceAppearsBeforeRail).toBe(true)
})

test('unsupported deal route renders the not-found UI', async ({ page }) => {
  await page.goto('/deals/unknown')

  await expect(page.getByRole('heading', { level: 1, name: 'Deal introuvable' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/')
})

test('unsupported nested deal routes render the not-found UI', async ({ page }) => {
  for (const segment of ['overview', 'about', 'commitments', 'documents']) {
    await page.goto(`/deals/unknown/${segment}`)

    await expect(page.getByRole('heading', { level: 1, name: 'Deal introuvable' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute(
      'href',
      '/',
    )
  }
})
