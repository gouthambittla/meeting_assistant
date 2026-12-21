import { useState } from 'react'
import type { ClaudeProblem, ClaudeStatus } from '../../../shared/types'

type ConnectClaudeProps = {
  status: ClaudeStatus | undefined // undefined = still checking
  onChange: (status: ClaudeStatus) => void
}

const PROBLEMS: Record<ClaudeProblem, string> = {
  'no-credentials': 'Not connected yet.',
  'invalid-key': 'Claude rejected that key. Check that you copied all of it.',
  'no-access': "That key works, but its account can't use the model the app needs.",
  offline: "Couldn't reach Claude. Check your internet connection and try again.",
  error: 'Something went wrong while checking the key. Try again in a moment.'
}

// Paste an API key: the backend checks it with Claude, then stores it encrypted.
// The key is never sent back to this screen.
function ConnectClaude({ status, onChange }: ConnectClaudeProps): React.JSX.Element {
  const [apiKey, setApiKey] = useState('')
  const [busy, setBusy] = useState(false)

  async function connect(event: React.FormEvent): Promise<void> {
    event.preventDefault()
    setBusy(true)
    const next = await window.api.connectClaude(apiKey)
    setBusy(false)
    if (next.connected) setApiKey('') // don't keep the key in memory longer than needed
    onChange(next)
  }

  async function disconnect(): Promise<void> {
    setBusy(true)
    onChange(await window.api.disconnectClaude())
    setBusy(false)
  }

  if (status === undefined) return <p className="muted">Checking the Claude connection…</p>

  if (status.connected) {
    return (
      <div className="connect-claude">
        <p>
          <span className="status-dot ok" aria-hidden="true" /> Connected to Claude
          <span className="muted">
            {status.source === 'saved-key' ? ' with your saved key' : ' with the login on this PC'}
          </span>
        </p>
        {status.source === 'saved-key' && (
          <button className="secondary-button" onClick={disconnect} disabled={busy}>
            Remove key
          </button>
        )}
      </div>
    )
  }

  return (
    <form className="connect-claude" onSubmit={connect}>
      <p>
        <span className="status-dot" aria-hidden="true" /> {PROBLEMS[status.problem ?? 'error']}
      </p>
      <p className="muted">
        Use your own Claude account. Create an API key in the{' '}
        <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
          Claude Console
        </a>{' '}
        and paste it here. It&apos;s stored encrypted on this PC and only sent to Claude.
      </p>
      <label htmlFor="claude-key">API key</label>
      <div className="folder-row">
        <input
          id="claude-key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-ant-…"
        />
        <button type="submit" className="primary-button" disabled={busy || apiKey.trim() === ''}>
          {busy ? 'Checking…' : 'Connect'}
        </button>
      </div>
    </form>
  )
}

export default ConnectClaude
