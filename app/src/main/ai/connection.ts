import type { ClaudeStatus } from '../../shared/types'
import type { AiProvider } from './provider'

// Ties together "where is the key" and "does it work". Dependencies are passed in
// so this logic can be tested without Electron, the disk or the network.
export type ConnectionDeps = {
  loadKey: () => Promise<string | null>
  saveKey: (key: string) => Promise<void>
  deleteKey: () => Promise<void>
  /** No key = use an existing login on this PC, if there is one. */
  makeProvider: (apiKey?: string) => AiProvider
}

/** Is Claude usable right now, and with which credentials? */
export async function getStatus(deps: ConnectionDeps): Promise<ClaudeStatus> {
  const savedKey = await deps.loadKey()
  if (savedKey) {
    const check = await deps.makeProvider(savedKey).checkConnection()
    return check.ok
      ? { connected: true, source: 'saved-key' }
      : { connected: false, source: 'saved-key', problem: check.problem }
  }

  const check = await deps.makeProvider().checkConnection()
  if (check.ok) return { connected: true, source: 'existing-login' }
  // Without a saved key, any failure just means "not connected yet".
  return { connected: false, source: null, problem: 'no-credentials' }
}

/** Check a pasted key first; save it only if Claude accepts it. */
export async function connectWithKey(deps: ConnectionDeps, input: unknown): Promise<ClaudeStatus> {
  const apiKey = typeof input === 'string' ? input.trim() : ''
  // Never trust input from the frontend.
  if (!apiKey || /\s/.test(apiKey) || apiKey.length > 500) {
    return { connected: false, source: null, problem: 'invalid-key' }
  }

  const check = await deps.makeProvider(apiKey).checkConnection()
  if (!check.ok) return { connected: false, source: null, problem: check.problem }

  await deps.saveKey(apiKey)
  return { connected: true, source: 'saved-key' }
}

/** Forget the saved key. An existing login on the PC may still work afterwards. */
export async function disconnect(deps: ConnectionDeps): Promise<ClaudeStatus> {
  await deps.deleteKey()
  return getStatus(deps)
}
