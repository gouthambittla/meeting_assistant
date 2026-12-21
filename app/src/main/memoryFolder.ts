import { app } from 'electron'
import { join } from 'path'
import { mkdir, writeFile } from 'fs/promises'
import type { SetupDefaults } from '../shared/types'

const SUBFOLDERS = ['people', 'series', 'meetings', 'briefings', '.assistant']

export function setupDefaults(): SetupDefaults {
  return {
    folderPath: join(app.getPath('home'), 'MeetingMemory')
  }
}

/** "Goutham B" -> "goutham-b" (safe to use as a file name) */
export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'me'
}

/** Writes a file only if it doesn't exist yet, so we never overwrite the user's notes. */
async function writeIfMissing(filePath: string, content: string): Promise<void> {
  try {
    // flag 'wx' = create the file, fail if it already exists
    await writeFile(filePath, content, { encoding: 'utf-8', flag: 'wx' })
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'EEXIST') throw err
  }
}

/** Creates the memory folder structure. Safe to run on an existing folder. */
export async function createMemoryFolder(root: string, userName: string): Promise<void> {
  for (const sub of SUBFOLDERS) {
    await mkdir(join(root, sub), { recursive: true })
  }
  await writeIfMissing(join(root, 'MEMORY.md'), MEMORY_README)
  await writeIfMissing(join(root, 'people', `${slugify(userName)}.md`), personFile(userName))
}

function personFile(name: string): string {
  return `---
name: ${name}
aliases: []
is_me: true
---
# ${name}
`
}

const MEMORY_README = `# Meeting Memory

This folder is the memory of the Meeting Memory app. Read this file first.

## Layout
- \`people/\`: one file per person (name, aliases, \`is_me\`)
- \`series/\`: running context of each recurring meeting
- \`meetings/YYYY-MM/<date>-<name>/\`: \`meeting.md\` (notes with proof), \`transcript.md\`, original file
- \`briefings/\`: prep written before a meeting
- \`.assistant/\`: app instructions and settings

## Rules
- Every decision and action item has proof: a quote and a timestamp.
- Action items are not tracked here; they are offered as tickets.
`
