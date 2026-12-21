import { describe, expect, it } from 'vitest'
import { connectWithKey, disconnect, getStatus, type ConnectionDeps } from './connection'
import type { ConnectionCheck } from './provider'

const GOOD = 'sk-ant-good-test-key'

// Fake world: an in-memory key store, and a provider that accepts only GOOD
// (or, with no key, whatever `existingLogin` says).
function makeDeps(
  options: { saved?: string; existingLogin?: ConnectionCheck } = {}
): ConnectionDeps & {
  stored: () => string | null
} {
  let stored: string | null = options.saved ?? null
  const existing = options.existingLogin ?? { ok: false, problem: 'no-credentials' }
  return {
    stored: () => stored,
    loadKey: async () => stored,
    saveKey: async (key) => {
      stored = key
    },
    deleteKey: async () => {
      stored = null
    },
    makeProvider: (apiKey) => ({
      name: 'Fake',
      checkConnection: async () =>
        apiKey === undefined
          ? existing
          : apiKey === GOOD
            ? { ok: true }
            : { ok: false, problem: 'invalid-key' }
    })
  }
}

describe('getStatus', () => {
  it('is not connected when there is no key and no existing login', async () => {
    expect(await getStatus(makeDeps())).toEqual({
      connected: false,
      source: null,
      problem: 'no-credentials'
    })
  })

  it('uses the saved key when there is one', async () => {
    expect(await getStatus(makeDeps({ saved: GOOD }))).toEqual({
      connected: true,
      source: 'saved-key'
    })
  })

  it('reports a saved key that stopped working', async () => {
    expect(await getStatus(makeDeps({ saved: 'sk-ant-revoked' }))).toEqual({
      connected: false,
      source: 'saved-key',
      problem: 'invalid-key'
    })
  })

  it('falls back to an existing login on the PC', async () => {
    expect(await getStatus(makeDeps({ existingLogin: { ok: true } }))).toEqual({
      connected: true,
      source: 'existing-login'
    })
  })
})

describe('connectWithKey', () => {
  it('saves a key only after Claude accepts it', async () => {
    const deps = makeDeps()
    expect(await connectWithKey(deps, `  ${GOOD}  `)).toEqual({
      connected: true,
      source: 'saved-key'
    })
    expect(deps.stored()).toBe(GOOD)
  })

  it('does not save a rejected key', async () => {
    const deps = makeDeps()
    expect(await connectWithKey(deps, 'sk-ant-wrong')).toMatchObject({
      connected: false,
      problem: 'invalid-key'
    })
    expect(deps.stored()).toBeNull()
  })

  it('rejects malformed input without calling Claude', async () => {
    const deps = makeDeps()
    for (const input of ['', '   ', 'has space', 42, null, 'x'.repeat(501)]) {
      expect(await connectWithKey(deps, input)).toMatchObject({ problem: 'invalid-key' })
    }
    expect(deps.stored()).toBeNull()
  })
})

describe('disconnect', () => {
  it('deletes the saved key and reports the new status', async () => {
    const deps = makeDeps({ saved: GOOD })
    expect(await disconnect(deps)).toMatchObject({ connected: false })
    expect(deps.stored()).toBeNull()
  })
})
