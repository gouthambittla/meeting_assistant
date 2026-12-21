import { ElectronAPI } from '@electron-toolkit/preload'
import type { Api } from '../shared/types'

// Tells TypeScript in the frontend what window.api looks like.
declare global {
  interface Window {
    electron: ElectronAPI
    api: Api
  }
}
