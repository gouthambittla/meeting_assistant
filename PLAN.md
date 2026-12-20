# Meeting Memory: Project Plan

> Working name: **Meeting Memory**. Replace it with the final name when chosen.

---

## 1. Why we're building this

People attend many meetings and lose the **context**:
- What was discussed last time?
- What was decided, and why?
- What did people say they'd do?
- What should I know before walking into the next one?

**The app in one line:**
> It remembers the context of your meetings, prepares you before each one, and after each meeting shows what was decided and offers to turn the action items into tickets in the tools you already use.

**What it is NOT:** a task manager. We don't track to-dos, statuses or due dates inside the app. Your team already has Jira, GitHub or Linear for that. We **hand off** action items to those tools, with your approval.

**Who it's for:** anyone, released as a free **open-source** desktop app on GitHub. Windows first.

---

## 2. The big idea: memory as readable documents

Spec-driven development works like this: Claude doesn't remember anything itself, it reads spec files each time. We use the same approach for meetings.

- Every meeting, person and recurring series is a **markdown document** in a folder on your PC.
- When you ask something, **Claude reads those documents** and answers.
- The **app is a window** on top (like wmux or Orca): it shows the documents as screens and gives you a chat.

```
┌────────────────────── Desktop App ──────────────────────┐
│   Screens (meetings, prep, follow-ups)  +  Chat panel   │
│                    │                        │           │
│                    ▼                        ▼           │
│        ┌─────────────────────┐     ┌────────────────┐   │
│        │  Memory folder      │ ◄── │  Claude reads  │   │
│        │  (markdown files)   │     │  the files     │   │
│        └─────────────────────┘     └────────────────┘   │
└─────────────────────────────────────────────────────────┘
        │ optional, only when you click "Push"
        ▼
   Your private GitHub / GitLab repo
```

---

## 3. The core loop

```
 BEFORE the meeting          DURING / AFTER the meeting        AFTER the meeting
┌──────────────────┐        ┌─────────────────────────┐       ┌─────────────────────────┐
│ 📋 Prep           │        │ 📥 Transcript comes in   │       │ 📌 Follow-ups            │
│ • last time       │  ───►  │ (import file, or live   │ ───►  │ "3 decisions, 4 action  │
│ • decisions       │        │  recording in MVP 2)    │       │  items. Create tickets?"│
│ • still unresolved│        │ Claude writes meeting.md│       │ [Create in Jira] [Skip] │
│ • bring up        │        │ with proof              │       │                         │
└──────────────────┘        └─────────────────────────┘       └─────────────────────────┘
        ▲                                                                │
        └──────────────── context carries into the next meeting ◄────────┘
```

---

## 4. Decisions we've made

| Topic | Decision |
|---|---|
| Purpose | **Meeting context + prep + hand-off**, not a task manager |
| Type of app | Desktop app (Electron + React + TypeScript), Windows first |
| Where memory lives | A folder on your PC. Default `Documents\MeetingMemory`; you confirm it on first launch |
| Format | Markdown files with a small header (date, series, attendees…) |
| History | The folder is a git repo, so every change is saved |
| Backup / sync | Optional push to **your own private** GitHub/GitLab, only when you click |
| OneDrive | If the folder is synced to OneDrive, the app warns you and lets you choose |
| AI | Claude, built as a swappable part so other AIs can be added later |
| Claude login | Each user connects their **own** account: existing Claude SDK login if found, otherwise paste an API key |
| Cost to users | Pay-per-use on their own account, about $10–15/month for heavy use |
| Server | **None.** We never see or store anyone's data |
| Input (MVP 1) | Import transcript files: Teams `.vtt`/`.docx` first; Zoom/Meet readers easy to add |
| Transcripts | Kept in full **on your PC**; **not pushed** to git by default; optional auto-cleanup |
| AI writing mode | **Manual** (you approve the meeting notes first) or **Auto** (written straight away, labelled "auto-added"), per series |
| Action items | Listed in the meeting notes with owner and proof. **Not tracked** in the app; offered as tickets |
| Tickets | Created in Jira / GitHub Issues **only after you approve** each one |
| Chat | Built-in chat panel; Claude reads files freely but only changes them after you click ✅ |
| License | Open source (MIT or Apache-2.0) |
| Telemetry | None by default |

---

## 5. The screen

