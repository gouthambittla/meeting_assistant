import { BrowserWindow, dialog, ipcMain } from 'electron'
import { isAbsolute } from 'path'
import type { AppSettings } from '../shared/types'
import { loadSettings, saveSettings } from './settings'
import { createMemoryFolder, setupDefaults } from './memoryFolder'
import { deleteApiKey, loadApiKey, saveApiKey } from './secrets'
import { ClaudeProvider } from './ai/claude'
import { connectWithKey, disconnect, getStatus, type ConnectionDeps } from './ai/connection'

// The real dependencies: encrypted key on disk, Claude as the AI provider.
const claudeDeps: ConnectionDeps = {
  loadKey: loadApiKey,
  saveKey: saveApiKey,
  deleteKey: deleteApiKey,
  makeProvider: (apiKey) => new ClaudeProvider({ apiKey })
}

// Each ipcMain.handle('name', ...) answers one kind of request from the frontend.
// The names must match the ones in src/preload/index.ts.
export function registerIpcHandlers(): void {
  ipcMain.handle('settings:get', () => loadSettings())

  ipcMain.handle('setup:get-defaults', () => setupDefaults())

  ipcMain.handle('setup:choose-folder', async (event, startIn: string) => {
    const window = BrowserWindow.fromWebContents(event.sender)!
    const result = await dialog.showOpenDialog(window, {
      title: 'Choose your memory folder',
      defaultPath: startIn,
      properties: ['openDirectory', 'createDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('setup:complete', async (_event, input: AppSettings) => {
    // Check again here even though the form checks too: never trust input from the frontend.
    const userName = input.userName?.trim()
    if (!userName) throw new Error('Please enter your name.')
    if (!input.memoryFolder || !isAbsolute(input.memoryFolder)) {
      throw new Error('Please choose a full folder path, like C:\\Users\\you\\MeetingMemory.')
    }

    await createMemoryFolder(input.memoryFolder, userName)
    const settings: AppSettings = { userName, memoryFolder: input.memoryFolder }
    await saveSettings(settings)
    return settings
  })

  // Claude connection. The key goes in, but only a status ever comes back out.
  ipcMain.handle('claude:status', () => getStatus(claudeDeps))
  ipcMain.handle('claude:connect', (_event, apiKey: unknown) => connectWithKey(claudeDeps, apiKey))
  ipcMain.handle('claude:disconnect', () => disconnect(claudeDeps))
}
