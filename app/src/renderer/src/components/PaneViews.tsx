import type { AppSettings, ClaudeStatus } from '../../../shared/types'
import type { View } from '../workspace/layout'
import ConnectClaude from './ConnectClaude'

type PaneViewProps = {
  view: View
  settings: AppSettings
  claude: ClaudeStatus | undefined
  onClaudeChange: (status: ClaudeStatus) => void
}

// What each pane shows. Real content arrives with the build steps in PLAN.md §8;
// until then each view explains what will appear there. No sample data in the app.
function PaneView({ view, settings, claude, onClaudeChange }: PaneViewProps): React.JSX.Element {
  switch (view) {
    case 'meetings':
      return (
        <Empty title="No meetings yet">
          Import a Teams transcript (.vtt or .docx) and it shows up here on a day calendar.
        </Empty>
      )
    case 'prep':
      return (
        <Empty title="Nothing to prepare">
          Before a meeting, this shows what was decided last time, what&apos;s still open and what
          to bring up.
        </Empty>
      )
    case 'notes':
      return (
        <Empty title="No meeting open">
          Pick a meeting to see its summary, decisions and action items, each with a quote and
          timestamp as proof.
        </Empty>
      )
    case 'live':
      return (
        <Empty title="Not recording">
          Live transcripts come with calendar sync and recording, after the first release.
        </Empty>
      )
    case 'followups':
      return (
        <Empty title="No follow-ups">
          Action items become ticket drafts here. Nothing is sent to Jira or GitHub until you
          approve it.
        </Empty>
      )
    case 'needs-you':
      return (
        <Empty title="Nothing needs you">
          When Claude isn&apos;t sure who said something or who owns an item, it asks you here.
        </Empty>
      )
    case 'ask':
      if (!claude?.connected) {
        return (
          <div className="pane-body-pad">
            <ConnectClaude status={claude} onChange={onClaudeChange} />
          </div>
        )
      }
      return (
        <div className="pane-body-pad ask-view">
          <label htmlFor="ask-input" className="muted">
            Ask about any meeting. Answers come with quotes as proof.
          </label>
          <input id="ask-input" placeholder="Chat arrives in a later step" disabled />
        </div>
      )
    case 'settings':
      return (
        <div className="pane-body-pad settings-view">
          <dl className="settings-list">
            <dt>Your name</dt>
            <dd>{settings.userName}</dd>
            <dt>Memory folder</dt>
            <dd>
              <code>{settings.memoryFolder}</code>
            </dd>
          </dl>
          <h3 className="settings-heading">Claude</h3>
          <ConnectClaude status={claude} onChange={onClaudeChange} />
        </div>
      )
  }
}

function Empty({
  title,
  children
}: {
  title: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="pane-empty">
      <p className="pane-empty-title">{title}</p>
      <p className="muted">{children}</p>
    </div>
  )
}

export default PaneView
