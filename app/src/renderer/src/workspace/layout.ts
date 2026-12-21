// The Home workspace: four panes in a 2×2 split, like tmux.
// Everything here is pure (no React, no DOM) so it can be unit-tested.
//
//   ┌──────── columns ────────┐
//   │  a          │  c        │   left  = height share of pane a in the left column
//   ├── left ─────┤── right ──┤   right = height share of pane c in the right column
//   │  b          │  d        │
//   └─────────────┴───────────┘

/** What a pane can show. */
export type View =
  'meetings' | 'prep' | 'notes' | 'live' | 'followups' | 'needs-you' | 'ask' | 'settings'

export type PaneId = 'a' | 'b' | 'c' | 'd'

/** Which border between panes. */
export type SplitKey = 'columns' | 'left' | 'right'

/** Each ratio is the share (0–1) of space taken by the first pane of that split. */
export type Ratios = Record<SplitKey, number>

export type Layout = {
  ratios: Ratios
  views: Record<PaneId, View>
  focus: PaneId
  zoom: PaneId | null // a zoomed pane fills the whole workspace
}

export const PANE_IDS: PaneId[] = ['a', 'b', 'c', 'd']

/** Views in the order the sidebar and the pane menus list them. */
export const VIEWS: { id: View; label: string }[] = [
  { id: 'meetings', label: 'Meetings' },
  { id: 'prep', label: 'Prep' },
  { id: 'notes', label: 'Meeting notes' },
  { id: 'live', label: 'Live transcript' },
  { id: 'followups', label: 'Follow-ups' },
  { id: 'needs-you', label: 'Needs you' },
  { id: 'ask', label: 'Ask Claude' },
  { id: 'settings', label: 'Settings' }
]

export const MIN_RATIO = 0.2
export const MAX_RATIO = 0.8

export const DEFAULT_LAYOUT: Layout = {
  ratios: { columns: 0.56, left: 0.6, right: 0.62 },
  views: { a: 'meetings', b: 'followups', c: 'prep', d: 'ask' },
  focus: 'c',
  zoom: null
}

export const PRESETS: { id: string; label: string; ratios: Ratios }[] = [
  { id: 'balanced', label: 'Balanced', ratios: { columns: 0.5, left: 0.5, right: 0.5 } },
  { id: 'calendar', label: 'Calendar wide', ratios: { columns: 0.66, left: 0.72, right: 0.6 } },
  { id: 'prep', label: 'Prep wide', ratios: { columns: 0.36, left: 0.6, right: 0.72 } }
]

export function viewLabel(view: View): string {
  return VIEWS.find((v) => v.id === view)?.label ?? view
}

/** Keep a ratio inside the allowed range so no pane gets too small to use. */
export function clampRatio(value: number): number {
  if (Number.isNaN(value)) return 0.5
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, value))
}

export function setRatio(layout: Layout, key: SplitKey, value: number): Layout {
  return { ...layout, ratios: { ...layout.ratios, [key]: clampRatio(value) } }
}

/** For keyboard resizing: move a border by a small step. */
export function nudgeRatio(layout: Layout, key: SplitKey, delta: number): Layout {
  return setRatio(layout, key, layout.ratios[key] + delta)
}

/**
 * Turn a pointer position into a ratio. `start` and `size` are the workspace's
 * left and width (or top and height) in pixels.
 */
export function ratioFromPointer(position: number, start: number, size: number): number {
  if (size <= 0) return 0.5
  return clampRatio((position - start) / size)
}

/** Show a view in a pane and focus it. If another pane is zoomed, unzoom so the change is visible. */
export function showView(layout: Layout, pane: PaneId, view: View): Layout {
  const zoom = layout.zoom && layout.zoom !== pane ? null : layout.zoom
  return { ...layout, views: { ...layout.views, [pane]: view }, focus: pane, zoom }
}

export function focusPane(layout: Layout, pane: PaneId): Layout {
  return layout.focus === pane ? layout : { ...layout, focus: pane }
}

export function toggleZoom(layout: Layout, pane: PaneId): Layout {
  return { ...layout, zoom: layout.zoom === pane ? null : pane, focus: pane }
}

export function applyPreset(layout: Layout, ratios: Ratios): Layout {
  return { ...layout, ratios: { ...ratios }, zoom: null }
}

export function isPresetActive(layout: Layout, ratios: Ratios): boolean {
  if (layout.zoom) return false
  const close = (x: number, y: number): boolean => Math.abs(x - y) < 0.005
  return (
    close(layout.ratios.columns, ratios.columns) &&
    close(layout.ratios.left, ratios.left) &&
    close(layout.ratios.right, ratios.right)
  )
}

/**
 * Where to open something picked from inside a pane (for example, a meeting in the
 * calendar), so the pane you clicked in stays visible.
 */
export function neighbourPane(pane: PaneId): PaneId {
  return pane === 'c' ? 'a' : 'c'
}

/** A pane's box as fractions (0–1) of the workspace, before the gap between panes. */
export type Rect = { left: number; top: number; width: number; height: number }

export function paneRect(ratios: Ratios, pane: PaneId): Rect {
  const { columns, left, right } = ratios
  switch (pane) {
    case 'a':
      return { left: 0, top: 0, width: columns, height: left }
    case 'b':
      return { left: 0, top: left, width: columns, height: 1 - left }
    case 'c':
      return { left: columns, top: 0, width: 1 - columns, height: right }
    case 'd':
      return { left: columns, top: right, width: 1 - columns, height: 1 - right }
  }
}
