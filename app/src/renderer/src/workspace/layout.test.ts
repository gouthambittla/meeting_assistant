import { describe, expect, it } from 'vitest'
import {
  DEFAULT_LAYOUT,
  MAX_RATIO,
  MIN_RATIO,
  PANE_IDS,
  PRESETS,
  applyPreset,
  clampRatio,
  focusPane,
  isPresetActive,
  neighbourPane,
  nudgeRatio,
  paneRect,
  ratioFromPointer,
  setRatio,
  showView,
  toggleZoom,
  viewLabel
} from './layout'

describe('clampRatio', () => {
  it('keeps ratios between the min and max', () => {
    expect(clampRatio(0.05)).toBe(MIN_RATIO)
    expect(clampRatio(0.95)).toBe(MAX_RATIO)
    expect(clampRatio(0.4)).toBe(0.4)
  })

  it('falls back to the middle for NaN', () => {
    expect(clampRatio(NaN)).toBe(0.5)
  })
})

describe('resizing', () => {
  it('setRatio changes only the named split, clamped', () => {
    const next = setRatio(DEFAULT_LAYOUT, 'left', 0.99)
    expect(next.ratios.left).toBe(MAX_RATIO)
    expect(next.ratios.columns).toBe(DEFAULT_LAYOUT.ratios.columns)
    expect(next.ratios.right).toBe(DEFAULT_LAYOUT.ratios.right)
  })

  it('does not change the layout it was given', () => {
    setRatio(DEFAULT_LAYOUT, 'columns', 0.3)
    expect(DEFAULT_LAYOUT.ratios.columns).toBe(0.56)
  })

  it('nudgeRatio moves a border by a step and stops at the limit', () => {
    expect(nudgeRatio(DEFAULT_LAYOUT, 'columns', 0.02).ratios.columns).toBeCloseTo(0.58)
    const atMin = setRatio(DEFAULT_LAYOUT, 'right', MIN_RATIO)
    expect(nudgeRatio(atMin, 'right', -0.02).ratios.right).toBe(MIN_RATIO)
  })

  it('ratioFromPointer turns a pointer position into a clamped ratio', () => {
    expect(ratioFromPointer(600, 100, 1000)).toBe(0.5)
    expect(ratioFromPointer(0, 100, 1000)).toBe(MIN_RATIO)
    expect(ratioFromPointer(500, 100, 0)).toBe(0.5)
  })
})

describe('views, focus and zoom', () => {
  it('showView sets the view and focuses that pane', () => {
    const next = showView(DEFAULT_LAYOUT, 'b', 'notes')
    expect(next.views.b).toBe('notes')
    expect(next.focus).toBe('b')
    expect(next.views.a).toBe(DEFAULT_LAYOUT.views.a)
  })

  it('showView unzooms when another pane is zoomed', () => {
    const zoomed = toggleZoom(DEFAULT_LAYOUT, 'a')
    expect(showView(zoomed, 'c', 'live').zoom).toBeNull()
    expect(showView(zoomed, 'a', 'live').zoom).toBe('a')
  })

  it('toggleZoom zooms a pane, then restores it', () => {
    const zoomed = toggleZoom(DEFAULT_LAYOUT, 'd')
    expect(zoomed.zoom).toBe('d')
    expect(zoomed.focus).toBe('d')
    expect(toggleZoom(zoomed, 'd').zoom).toBeNull()
  })

  it('focusPane returns the same object when nothing changes', () => {
    expect(focusPane(DEFAULT_LAYOUT, DEFAULT_LAYOUT.focus)).toBe(DEFAULT_LAYOUT)
    expect(focusPane(DEFAULT_LAYOUT, 'a').focus).toBe('a')
  })

  it('neighbourPane never returns the pane itself', () => {
    for (const pane of PANE_IDS) expect(neighbourPane(pane)).not.toBe(pane)
  })

  it('viewLabel gives a readable name', () => {
    expect(viewLabel('needs-you')).toBe('Needs you')
  })
})

describe('presets', () => {
  it('applyPreset sets the ratios and unzooms', () => {
    const preset = PRESETS[0]
    const next = applyPreset(toggleZoom(DEFAULT_LAYOUT, 'a'), preset.ratios)
    expect(next.ratios).toEqual(preset.ratios)
    expect(next.zoom).toBeNull()
    expect(isPresetActive(next, preset.ratios)).toBe(true)
  })

  it('a preset is not active while a pane is zoomed', () => {
    const next = toggleZoom(applyPreset(DEFAULT_LAYOUT, PRESETS[1].ratios), 'b')
    expect(isPresetActive(next, PRESETS[1].ratios)).toBe(false)
  })
})

describe('paneRect', () => {
  it('the four panes cover the whole workspace without overlapping', () => {
    const ratios = { columns: 0.4, left: 0.7, right: 0.3 }
    const area = PANE_IDS.map((p) => paneRect(ratios, p)).reduce(
      (sum, r) => sum + r.width * r.height,
      0
    )
    expect(area).toBeCloseTo(1)
    expect(paneRect(ratios, 'b')).toEqual({
      left: 0,
      top: 0.7,
      width: 0.4,
      height: 0.30000000000000004
    })
    expect(paneRect(ratios, 'c').left).toBe(0.4)
  })
})
