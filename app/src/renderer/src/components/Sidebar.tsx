// The list of pages the app has. "type" means this exists only for TypeScript checks.
export type Page = 'home' | 'meetings' | 'series' | 'people' | 'needs-you' | 'settings'

// The sidebar items, as data. To add a page later, add one line here.
const NAV_ITEMS: { id: Page; icon: string; label: string }[] = [
  { id: 'home', icon: '🏠', label: 'Home' },
  { id: 'meetings', icon: '📅', label: 'Meetings' },
  { id: 'series', icon: '🔁', label: 'Series' },
  { id: 'people', icon: '👥', label: 'People' },
  { id: 'needs-you', icon: '🔔', label: 'Needs you' }
]

// Props: what the parent (App) gives to the Sidebar.
type SidebarProps = {
  current: Page // which page is open right now
  onNavigate: (page: Page) => void // function to call when an item is clicked
}

function Sidebar({ current, onNavigate }: SidebarProps): React.JSX.Element {
  return (
    <nav className="sidebar">
      <button className="import-button">➕ Import</button>

      <ul className="nav-list">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              className={item.id === current ? 'nav-item active' : 'nav-item'}
              onClick={() => onNavigate(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <button
        className={current === 'settings' ? 'nav-item settings active' : 'nav-item settings'}
        onClick={() => onNavigate('settings')}
      >
        <span>⚙</span>
        Settings
      </button>
    </nav>
  )
}

export default Sidebar
