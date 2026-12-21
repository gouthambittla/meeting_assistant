// The AI behind the app is swappable: everything else talks to this interface,
// never to a specific SDK. Claude is the first (and for now only) provider.

import type { ClaudeProblem } from '../../shared/types'

/**
 * Why a connection check failed, in terms the UI can explain to the user:
 * no-credentials (nothing saved, no existing login), invalid-key (rejected),
 * no-access (key works but can't use the model), offline, error (anything else).
 */
export type ConnectionProblem = ClaudeProblem

export type ConnectionCheck =
  { ok: true } | { ok: false; problem: ConnectionProblem; detail?: string }

export interface AiProvider {
  /** Shown in the UI, e.g. "Claude". */
  readonly name: string
  /** A cheap call that proves the credentials work. Never throws. */
  checkConnection(): Promise<ConnectionCheck>
}
