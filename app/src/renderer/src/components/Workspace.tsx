import type { AppSettings, ClaudeStatus } from '../../../shared/types'
import {
  PANE_IDS,
  VIEWS,
  focusPane,
  nudgeRatio,
  paneRect,
  ratioFromPointer,
  setRatio,
  showView,
  toggleZoom,
  viewLabel,
  type Layout,
  type PaneId,
  type SplitKey,
  type View
} from '../workspace/layout'
import PaneView from './PaneViews'

type WorkspaceProps = {
  layout: Layout
  onChange: (layout: Layout) => void
  settings: AppSettings
  claude: ClaudeStatus | undefined
  onClaudeChange: (status: ClaudeStatus) => void
}

const GAP = 3 // half the space between panes, in px
const KEY_STEP = 0.02 // how far one arrow-key press moves a border

const pct = (fraction: number): string => `${(fraction * 100).toFixed(3)}%`

// Four resizable panes, like tmux. All layout maths lives in workspace/layout.ts.
function Workspace({
  layout,
  onChange,
  settings,
  claude,
  onClaudeChange
}: WorkspaceProps): React.JSX.Element {
  function paneStyle(pane: PaneId): React.CSSProperties {
    if (layout.zoom === pane) return { left: 0, top: 0, width: '100%', height: '100%', zIndex: 3 }
    if (layout.zoom) return { display: 'none' }
    const r = paneRect(layout.ratios, pane)
    // Shrink each pane by GAP on every inner edge so a border sits between them.
    const inner = (start: number, size: number): { start: string; size: string } => {
      const before = start > 0 ? GAP : 0
      const after = start + size < 0.9999 ? GAP : 0
      return {
        start: `calc(${pct(start)} + ${before}px)`,
        size: `calc(${pct(size)} - ${before + after}px)`
      }
    }
    const x = inner(r.left, r.width)
    const y = inner(r.top, r.height)
    return { left: x.start, width: x.size, top: y.start, height: y.size }
  }

  function splitStyle(key: SplitKey): React.CSSProperties {
    const { columns, left, right } = layout.ratios
    if (key === 'columns') {
      return { left: `calc(${pct(columns)} - ${GAP}px)`, top: 0, width: GAP * 2, height: '100%' }
    }
    const ratio = key === 'left' ? left : right
    return {
      left: key === 'left' ? 0 : `calc(${pct(columns)} + ${GAP}px)`,
      width:
        key === 'left'
          ? `calc(${pct(columns)} - ${GAP}px)`
          : `calc(${pct(1 - columns)} - ${GAP}px)`,
      top: `calc(${pct(ratio)} - ${GAP}px)`,
      height: GAP * 2
    }
  }

  function onPointerMove(key: SplitKey, event: React.PointerEvent<HTMLDivElement>): void {
    // Only the border being dragged holds the pointer; its parent is the workspace.
    const split = event.currentTarget
    const area = split.parentElement
    if (!split.hasPointerCapture(event.pointerId) || !area) return
    const box = area.getBoundingClientRect()
    const value =
      key === 'columns'
        ? ratioFromPointer(event.clientX, box.left, box.width)
        : ratioFromPointer(event.clientY, box.top, box.height)
    onChange(setRatio(layout, key, value))
  }

  function onSplitKey(key: SplitKey, event: React.KeyboardEvent): void {
    const vertical = key === 'columns'
    const back = vertical ? 'ArrowLeft' : 'ArrowUp'
    const forward = vertical ? 'ArrowRight' : 'ArrowDown'
    if (event.key === back || event.key === forward) {
      event.preventDefault()
      onChange(nudgeRatio(layout, key, event.key === back ? -KEY_STEP : KEY_STEP))
    }
  }

  const splits: { key: SplitKey; label: string }[] = [
    { key: 'columns', label: 'Resize left and right columns' },
    { key: 'left', label: 'Resize left panes' },
    { key: 'right', label: 'Resize right panes' }
  ]

  return (
    <div className="workspace">
      {PANE_IDS.map((pane) => {
        const view = layout.views[pane]
        const zoomed = layout.zoom === pane
        const focused = layout.focus === pane
        return (
          <section
            key={pane}
            className={focused ? 'pane focused' : 'pane'}
            style={paneStyle(pane)}
            aria-label={viewLabel(view)}
            onPointerDown={() => onChange(focusPane(layout, pane))}
          >
            <header className="pane-head" onDoubleClick={() => onChange(toggleZoom(layout, pane))}>
              <span className="pane-dot" aria-hidden="true" />
              <select
                aria-label="Show in this pane"
                value={view}
                onChange={(e) => onChange(showView(layout, pane, e.target.value as View))}
              >
                {VIEWS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
              <button
                className="icon-button"
                onClick={() => onChange(toggleZoom(layout, pane))}
                aria-label={zoomed ? 'Restore pane' : 'Zoom pane'}
                title={zoomed ? 'Restore pane' : 'Zoom pane'}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  {zoomed ? (
                    <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
                  ) : (
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  )}
                </svg>
              </button>
            </header>
            <div className="pane-body">
              <PaneView
                view={view}
                settings={settings}
                claude={claude}
                onClaudeChange={onClaudeChange}
              />
            </div>
          </section>
        )
      })}

      {!layout.zoom &&
        splits.map(({ key, label }) => (
          <div
            key={key}
            className={key === 'columns' ? 'split split-x' : 'split split-y'}
            style={splitStyle(key)}
            role="separator"
            tabIndex={0}
            aria-label={label}
            aria-orientation={key === 'columns' ? 'vertical' : 'horizontal'}
            aria-valuenow={Math.round(layout.ratios[key] * 100)}
            aria-valuemin={20}
            aria-valuemax={80}
            onPointerDown={(e) => {
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => onPointerMove(key, e)}
            onKeyDown={(e) => onSplitKey(key, e)}
          >
            <div className="split-line" />
          </div>
        ))}
    </div>
  )
}

export default Workspace
