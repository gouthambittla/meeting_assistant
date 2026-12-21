import { mkdtemp, readFile, rm, stat, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryFolder, setupDefaults, slugify } from './memoryFolder'

// Electron's `app` only exists inside a running Electron app.
// In tests we replace it with a fake that returns a made-up folder.
vi.mock('electron', () => ({
  app: { getPath: (name: string) => join('C:\\FakeUser', name) }
}))

describe('slugify', () => {
  it('turns a name into a safe file name', () => {
    expect(slugify('Goutham B')).toBe('goutham-b')
  })

  it('trims spaces and removes symbols', () => {
    expect(slugify('  Priya  ')).toBe('priya')
    expect(slugify('Arjun.K (QA)')).toBe('arjun-k-qa')
  })

  it('falls back to "me" when nothing usable is left', () => {
    expect(slugify('!!!')).toBe('me')
    expect(slugify('')).toBe('me')
  })
})

describe('setupDefaults', () => {
  it('suggests a MeetingMemory folder in the home folder', () => {
    expect(setupDefaults().folderPath).toBe(join('C:\\FakeUser', 'home', 'MeetingMemory'))
  })
})

describe('createMemoryFolder', () => {
  let root: string

  // Each test gets its own fresh, empty temp folder, deleted afterwards.
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'meeting-memory-test-'))
  })

  afterEach(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it('creates all the subfolders', async () => {
    await createMemoryFolder(root, 'Goutham B')

    for (const sub of ['people', 'series', 'meetings', 'briefings', '.assistant']) {
      const info = await stat(join(root, sub))
      expect(info.isDirectory()).toBe(true)
    }
  })

  it('writes MEMORY.md', async () => {
    await createMemoryFolder(root, 'Goutham B')

    const readme = await readFile(join(root, 'MEMORY.md'), 'utf-8')
    expect(readme).toContain('# Meeting Memory')
  })

  it('creates a person file for the user, marked as "me"', async () => {
    await createMemoryFolder(root, 'Goutham B')

    const person = await readFile(join(root, 'people', 'goutham-b.md'), 'utf-8')
    expect(person).toContain('name: Goutham B')
    expect(person).toContain('is_me: true')
  })

  it('never overwrites files that already exist', async () => {
    await writeFile(join(root, 'MEMORY.md'), 'my own notes', 'utf-8')

    await createMemoryFolder(root, 'Goutham B')

    expect(await readFile(join(root, 'MEMORY.md'), 'utf-8')).toBe('my own notes')
  })

  it('is safe to run twice on the same folder', async () => {
    await createMemoryFolder(root, 'Goutham B')
    await expect(createMemoryFolder(root, 'Goutham B')).resolves.toBeUndefined()
  })
})
