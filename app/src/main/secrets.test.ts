import { mkdtemp, readFile, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { deleteApiKey, loadApiKey, saveApiKey } from './secrets'

const fake = vi.hoisted(() => ({ userData: '', canEncrypt: true }))

// Fake Electron: a reversible "encryption" so we can check the file is not plain text.
vi.mock('electron', () => ({
  app: { getPath: () => fake.userData },
  safeStorage: {
    isEncryptionAvailable: () => fake.canEncrypt,
    encryptString: (text: string) => Buffer.from(text, 'utf-8').reverse(),
    decryptString: (data: Buffer) => Buffer.from(data).reverse().toString('utf-8')
  }
}))

const KEY = 'sk-ant-test-not-a-real-key'

describe('secrets', () => {
  let tempRoot: string

  beforeEach(async () => {
    tempRoot = await mkdtemp(join(tmpdir(), 'meeting-memory-secrets-'))
    fake.userData = tempRoot
    fake.canEncrypt = true
  })

  afterEach(async () => {
    await rm(tempRoot, { recursive: true, force: true })
  })

  it('returns null when no key is saved', async () => {
    expect(await loadApiKey()).toBeNull()
  })

  it('loads back the key that was saved', async () => {
    await saveApiKey(KEY)
    expect(await loadApiKey()).toBe(KEY)
  })

  it('never writes the key as plain text', async () => {
    await saveApiKey(KEY)
    const onDisk = await readFile(join(tempRoot, 'claude-key.bin'), 'utf-8')
    expect(onDisk).not.toContain(KEY)
  })

  it('refuses to save when the OS cannot encrypt', async () => {
    fake.canEncrypt = false
    await expect(saveApiKey(KEY)).rejects.toThrow(/can't encrypt/)
    expect(await loadApiKey()).toBeNull()
  })

  it('deletes the key, and deleting twice is fine', async () => {
    await saveApiKey(KEY)
    await deleteApiKey()
    await deleteApiKey()
    expect(await loadApiKey()).toBeNull()
  })

  it('creates the app data folder if needed', async () => {
    fake.userData = join(tempRoot, 'new', 'folder')
    await saveApiKey(KEY)
    expect(await loadApiKey()).toBe(KEY)
  })

  it('treats an unreadable key file as no key', async () => {
    await writeFile(join(tempRoot, 'claude-key.bin'), Buffer.from([]))
    expect(await loadApiKey()).toBeNull()
  })
})
