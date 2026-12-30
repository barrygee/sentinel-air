import { test, expect, type Page } from '@playwright/test'
import {
  clearPersistedState,
  installAirAppMocks,
  openSettingsGroups,
  waitForShellHydration,
} from './support/airApp'

/** Air's own Settings page. The panel itself is tested in the platform's repo. */

/** The Settings card titled exactly `title` (descriptions can name other settings). */
function settingCard(page: Page, title: string) {
  return page
    .locator('#settings-body .settings-item')
    .filter({ has: page.locator('.settings-item-label', { hasText: new RegExp(`^${title}$`) }) })
}

test.describe('Air settings', () => {
  test.beforeEach(async ({ page }) => {
    await clearPersistedState(page)
    await installAirAppMocks(page)
  })

  test('AIR shows its SDR settings, with no online data source', async ({ page }) => {
    await page.goto('/air/')
    await waitForShellHydration(page)
    await page.getByRole('button', { name: /^settings$/i }).click()
    await page
      .locator('#settings-sidebar .settings-nav-item:has(.settings-nav-item-label:text-is("AIR"))')
      .click()
    await openSettingsGroups(page)
    await expect(settingCard(page, 'ADS-B SDR')).toBeVisible()
    await expect(settingCard(page, 'Data Source')).toHaveCount(0)
  })
})
