import type { Page } from '@playwright/test'
import {
  DEPLOYED_SECTIONS,
  installDefaultMocks,
} from '../../sentinel/frontend/vue/e2e/support/mockApi'

export { openSettingsGroups } from '../../sentinel/frontend/vue/e2e/support/settingsGroups'
export { waitForShellHydration } from '../../sentinel/frontend/vue/e2e/support/hydrationGate'
export {
  clearPersistedState,
  seedSidebarOpen,
  seedSidebarTabMap,
} from '../../sentinel/frontend/vue/e2e/support/seedStore'

/** Answers `path` with `body` as JSON. */
async function fulfillJson(page: Page, path: string, body: unknown): Promise<void> {
  await page.route(path, (route) => {
    void route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) })
  })
}

/**
 * The backend of the Air app, as its browser specs see it: the platform's
 * stubs, with Air as the only section beside the radio hub and the two SDR
 * Managers. An ADS-B SDR is chosen but no aircraft are in range; a spec adds
 * its own with `page.route()` after this.
 */
export async function installAirAppMocks(page: Page): Promise<void> {
  await installDefaultMocks(page)

  // As the real backend lists this app: its section, then the radio services.
  await fulfillJson(page, '/api/app/sections', {
    sections: [
      { id: 'air', kind: 'section', remoteEntry: '/remotes/air/remoteEntry.js' },
      ...DEPLOYED_SECTIONS,
    ],
  })

  // An ADS-B SDR is chosen, so Air opens on its map and not the "No SDR
  // configured" card.
  await fulfillJson(page, '/api/settings', {
    air: {
      enabled: true,
      offgridSdrSource: { sdr_manager_host_id: 1, sdr_manager_device_id: 'serial:E2E' },
    },
    app: {},
  })
  await fulfillJson(page, '/api/sdr/adsb/claim', {
    source: { sdr_manager_host_id: 1, sdr_manager_device_id: 'serial:E2E' },
    reservation: null,
    tuned: { center_hz: 1_090_000_000, sample_rate: 2_400_000 },
    renew_within_seconds: 60,
  })
  await fulfillJson(page, '**/api/air/adsb/point/**', { ac: [] })
}
