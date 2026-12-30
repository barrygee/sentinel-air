import { describe, it, expect } from 'vitest'
import type { SettingControl } from '@sentinel/shell-api/types/settings'
import { getSettingItems, getSettingsSections } from '@sentinel/shell-api/shell/settingsRegistry'
import { registerAirSettings } from './settings'
import AdsbSdrSourceControl from './settings/AdsbSdrSourceControl.vue'
import AdsbTagFieldsControl from './settings/AdsbTagFieldsControl.vue'
import AircraftIconStyleControl from './settings/AircraftIconStyleControl.vue'
import MapLayersControl from './settings/MapLayersControl.vue'
import OverheadAlertsControl from './settings/OverheadAlertsControl.vue'
import SquawkWatchIntervalControl from './settings/SquawkWatchIntervalControl.vue'

registerAirSettings()

/**
 * Air's part of the Settings catalogue: which control edits each setting, with
 * which props and events, and its card layout. Pinned, so moving a setting
 * can't silently change how it is edited.
 */
const EXPECTED: Array<[id: string, control: SettingControl]> = [
  ['air-offgrid-sdr-source', { component: AdsbSdrSourceControl, emits: ['stage'] }],
  [
    'air-offgrid-squawk-watch-interval',
    { component: SquawkWatchIntervalControl, inline: true, emits: ['stage', 'commit'] },
  ],
  [
    'map-layers',
    { component: MapLayersControl, emits: ['stage'], layout: 'half', naturalHeight: true },
  ],
  [
    'air-aircraft-icon-style',
    { component: AircraftIconStyleControl, inline: true, emits: ['stage'] },
  ],
  ['air-tag-fields', { component: AdsbTagFieldsControl, emits: ['stage'], layout: 'half' }],
  [
    'air-overhead-alerts',
    { component: OverheadAlertsControl, emits: ['stage'], layout: 'half', naturalHeight: true },
  ],
]

describe('Air settings catalogue', () => {
  it('adds the AIR page to the Settings nav', () => {
    expect(getSettingsSections()).toContainEqual({
      key: 'air',
      label: 'AIR',
      order: 10,
      domain: true,
    })
  })

  it('lists every setting in order, with the control that edits it', () => {
    const airItems = getSettingItems().filter((item) => item.section === 'air')
    expect(airItems.map((item) => [item.id, item.control])).toEqual(EXPECTED)
  })

  it('labels every item with the section’s nav label', () => {
    const airItems = getSettingItems().filter((item) => item.section === 'air')
    expect(new Set(airItems.map((item) => item.sectionLabel))).toEqual(new Set(['AIR']))
  })
})
