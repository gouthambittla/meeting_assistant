import { useEffect, useState } from 'react'
import type { AppSettings } from '../../shared/types'
import Sidebar, { type Page } from './components/Sidebar'
import ChatPanel from './components/ChatPanel'
import SetupScreen from './components/SetupScreen'

// The title to show for each page.
const PAGE_TITLES: Record<Page, string> = {
  home: 'Home',
  meetings: 'Meetings',
  series: 'Series',
  people: 'People',
  'needs-you': 'Needs you',
  settings: 'Settings'
}

function App(): React.JSX.Element {
  // undefined = still loading, null = setup not done yet, object = ready
  const [settings, setSettings] = useState<AppSettings | null | undefined>(undefined)
  const [page, setPage] = useState<Page>('home')
  const [chatOpen, setChatOpen] = useState(true)

  // On startup, ask the backend for saved settings.
  useEffect(() => {
    window.api.getSettings().then(setSettings)
  }, [])

  // Note: all hooks (useState/useEffect) must come BEFORE any early return.
  if (settings === undefined) return <div className="loading">Loading…</div>
  if (settings === null) return <SetupScreen onDone={setSettings} />

  return (
    <div className="app">
      <Sidebar current={page} onNavigate={setPage} />

      <main className="content">
        <header className="search-bar">
          <input placeholder="🔍 Find anything…" />
        </header>
        <section className="page">
          <h1>{PAGE_TITLES[page]}</h1>
          {page === 'home' ? (
            <p className="placeholder">
              Hi {settings.userName}. Your memory folder is <code>{settings.memoryFolder}</code>
            </p>
          ) : (
            <p className="placeholder">This screen is coming soon.</p>
          )}
        </section>
      </main>

      <ChatPanel open={chatOpen} onToggle={() => setChatOpen(!chatOpen)} />
    </div>
  )
}

export default App
