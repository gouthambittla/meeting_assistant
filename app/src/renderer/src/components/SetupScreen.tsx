import { useEffect, useState } from 'react'
import type { AppSettings } from '../../../shared/types'

type SetupScreenProps = {
  onDone: (settings: AppSettings) => void
}

// Errors from the backend arrive as "Error invoking remote method 'x': Error: <message>".
function cleanError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err)
  return message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
}

function SetupScreen({ onDone }: SetupScreenProps): React.JSX.Element {
  const [userName, setUserName] = useState('')
  const [memoryFolder, setMemoryFolder] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Runs once, when the screen first appears: ask the backend for the suggested folder.
  useEffect(() => {
    window.api.getSetupDefaults().then((defaults) => setMemoryFolder(defaults.folderPath))
  }, [])

  async function chooseFolder(): Promise<void> {
    const picked = await window.api.chooseFolder(memoryFolder)
    if (picked) setMemoryFolder(picked)
  }

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault() // stop the browser from reloading the page
    setSaving(true)
    setError(null)
    try {
      const settings = await window.api.completeSetup({ userName: userName.trim(), memoryFolder })
      onDone(settings)
    } catch (err) {
      setError(cleanError(err))
      setSaving(false)
    }
  }

  const canSubmit = userName.trim() !== '' && memoryFolder !== '' && !saving

  return (
    <div className="setup">
      <form className="setup-card" onSubmit={handleSubmit}>
        <h1>Welcome to Meeting Memory</h1>
        <p className="placeholder">
          Your meeting memory is a folder of notes on this PC. Nothing leaves your computer unless
          you click to send it.
        </p>

        <div className="field">
          <label htmlFor="user-name">Your name</label>
          <input
            id="user-name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="As it appears in meeting transcripts"
            autoFocus
          />
        </div>

        <div className="field">
          <label htmlFor="memory-folder">Memory folder</label>
          <div className="folder-row">
            <input id="memory-folder" value={memoryFolder} readOnly />
            <button type="button" className="secondary-button" onClick={chooseFolder}>
              Browse…
            </button>
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="primary-button" disabled={!canSubmit}>
          {saving ? 'Creating…' : 'Create my memory folder'}
        </button>
      </form>
    </div>
  )
}

export default SetupScreen
