type ChatPanelProps = {
  open: boolean
  onToggle: () => void
}

function ChatPanel({ open, onToggle }: ChatPanelProps): React.JSX.Element {
  // Collapsed: show only a thin strip with the chat icon.
  if (!open) {
    return (
      <aside className="chat collapsed">
        <button className="chat-toggle" onClick={onToggle} title="Open chat">
          💬
        </button>
      </aside>
    )
  }

  // Open: header, message area, input box.
  return (
    <aside className="chat">
      <header className="chat-header">
        <span>💬 Chat</span>
        <button className="chat-toggle" onClick={onToggle} title="Hide chat">
          ⇥
        </button>
      </header>
      <div className="chat-messages">
        <p className="placeholder">Ask anything about your meetings. (Coming in step 8)</p>
      </div>
      <div className="chat-input">
        <input placeholder="Ask…" disabled />
      </div>
    </aside>
  )
}

export default ChatPanel
