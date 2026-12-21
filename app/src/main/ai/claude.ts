import Anthropic from '@anthropic-ai/sdk'
import type { AiProvider, ConnectionCheck } from './provider'

/** The model the app uses for notes, prep and chat. */
export const CLAUDE_MODEL = 'claude-opus-5-5'

export class ClaudeProvider implements AiProvider {
  readonly name = 'Claude'
  private readonly client: Anthropic

  /**
   * With an apiKey, uses that key. Without one, the SDK finds an existing login on
   * this PC (ANTHROPIC_API_KEY, or a profile from `ant auth login`).
   */
  constructor(options: { apiKey?: string; client?: Anthropic } = {}) {
    this.client = options.client ?? new Anthropic(options.apiKey ? { apiKey: options.apiKey } : {})
  }

  async checkConnection(): Promise<ConnectionCheck> {
    try {
      // Looking up the model costs no tokens, and also proves this account can use it.
      await this.client.models.retrieve(CLAUDE_MODEL)
      return { ok: true }
    } catch (err) {
      return classifyError(err)
    }
  }
}

/** Turn an SDK error into a problem the UI can explain. Most specific first. */
export function classifyError(err: unknown): ConnectionCheck {
  if (err instanceof Anthropic.AuthenticationError) return { ok: false, problem: 'invalid-key' }
  if (err instanceof Anthropic.PermissionDeniedError || err instanceof Anthropic.NotFoundError) {
    return { ok: false, problem: 'no-access', detail: err.message }
  }
  // Rate limited means the key itself is fine.
  if (err instanceof Anthropic.RateLimitError) return { ok: true }
  // APIConnectionError is a subclass of APIError, so check it first.
  if (err instanceof Anthropic.APIConnectionError) return { ok: false, problem: 'offline' }
  if (err instanceof Anthropic.APIError) return { ok: false, problem: 'error', detail: err.message }
  // The SDK throws a plain Error when it finds no credentials at all.
  return { ok: false, problem: 'no-credentials' }
}
