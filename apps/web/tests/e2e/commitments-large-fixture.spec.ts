import { expect, type Page, test } from '@playwright/test'

const selectedInspectorUrlPattern = /inspector=inv-large-1042/

test.skip(
  process.env.NORTHSTAR_E2E_LARGE_COMMITMENTS !== '1',
  'Large commitments fixture is opt-in and must not be exposed by the default e2e server.',
)

test('large-fixture commitments search, filters, and inspector state remain usable', async ({
  page,
}) => {
  await page.setViewportSize({ height: 900, width: 1440 })
  await page.goto('/deals/northstar-energy-large-fixture/commitments')

  await expect(page.locator('[data-slot="deal-commitments-table"]')).toBeVisible()
  await expect(page.getByText('3000 investors')).toBeVisible()
  await expect(page.getByLabel('Search investors')).toBeVisible()

  await page.getByLabel('Search investors').fill('Large Fixture Investor 1042')
  await expect(commitmentRow(page, 'Large Fixture Investor 1042')).toBeVisible()
  await expect(page.getByText('1 investor')).toBeVisible()
  await expectCommitmentInspectorClosed(page)

  await page.getByLabel('Search investors').fill('')
  await page.getByRole('button', { name: 'Wire pending' }).click()
  await expect(commitmentRow(page, 'Large Fixture Investor 0002')).toBeVisible()
  await expect(commitmentRow(page, 'Large Fixture Investor 0004')).toBeVisible()
  await expect(page.locator('[data-slot="commitment-investor-row"]')).toHaveCount(8)
  await expectCommitmentInspectorClosed(page)

  await page.getByLabel('Search investors').fill('Large Fixture Investor 1042')
  await expect(commitmentRow(page, 'Large Fixture Investor 1042')).toBeVisible()

  await page.getByRole('button', { name: 'Open Large Fixture Investor 1042 commitment' }).click()
  await expect(page).toHaveURL(selectedInspectorUrlPattern)

  const inspector = page.getByRole('dialog', { name: 'Commitment details' })
  await expect(inspector).toBeVisible()
  await expect(
    inspector.getByRole('heading', { exact: true, name: 'Large Fixture Investor 1042' }),
  ).toBeVisible()
})

const commitmentRow = (page: Page, investorName: string) =>
  page.locator('[data-slot="commitment-investor-row"]').filter({ hasText: investorName })

const expectCommitmentInspectorClosed = async (page: Page) => {
  await expect(page.getByRole('dialog', { name: 'Commitment details' })).toHaveCount(0)
  await expect(page.locator('[data-slot="deal-commitment-inspector-panel"]')).toHaveCount(0)
  await expect(page.locator('[data-slot="deal-commitment-inspector"]')).toHaveCount(0)
}
