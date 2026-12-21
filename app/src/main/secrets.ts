import { app, safeStorage } from 'electron'
import { join } from 'path'
import { mkdir, readFile, rm, writeFile } from 'fs/promises'

// The Claude API key, encrypted by the OS (Windows DPAPI via Electron safeStorage).
// It lives in the app's own data folder, never in the memory folder or the repo.
function keyFile(): string {
  return join(app.getPath('userData'), 'claude-key.bin')
}

export async function saveApiKey(apiKey: string): Promise<void> {
  // Never fall back to plain text: if the OS can't encrypt, don't store the key at all.
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error("This PC can't encrypt the key, so it wasn't saved.")
  }
  await mkdir(app.getPath('userData'), { recursive: true })
  await writeFile(keyFile(), safeStorage.encryptString(apiKey))
}

/** Returns the saved key, or null if there is none or it can't be decrypted. */
export async function loadApiKey(): Promise<string | null> {
  try {
    const encrypted = await readFile(keyFile())
    return safeStorage.decryptString(encrypted) || null
  } catch {
    return null
  }
}

export async function deleteApiKey(): Promise<void> {
  await rm(keyFile(), { force: true })
}
