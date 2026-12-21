import { app } from 'electron'
import { join } from 'path'
import { mkdir, readFile, writeFile } from 'fs/promises'
import type { AppSettings } from '../shared/types'

// %APPDATA%\Meeting Memory\settings.json (the app's own private folder)
function settingsFile(): string {
  return join(app.getPath('userData'), 'settings.json')
}

/** Returns the saved settings, or null if setup hasn't been done yet. */
export async function loadSettings(): Promise<AppSettings | null> {
  try {
    const text = await readFile(settingsFile(), 'utf-8')
    return JSON.parse(text) as AppSettings
  } catch {
    return null // no file yet = first launch
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await mkdir(app.getPath('userData'), { recursive: true })
  await writeFile(settingsFile(), JSON.stringify(settings, null, 2), 'utf-8')
}
