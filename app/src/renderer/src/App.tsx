import { useState } from 'react'
import Sidebar, { type Page } from './components/Sidebar'
import ChatPanel from './components/ChatPanel'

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
  // State: which page is open, and whether chat is open.
  // useState gives back [current value, function to change it].
  const [page, setPage] = useState<Page>('home')
  const [chatOpen, setChatOpen] = useState(true)

  return (
    <div className="app">
      <Sidebar current={page} onNavigate={setPage} />

      <main className="content">
        <header className="search-bar">
          <input placeholder="🔍 Find anything…" />
        </header>
        <section className="page">
          <h1>{PAGE_TITLES[page]}</h1>
          <p className="placeholder">This screen is coming soon.</p>
        </section>
      </main>

      <ChatPanel open={chatOpen} onToggle={() => setChatOpen(!chatOpen)} />
    </div>
  )
}

export default App
