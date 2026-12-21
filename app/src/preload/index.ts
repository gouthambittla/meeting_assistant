import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { Api } from '../shared/types'

// The bridge: each function sends a named request to the backend and returns its answer.
// The names must match the ipcMain.handle(...) names in src/main/ipc.ts.
const api: Api = {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  getSetupDefaults: () => ipcRenderer.invoke('setup:get-defaults'),
  chooseFolder: (startIn) => ipcRenderer.invoke('setup:choose-folder', startIn),
  completeSetup: (settings) => ipcRenderer.invoke('setup:complete', settings)
}

// Expose `api` to the frontend as window.api
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
