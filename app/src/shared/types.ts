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

/** Everything the frontend can ask the backend to do. Available as window.api */
export type Api = {
  getSettings: () => Promise<AppSettings | null>
  getSetupDefaults: () => Promise<SetupDefaults>
  chooseFolder: (startIn: string) => Promise<string | null>
  completeSetup: (settings: AppSettings) => Promise<AppSettings>
}
