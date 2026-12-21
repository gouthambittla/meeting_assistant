import Anthropic from '@anthropic-ai/sdk'
import { describe, expect, it } from 'vitest'
import { CLAUDE_MODEL, ClaudeProvider, classifyError } from './claude'

// Build a real SDK error for a given HTTP status, the way the SDK does it.
function apiError(status: number, type: string): Anthropic.APIError {
  const body = { type: 'error', error: { type, message: `${type} for test` } }
  return Anthropic.APIError.generate(status, body, `${type} for test`, new Headers())
}

// A stand-in client: only the one method the provider calls. No network.
function fakeClient(retrieve: (model: string) => Promise<unknown>): Anthropic {
  return { models: { retrieve } } as unknown as Anthropic
}

describe('classifyError', () => {
  it('maps HTTP errors to problems the UI can explain', () => {
    expect(classifyError(apiError(401, 'authentication_error'))).toEqual({
      ok: false,
      problem: 'invalid-key'
    })
    expect(classifyError(apiError(403, 'permission_error'))).toMatchObject({ problem: 'no-access' })
    expect(classifyError(apiError(404, 'not_found_error'))).toMatchObject({ problem: 'no-access' })
    expect(classifyError(apiError(500, 'api_error'))).toMatchObject({ problem: 'error' })
  })

  it('treats rate limiting as a working key', () => {
    expect(classifyError(apiError(429, 'rate_limit_error'))).toEqual({ ok: true })
  })

  it('reports network failures as offline', () => {
    expect(classifyError(new Anthropic.APIConnectionError({ message: 'no network' }))).toEqual({
      ok: false,
      problem: 'offline'
    })
  })

  it('reports a non-API error as missing credentials', () => {
    expect(classifyError(new Error('Could not resolve authentication'))).toEqual({
      ok: false,
      problem: 'no-credentials'
    })
  })
})

describe('ClaudeProvider.checkConnection', () => {
  it('looks up the default model and reports success', async () => {
    let asked = ''
    const provider = new ClaudeProvider({
      client: fakeClient(async (model) => {
        asked = model
        return { id: model }
      })
    })
    expect(await provider.checkConnection()).toEqual({ ok: true })
    expect(asked).toBe(CLAUDE_MODEL)
  })

  it('never throws, even when the call fails', async () => {
    const provider = new ClaudeProvider({
      client: fakeClient(async () => {
        throw apiError(401, 'authentication_error')
      })
    })
    expect(await provider.checkConnection()).toEqual({ ok: false, problem: 'invalid-key' })
  })
})
