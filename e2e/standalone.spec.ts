import { test, expect } from '@playwright/test'
import { clearPersistedState, installAirAppMocks, waitForShellHydration } from './support/airApp'

/** What differs because Air is the app's only section, with no SDR section beside it. */
test.describe('Air as an app of its own', () => {
  test.beforeEach(async ({ page }) => {
    await clearPersistedState(page)
    await installAirAppMocks(page)
  })

  test('opens on Air under its own name, with no section links', async ({ page }) => {
    await page.goto('/')
    await waitForShellHydration(page)

    await expect(page).toHaveURL(/\/air\/$/)
    await expect(page).toHaveTitle('SENTINEL AIR')
    await expect(page.getByRole('region', { name: /air domain map/i })).toBeAttached()
    await expect(page.getByRole('navigation', { name: /domains/i })).toHaveCount(0)
  })

  test('an airport lists its frequencies as text, with nothing to tune', async ({ page }) => {
    await page.goto('/air/')
    await waitForShellHydration(page)
    await page.locator('[data-tab="search"]').click()
    await page.locator('.msb-rail-subbtn[data-filter-cat="airports"]').click()
    await page.getByRole('combobox', { name: /filter aircraft by callsign/i }).fill('EGLL')
    await page.locator('.bfp-result-item').first().click()

    // The frequencies reached the page, so the missing buttons are not down to missing data.
    const frequencies = page.locator('.apt-acc-freq')
    await expect(frequencies.first()).toBeVisible()
    await expect(frequencies.first()).toContainText(/\d{3}\.\d{3}.* · AM/)
    await expect(page.locator('button.apt-acc-freq')).toHaveCount(0)
  })
})
