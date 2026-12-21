import { useEffect, useState } from 'react'
import type { AppSettings, ClaudeStatus } from '../../shared/types'
import Sidebar from './components/Sidebar'
import Workspace from './components/Workspace'
import SetupScreen from './components/SetupScreen'
import {
  DEFAULT_LAYOUT,
  PRESETS,
  applyPreset,
  isPresetActive,
  showView,
  type Layout
} from './workspace/layout'

function App(): React.JSX.Element {
  // undefined = still loading, null = setup not done yet, object = ready
  const [settings, setSettings] = useState<AppSettings | null | undefined>(undefined)
  const [layout, setLayout] = useState<Layout>(DEFAULT_LAYOUT)
  const [claude, setClaude] = useState<ClaudeStatus | undefined>(undefined) // undefined = checking

  // On startup, ask the backend for saved settings.
  useEffect(() => {
    window.api.getSettings().then(setSettings)
    window.api.getClaudeStatus().then(setClaude)
  }, [])

  // Note: all hooks (useState/useEffect) must come BEFORE any early return.
  if (settings === undefined) return <div className="loading">Loading…</div>
  if (settings === null) return <SetupScreen onDone={setSettings} />

  return (
    <div className="app">
      <Sidebar
        focusedView={layout.views[layout.focus]}
        onOpen={(view) => setLayout(showView(layout, layout.focus, view))}
      />

      <main className="content">
        <header className="topbar">
          <input className="search" placeholder="Search meetings" aria-label="Search meetings" />
          <div className="presets" role="group" aria-label="Layout">
            {PRESETS.map((preset) => {
              const active = isPresetActive(layout, preset.ratios)
              return (
                <button
                  key={preset.id}
                  className={active ? 'preset active' : 'preset'}
                  aria-pressed={active}
                  onClick={() => setLayout(applyPreset(layout, preset.ratios))}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </header>

        <Workspace
          layout={layout}
          onChange={setLayout}
          settings={settings}
          claude={claude}
          onClaudeChange={setClaude}
        />
      </main>
    </div>
  )
}

export default App
