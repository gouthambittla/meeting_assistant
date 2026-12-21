import { mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadSettings, saveSettings } from './settings'

// vi.hoisted makes `fake` exist before vi.mock runs (vi.mock is moved to the top of the file).
const fake = vi.hoisted(() => ({ userData: '' }))

// Fake Electron `app`: getPath('userData') points at a temp folder we control.
vi.mock('electron', () => ({
  app: { getPath: () => fake.userData }
}))

describe('settings', () => {
  let tempRoot: string

  beforeEach(async () => {
    tempRoot = await mkdtemp(join(tmpdir(), 'meeting-memory-settings-'))
    fake.userData = tempRoot
  })

  afterEach(async () => {
    await rm(tempRoot, { recursive: true, force: true })
  })

  it('returns null on first launch (no settings file yet)', async () => {
    expect(await loadSettings()).toBeNull()
  })

  it('loads back exactly what was saved', async () => {
    const settings = { userName: 'Goutham', memoryFolder: 'C:\\Users\\me\\MeetingMemory' }

    await saveSettings(settings)

    expect(await loadSettings()).toEqual(settings)
  })

  it('creates the app data folder if it does not exist', async () => {
    fake.userData = join(tempRoot, 'does', 'not', 'exist')

    await saveSettings({ userName: 'Goutham', memoryFolder: 'C:\\x' })

    expect(await loadSettings()).toEqual({ userName: 'Goutham', memoryFolder: 'C:\\x' })
  })

  it('treats a broken settings file as "not set up" instead of crashing', async () => {
    await writeFile(join(tempRoot, 'settings.json'), '{ not valid json', 'utf-8')

    expect(await loadSettings()).toBeNull()
  })
})
