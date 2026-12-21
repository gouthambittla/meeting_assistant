import { VIEWS, type View } from '../workspace/layout'

type SidebarProps = {
  focusedView: View // what the focused pane shows now
  onOpen: (view: View) => void // open a view in the focused pane
}

// The sidebar doesn't switch pages: it opens a view in the focused pane.
function Sidebar({ focusedView, onOpen }: SidebarProps): React.JSX.Element {
  return (
    <nav className="sidebar" aria-label="Views">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        Meeting Memory
      </div>

      <button className="import-button" disabled title="Coming in step 2">
        Import transcript
      </button>

      <p className="nav-heading">Open in focused pane</p>
      <ul className="nav-list">
        {VIEWS.map((item) => (
          <li key={item.id}>
            <button
              className={item.id === focusedView ? 'nav-item active' : 'nav-item'}
              aria-pressed={item.id === focusedView}
              onClick={() => onOpen(item.id)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Sidebar
