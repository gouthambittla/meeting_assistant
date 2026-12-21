// Types shared by the backend (main), the bridge (preload) and the frontend (renderer).

/** Saved after first-launch setup, in the app's own data folder (not in the memory folder). */
export type AppSettings = {
  userName: string
  memoryFolder: string
}

/** Suggestions shown on the setup screen. */
export type SetupDefaults = {
  folderPath: string // C:\Users\<you>\MeetingMemory
}

/** Why Claude isn't usable. Mirrors ConnectionProblem in main/ai/provider.ts. */
export type ClaudeProblem = 'no-credentials' | 'invalid-key' | 'no-access' | 'offline' | 'error'

/** Whether Claude can be used. The key itself never reaches the frontend. */
export type ClaudeStatus = {
  connected: boolean
  source: 'saved-key' | 'existing-login' | null // where the credentials come from
  problem?: ClaudeProblem
}

/** Everything the frontend can ask the backend to do. Available as window.api */
export type Api = {
  getSettings: () => Promise<AppSettings | null>
  getSetupDefaults: () => Promise<SetupDefaults>
  chooseFolder: (startIn: string) => Promise<string | null>
  completeSetup: (settings: AppSettings) => Promise<AppSettings>
  getClaudeStatus: () => Promise<ClaudeStatus>
  connectClaude: (apiKey: string) => Promise<ClaudeStatus>
  disconnectClaude: () => Promise<ClaudeStatus>
}