```
┌────────────┬─────────────────────────────────────────────┬──────────────┐
│ ➕ Import   │  🔍 Find anything…                          │  💬 Chat  ⇔  │
│            ├──────────────────────┬──────────────────────┤              │
│ 🏠 Home     │ 📅 Meetings           │ 📌 Follow-ups (2)     │              │
│ 📅 Meetings │ ▸ Standup     10:00  │ Sprint Planning:     │              │
│ 🔁 Series   │   1:1 Priya   15:00  │  4 action items →    │              │
│ 👥 People   │   Sprint Plan Mon    │  [Review & create]   │              │
│ 🔔 Needs    ├──────────────────────┴──────────────────────┤              │
│    you (2)  │ 📋 Meeting prep: Standup 10:00               │              │
│            │ Last time · Decisions · Unresolved · Bring up│              │
│ ⚙ Settings │ [ Open full prep ]                          │  [ Ask… ]    │
└────────────┴─────────────────────────────────────────────┴──────────────┘
```

- **Sidebar:** Home, Meetings, Series, People, Needs you (with badge), Settings, Import.
- **Home:** Meetings on the left, **Follow-ups** on the right (meetings whose action items haven't been reviewed yet), and prep for the **selected** meeting below.
- **Chat (right):** collapsible, knows which meeting you're viewing, and proof links open in the middle.
- **Needs you:** things Claude is unsure about, such as who said something or an unclear owner.

---

## 6. The memory folder

```
MeetingMemory/
├── MEMORY.md                  ← "read me first" for Claude
├── people/priya.md            ← one per person (name, aliases, "is me")
├── series/sprint-planning.md  ← running context of a recurring meeting
├── meetings/2026-12/2026-12-19-sprint-planning/
│   ├── meeting.md             ← summary, decisions, action items, open questions
│   ├── transcript.md          ← cleaned transcript with line IDs (not pushed)
│   └── original.vtt           ← the imported file (not pushed)
├── briefings/2026-12-22-sprint-planning.md
└── .assistant/                ← app instructions and settings
```

**Example `meeting.md`:**
```markdown
---
date: 2026-12-19 10:00
timezone: Asia/Kolkata
series: sprint-planning
attendees: [goutham, priya, arjun]
follow_up: pending        # pending | done | skipped
---
# Sprint Planning — 19 Dec

## Summary
Planned v2 release; login bug is blocking QA.

## Decisions
- Ship v2 on 5 Jan. (00:22:10)
  > Priya: "Let's lock 5th Jan for the release."

## Action items
- Fix login bug, Goutham, by Fri 26 Dec (00:14:03)
  > Priya: "Can you fix the login bug by Friday?" Goutham: "Yes."
  → Ticket: PROJ-142 ✅
- Review API changes, Arjun (00:27:40)
  → Ticket: skipped

## Open questions
- Who owns load testing? (00:31:45)
```

**Example `series/sprint-planning.md`** (the context that carries forward):
```markdown
# Sprint Planning

## Ongoing context
- v2 release locked for 5 Jan (decided 19 Dec)
- Login bug has been raised in 2 meetings in a row

## Still unresolved
- Who owns load testing? (raised 12 Dec, 19 Dec)

## Meetings
- [19 Dec](../meetings/2026-12/2026-12-19-sprint-planning/meeting.md)
- [12 Dec](../meetings/2026-12/2026-12-12-sprint-planning/meeting.md)
```

**Rules:**
- One file per meeting, person and series.
- Every decision and action item has **proof**: a quote plus a time.
- Action items live **inside the meeting notes**, not as separate tasks. A ticket link is added once one is created.
- The **series file** is updated after each meeting. It carries the context forward (ongoing topics, things raised again, still unresolved) without tracking statuses.

---

## 7. How the main features work

| Feature | What happens |
|---|---|
| **Import** | Pick a transcript file → the app cleans it into `transcript.md` → Claude writes `meeting.md` (summary, decisions, action items, questions, with proof) and updates the series file → manual mode shows it for approval, auto mode saves it → git saves a commit. |
| **Follow-ups** | After a meeting is saved, the app shows: "3 decisions, 4 action items. Create tickets?" You see each item as a ticket draft (title, description, assignee, the quote as context) and tick which ones to create. |
| **Tickets** | Approved drafts are created in Jira or GitHub Issues. The ticket link is written back into `meeting.md`. Nothing is created without your click. |
| **Prep** | Claude reads the series file, the last meeting notes and any linked tickets, then writes a briefing: last time · decisions · still unresolved · suggested things to bring up. |
| **Chat** | Ask anything, e.g. "What did we decide about billing?" or "When did load testing first come up?" Claude reads the files and answers with clickable proof. |
| **Push** | Settings → connect your private repo → "Push". Transcripts are excluded unless you turn them on. |

---

## 8. MVP 1: Build steps

Each step ends with something you can see and try.

| Step | Build | How you test it |
|---|---|---|
| 1 | **App shell**: Electron + React window, the 3-column layout, first-launch setup (folder, name, Claude key), installer | Install, open, see the folder created |
| 2 | **Import**: read Teams `.vtt`/`.docx` → `transcript.md`; Meetings screen | Import 2–3 sample transcripts |
| 3 | **People**: "this is me", speaker → person mapping | Map speakers in a meeting |
| 4 | **Claude meeting notes**: summary, decisions, action items and questions with proof → `meeting.md` | Notes appear with clickable quotes |
| 5 | **Review**: Needs you, manual/auto mode, undo | Fix a wrong speaker; undo an import |
| 6 | **Series context**: update the series file after each meeting | 3 meetings in one series; see context carry forward |
| 7 | **Prep** | Prep for the next meeting in a series |
| 8 | **Chat panel** | "What did we decide about X?", answered with proof |
| 9 | **Follow-ups + tickets**: ticket drafts → create in **GitHub Issues** and **Jira** after approval | Approve 2 drafts and see real tickets created |
| 10 | **Release**: GitHub repo, README, license, GitHub Releases installer | Install from GitHub on a clean PC |

**MVP 1 is done when:** you import 3 meetings from the same series and:
- prep for meeting #4 correctly shows the last-time summary, decisions and what's still unresolved,
- chat answers "What did we decide about X?" with proof,
- after each import, you're offered ticket drafts for the action items, and approved ones appear in Jira/GitHub.

The app must **ask** when it's unsure who said something.

---

## 9. MVP 2: Calendar + live recording (Whisper)

**Goal of MVP 2:**
> The app knows your meetings without you adding them, reminds you before each one, and can record and transcribe a meeting live on your PC, so there's no transcript file to import.

### 9.1 Microsoft (Outlook) calendar

**What you get:**
- "Today's meetings" fills in automatically from Outlook.
- Each meeting shows its time, attendees and a **Join Teams** button.
- Recurring meetings (e.g. every Standup) are linked to their **series** automatically.
- Attendees' emails are matched to people, so "Priya" in a transcript links to priya@company.com.
- **Reminder 10 minutes before:** a Windows notification says "Standup in 10 min, your prep is ready" and opens the prep with one click.

**How it works:**
1. Settings → **Connect Microsoft** → a browser opens → you sign in with your work account.
2. The app asks only for permission to **read your calendar** (`Calendars.Read`), nothing else.
3. Every few minutes the app checks for new or changed meetings and updates the files in `meetings/`.
4. The sign-in is stored encrypted by Windows. You can disconnect any time.

**Things to know:**
- Some companies **block apps** from reading calendars until IT approves them. If so, the app shows a clear message, and manual meetings and import still work.
- Open source means the app is registered once with Microsoft (a free "app registration"), and everyone signs in through it. Companies can also use their own registration if their IT requires it.
- Calendar access **does not** give access to meeting recordings or transcripts. That's v3.

**Tray app (needed for reminders):**
- Closing the window keeps the app running in the **system tray** so reminders still fire.
- Optional "Start with Windows" setting.
- If the PC was asleep or off, the app catches up when it wakes: "You missed the reminder for Standup. Here's the prep."

**Tools:** `msal-node` (Microsoft sign-in) and Microsoft Graph (calendar API).

### 9.2 Live recording + Whisper (speech to text on your PC)

**What you get:**
- A 🔴 **Record** button on a meeting (or "Record this meeting?" when a calendar meeting starts).
- Text appears **live** in `transcript.md` as people talk.
- During the meeting, the chat panel can show live notes and "You were mentioned".
- When the meeting ends, Claude writes the meeting notes and the **follow-ups** appear, the same as import.

**How it works:**
```
 Your mic ───────────► "Me"     ┐
                                ├─► Whisper (on your PC) ─► transcript.md (grows live)
 Your speakers ──────► "Others" ┘                              │
 (system audio)                                                ▼
                                                  Meeting ends → Claude → meeting.md
                                                  → "Create tickets?" follow-ups
```
1. The app records **two sources**: your microphone (= you) and system audio (= everyone else). This gives "Me vs Others" without any extra AI.
2. Every few seconds, a short chunk of audio is turned into text by **Whisper running locally** on your PC.
3. The text is appended to `transcript.md` with a line ID and time, like an import.
4. After the meeting, you can map "Others" to real people, or the app suggests names from the calendar attendee list.

**Whisper: what it is and how we use it**
- Whisper is a free speech-to-text model. We use **whisper.cpp**, a small, fast version that runs on a normal laptop CPU with no internet.
- **Audio never leaves your PC.** Only the finished text is sent to Claude, the same as import.
- The model is **not** inside the installer (it's large). On first use, the app offers to download it:

| Model | Download size | Speed on a laptop | Accuracy |
|---|---|---|---|
| Base | ~150 MB | Fast, fine for live | OK |
| **Small** (recommended) | ~500 MB | Good for live on most laptops | Good |
| Medium | ~1.5 GB | Slower, better after the meeting | Very good |

- The app can transcribe **live with Small**, then optionally **re-run with Medium after the meeting** for a cleaner final transcript.
- Audio files can be kept or auto-deleted after transcription (setting: "Keep recordings: never / 7 days / always").

**Consent and safety (must-haves):**
- A clear **🔴 Recording** indicator is always visible while recording.
- The first time, the app reminds you to **tell participants** and check your company's rules.
- Recording **never starts by itself**. You click Record, or confirm the prompt.
- Audio and recordings are **never pushed** to git.

**Limits:**
- "Others" is one voice group. Telling individual people apart needs speaker separation (diarization), which is a later add-on.
- Accuracy drops with bad audio, heavy accents or crosstalk. You can fix speaker names; the proof always shows the exact text.
- Windows first. Mac needs a different way to capture system audio.

**Also in MVP 2:** **import an audio/video file** (e.g. a downloaded meeting recording), using the same Whisper pipeline but without the live part.

### 9.3 MVP 2 build steps

| Step | Build | How you test it |
|---|---|---|
| 11 | Tray app + start with Windows | Close the window; the app stays in the tray |
| 12 | Connect Microsoft + calendar sync | Your real meetings appear on Home |
| 13 | Series from recurring meetings + attendees → people | Standups are grouped automatically |
| 14 | Reminders 10 min before + catch-up after sleep | Get a notification with prep |
| 15 | Whisper model download + import audio file | Transcribe a recorded meeting file |
| 16 | Live recording (mic + system audio) → live `transcript.md` | Record a test call and watch the text appear |
| 17 | Live notes and mentions in chat; meeting notes + follow-ups at the end | Ticket drafts appear after the meeting ends |

**MVP 2 is done when:** a real Outlook meeting shows up on its own, you get a prep reminder 10 minutes before, you record it live, and after it ends, the meeting notes with proof and ticket drafts appear, without importing any file.

---

## 10. Later versions

| Version | Adds |
|---|---|
| **v3** | Automatic Teams transcript fetch (if your company allows it), giving real speaker names |
| **v3** | Speaker separation, so "Others" is split into individual voices |
| **v3** | Ticket status in prep: "PROJ-142 is now Done" (read from Jira/GitHub) |
| **Later** | Linear, Slack follow-up messages, Zoom/Meet readers, other AI engines (OpenAI, local models), Mac/Linux |

---

## 11. Safety and privacy rules

1. **Your data stays on your PC.** There's no server.
2. **The app tells you clearly** that transcripts are sent to Claude for processing, before the first import.
3. **Check your company's policy** on AI tools and recording meeting content.
4. **Nothing is sent anywhere without your click.** Tickets, pushes and chat edits all need ✅.
5. **Push only to private repos**, only on click, and transcripts are excluded by default.
6. **Keys and tokens** (Claude, Jira, GitHub, Microsoft) are stored encrypted by Windows, never in the memory folder or git.
7. **The repo never contains real meeting data.** Only made-up samples are used for tests.

---

## 12. Before we start building

- [ ] Choose a project name
- [ ] Choose a license: MIT or Apache-2.0
- [ ] Get 2–3 Teams transcript files (change the names) for testing
- [ ] Create a Claude Console account / API key
- [ ] Check your employer's policy on open-source side projects
- [ ] Install Node.js

---

