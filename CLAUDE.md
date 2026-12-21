# Meeting Memory

Open-source Windows desktop app that remembers the context of your meetings, prepares you before each one, and turns action items into tickets (Jira / GitHub Issues) after you approve them. **Not a task manager.** Full product plan: [PLAN.md](PLAN.md). Read it before you make design decisions.

## Core idea

Memory is **markdown files in a folder on the user's PC** (default `C:\Users\<you>\MeetingMemory`, which is a git repo). Claude reads those files to answer questions, write meeting notes and write prep. The app is a window over that folder. There is **no server**: each user connects their own Claude account or API key.

## Repo layout

```
meeting_assistant/
├── PLAN.md          product plan, decisions, build steps (MVP 1 = steps 1–10, MVP 2 = steps 11–17)
├── CLAUDE.md
├── design/        home.dc.html: the UI design (from the claude.ai design canvas), made-up data only
└── app/             Electron + React + TypeScript (electron-vite)
    └── src/
        ├── main/      Node side: filesystem, git, Claude API, tickets, windows
        │   ├── ai/    AiProvider interface, ClaudeProvider, connection logic (swappable AI)
        │   └── secrets.ts  API key encrypted with safeStorage (userData/claude-key.bin)
        ├── shared/    types used by main, preload and renderer (incl. the `Api` type = window.api)
        ├── preload/   contextBridge: the only API the renderer can call
        └── renderer/  React UI
            └── src/
                ├── App.tsx          sidebar + top bar + workspace; top-level state (settings, pane layout)
                ├── workspace/       layout.ts: pure pane-layout logic (resize, zoom, presets), tested
                ├── components/      Sidebar, Workspace (tmux-style panes), PaneViews, SetupScreen
                └── assets/main.css  all styles (plain CSS, CSS variables in :root)
```

## Commands (run in `app/`)

| Command | What it does |
|---|---|
| `npm run dev` | Start the app with hot reload |
| `npm test` | Run unit tests once (Vitest); `npm run test:watch` re-runs on save |
| `npm run typecheck` | TypeScript check (node + web) |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run build:win` | Build the Windows installer |

Run `npm test`, `npm run typecheck` and `npm run lint` after changes.

## Testing

- Vitest, config in `app/vitest.config.mts`. Tests sit next to the code: `foo.ts` → `foo.test.ts`.
- Test all logic and file handling (parsers, memory-folder writes, settings). UI layout is checked by hand for now.
- Tests run in plain Node, not Electron: mock `electron` with `vi.mock` and use temp folders (`mkdtemp`), never the real memory folder.

## Architecture rules

- **Renderer never touches the disk, network or secrets.** Anything with side effects lives in `main` and is exposed through a typed function in `preload` (`ipcMain.handle` ↔ `ipcRenderer.invoke`). Keep the preload API small and typed in `preload/index.d.ts`.
- **The AI provider is swappable**: put Claude behind an interface in `main` so other providers can be added later.
- **Writes to the memory folder** go through one module in `main` that also makes the git commit.
- **State lives in the nearest common parent** (currently `App.tsx`). There's no router or state library yet; don't add one without a reason.

## Code style

- TypeScript everywhere. Components are function components with an explicit return type (`React.JSX.Element`).
- Prettier: single quotes, no semicolons, 100-char lines, no trailing commas.
- Plain CSS in `assets/main.css` using the `:root` variables. No CSS framework.

## Product rules (from PLAN.md, non-negotiable)

1. User data stays on the PC. No telemetry by default.
2. Nothing leaves the PC without a click: tickets, git push, and chat edits to files need explicit approval.
3. Every decision and action item in `meeting.md` has **proof**: a quote plus a timestamp.
4. Action items are not tracked in the app; they're offered as ticket drafts.
5. Transcripts and audio are never pushed to git by default.
6. Keys and tokens (Claude, Jira, GitHub, Microsoft) are stored with Electron `safeStorage`, never in the memory folder or the repo.
7. The repo never contains real meeting data. Use only made-up samples.
8. When unsure who said something, or who owns an item, **ask the user** ("Needs you") instead of guessing.

## Status

- [x] Scaffold (electron-vite, react-ts)
- [x] Step 1.1: 3-column layout (sidebar, main area, collapsible chat). Placeholder pages only.
- [x] Step 1.2: first-launch setup (user name + memory folder → creates folder structure, saves `%APPDATA%\Meeting Memory\settings.json`). Tests for `memoryFolder` and `settings`.
- [x] UI: one Home screen as a tiling workspace (4 resizable panes, each shows any view; sidebar opens a view in the focused pane; zoom; presets). Replaces separate pages and the fixed chat column.
- [x] Step 1.3: connect Claude. Paste an API key in the Settings or Ask Claude pane; it's checked with `models.retrieve` (no tokens) and saved encrypted only if Claude accepts it. Without a saved key, an existing login (`ANTHROPIC_API_KEY` / `ant auth login`) is used. Model: `claude-opus-5-5`.
- [ ] Steps 2–10: see PLAN.md §8

## Known environment issue

On this dev network, Node's `fetch` times out to GitHub (curl works). So the `electron` postinstall download fails with `fetch failed`. Fix: download `electron-v<version>-win32-x64.zip` from GitHub releases with `curl.exe`, check its SHA-256 against `node_modules/electron/checksums.json`, extract it into `node_modules/electron/dist`, write `electron.exe` to `node_modules/electron/path.txt`, then run `npm install` again.
