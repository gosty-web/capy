# CAPY - Desktop AI Workbench
## Product Overview & Vision Document

> 2026-04-25 direction update: Capy is now a native Electron desktop AI workbench, not a terminal harness. The product target is a premium Codex Desktop-inspired app with a central chat surface, toggleable project sidebar, right workbench panel, real WebContentsView browser, real PTY terminal, editor, plugins, automations, queued messages, steer controls, and visible agent tool-call execution.
**Version:** 1.2.0-alpha | **License:** Apache-2.0 | **Status:** Electron desktop app implementation active

---

## 1. The Vision

Capy is the last agentic coding harness you will ever need. It is not a wrapper. It is not a chatbot in a terminal. It is a full multi-agent execution environment — one that runs on your machine, respects your API keys, understands your codebase at a depth that rivals a senior engineer who has been on the project for months, and gets better every session because it remembers.

The goal is simple but aggressive: **any AI model running inside Capy should outperform that same model running anywhere else.** Claude Opus scores 93% on SWE-bench inside Cursor's harness. Capy is designed so that Opus — or any model — scores 99–100% on the tasks it is given. That target is achieved not by changing the model, but by changing the environment the model operates in: better context, better tooling, better memory, smarter orchestration, and a multi-agent architecture that parallelizes work without losing coherence.

Capy is also not just a coding tool. It is a fully general AI harness. Coding is the primary mode. But the same architecture that makes Capy exceptional at building software makes it equally powerful for research, writing, data analysis, automation, and anything else an agent can do with tools.

---

## 2. The Problem It Solves

| Problem | How Capy Solves It |
|---|---|
| Models forget context mid-task | LanceDB vector memory + markdown agent files keep every agent fully oriented at all times |
| Single-model bottleneck | Multi-agent spawning + model routing assigns the right model to the right task |
| Model APIs fail mid-task | Auto-failover swaps the failing provider to the next best available model |
| Agents duplicate or conflict work | Real-time context sync: every agent sees every change the moment it happens |
| No visibility into what agents are doing | All tool calls visible, step-by-step reporting, toggleable inter-agent chat feed |
| Dangerous autonomous file operations | Permission gates on every action: edit, delete, shell exec all require approval |
| Painful setup for new projects | Trust prompt on launch + auto-detection + .env config = working in under 60 seconds |
| Terminal tools look terrible | Desktop-style app shell with premium dark UI, chat, terminal, editor, browser, and tool-call visibility |
| Security: agents running exploits on live machines | E2B cloud sandbox isolates all /cyber and terminal execution from host machine |

---

## 3. Core Identity

- **Name:** Capy (after the capybara — unbothered, capable, loved by everyone)
- **Command:** `capy` — single word, no arguments needed to start
- **Flag:** `capy --yolo` — disables all permission gates (for power users)
- **Flag:** `capy --safe` — extra conservative mode (explicit approve for reads too)
- **License:** Apache-2.0 — fully open source, anyone can fork and commercialize
- **Distribution:** npm global install OR standalone install script (Windows/macOS/Linux)
- **Config home:** `~/.capybara/` (global default, overrideable to project dir)
- **Language:** English only (v1)

---

## 4. Full Feature Set

### 4.1 Desktop App Shell

- Codex Desktop-inspired layout with a more premium Capy visual system
- Toggleable left sidebar for quick chat, search, plugins, automations, projects, and settings
- Center chat interface with message queueing, steer controls, attachments, model/effort controls, and permission mode
- Right workbench panel with Summary, Editor, Browser, and Terminal tabs
- Browser tab backed by Electron `WebContentsView`, not iframe
- Terminal tab backed by `node-pty` and xterm.js, not simulated command history
- Editor tab reads real local files through secure IPC
- Visible agent tool calls with running, queued, completed, and blocked states
- Warm dark cozy gradient visual atmosphere without turning the product into a marketing page
- Frameless Electron window with custom titlebar, draggable menu bar, and secure preload APIs

### 4.2 Core Engine
- Node.js v24+ runtime with TypeScript throughout (strict mode, no `any`)
- Vercel AI SDK v6 (AI SDK Core) for all model calls — unified API across every provider
- Parallel tool calling across all agents using `streamText` with `stopWhen: stepCountIs()`
- Streaming responses with real-time display in the TUI
- Full session state persisted in memory, never lost mid-task

### 4.3 Provider Support
Every provider has its own configured tool-call syntax as required by the SDK. Supported providers out of the box:

| Provider | Models |
|---|---|
| Anthropic | claude-opus-4-5, claude-sonnet-4-5, claude-haiku-4-5 |
| OpenAI | gpt-4o, gpt-4o-mini, o3, o3-mini, o4-mini |
| Google | gemini-2.5-pro, gemini-2.5-flash, gemini-2.0-flash |
| Mistral | mistral-large-latest, codestral-latest |
| Ollama | any local OpenAI-compatible model, including llama3, deepseek-coder, qwen2.5-coder |
| OpenRouter | any model available on OpenRouter |

Users bring their own API keys. Keys live in `~/.capybara/.env`. No key is ever stored in the project folder by default.

### 4.4 Multi-Agent Architecture

**The Main Agent**
The main agent is the orchestrator. It reads the user's goal, creates a plan (an Artifact), breaks the work into tasks, and assigns them. It does not stop working when it spawns sub-agents — it continues with its own tasks and periodically polls sub-agents for status reports.

**Sub-Agents**
Sub-agents are worker agents spawned by the main agent for specialized tasks. Each sub-agent:
- Has its own model (user-configured or auto-assigned by routing logic)
- Has its own `.capy.md` file containing: system prompt, tools, current goal, memory context, and task list
- Has read/write access to the shared context sync bus
- Reports back to the main agent on completion, failure, or when blocked

**Specialization Profiles**
The main agent can spawn agents with built-in specialization roles:
- `@frontend` — UI/UX, React, CSS, accessibility
- `@backend` — APIs, databases, business logic, auth
- `@database` — schema design, migrations, query optimization
- `@testing` — unit tests, integration tests, E2E tests
- `@devops` — CI/CD, Docker, deployment, environment config
- `@security` — code review for vulnerabilities, /cyber runs
- `@docs` — documentation, README, ADRs, changelogs
- `@researcher` — web search, docs lookup, API exploration

Custom roles can be defined in `~/.capybara/agents/`.

**Addressing Agents**
Users can type `@frontend fix the navbar spacing` in the input and ONLY the frontend agent will receive and respond to that message. Other agents see it as a notification but do not respond.

**Context Sync Protocol**
When any agent writes, deletes, or moves a file, that change is:
1. Written to the shared in-memory change bus (EventEmitter)
2. Broadcast to all active agents as a lightweight diff notification: `{ agent: 'backend', action: 'write', path: 'src/api/auth.ts', summary: 'Added JWT refresh endpoint' }`
3. Stored in LanceDB with the full change context
4. Displayed in the TUI as a subtle sync notification, not a disruptive alert

No agent needs to re-read the whole codebase when a sibling agent makes a change. They receive the summary and their LanceDB context is updated.

### 4.5 Memory Architecture

**Two-layer memory:**

Layer 1 — Human-readable Markdown (`.capybara/memory/`)
```
~/.capybara/
  memory/
    codebase.md          ← architecture overview, tech stack, patterns
    decisions.md         ← ADRs, why things were built a certain way
    agents/
      frontend.md        ← frontend agent's working memory
      backend.md         ← backend agent's working memory
      [role].md          ← one file per active agent role
    user.md              ← what Capy knows about the user (writing style, preferences)
    sessions/
      2026-04-13.md      ← session log (human-readable)
```

Layer 2 — LanceDB Vector Store (`.capybara/db/` or `~/.capybara/db/`)
- Full codebase indexed on first run (chunked by file, function, class)
- Updated incrementally on every file change
- Supports hybrid search: semantic (vector) + keyword (full-text) + SQL filter
- Each agent queries the vector store before starting any task to pull relevant context

**Memory Graph**
The memory graph is not a visual graph — it is a structured index of relationships:
- File A imports File B → edge stored
- Function X calls Function Y → edge stored
- Agent frontend modified File Z, agent backend depends on it → edge stored
This graph is used to answer questions like "what would break if we change this file?" before making changes.

### 4.6 Smart Model Routing

When a user has multiple models configured and gives Capy a complex task, Capy's routing engine decides which model handles which sub-task based on:

| Signal | Weight |
|---|---|
| Task type (UI/frontend, API design, testing, writing) | High |
| Model's known strengths (Kimi k2-s → beautiful UI, GPT-5 Codex → long tasks, Claude Opus → complex reasoning) | High |
| Model's current API credit status (via pre-flight check) | Critical |
| Task token budget estimate | Medium |
| User's explicit model preferences in config | Override |

**Auto-Failover**
If a model's API key runs out of credits or returns a non-retryable error mid-task:
1. Capy immediately detects the failure
2. Picks the next best available model for that task type
3. Reconstructs full context (the failing model's last message + tool results)
4. Hands off to the new model seamlessly
5. Notifies the user: `⚡ claude-opus-4-6 rate limited → routing to gemini-3.1-pro`

### 4.7 Execution Standards

Every agent — main or sub — follows this execution protocol without exception:

**Before Starting Any Task:**
1. Read `.capybara/memory/codebase.md` for architecture context
2. Query LanceDB for relevant code chunks related to the task
3. Read any files directly relevant to the task
4. Create an Artifact (a planning document in `.capybara/artifacts/[task-name]-[timestamp].md`)

**The Artifact Format:**
```markdown
# Task: [Name]
**Agent:** [role]  **Model:** [model-name]  **Started:** [timestamp]

## Goal
[Clear statement of what this task achieves]

## Architecture Notes
[How this fits into the larger codebase]

## Plan
- [ ] Step 1: ...
- [ ] Step 2: ...
- [ ] Step 3: ...

## Implementation Notes
[Running notes as work progresses]

## Completion Criteria
[How to know this task is done and working]
```

**During Implementation:**
- Check off each step as it is completed
- Document all decisions in the Artifact
- Never move to the next step until the current one is verified working
- Run tests after any logic change
- Run the relevant tool (linter, type checker) after any code change

**After Completing a Task:**
- Update `codebase.md` with any architectural changes
- Update LanceDB with new/modified files
- Report to main agent: `✅ Task complete: [summary]`

### 4.8 Toolset

Every agent has access to this core toolset. All tool calls are visible in the TUI.

**File System Tools:**
- `read_file(path)` — reads file content with line numbers
- `write_file(path, content)` — writes or overwrites a file (requires permission)
- `edit_file(path, old_str, new_str)` — surgical edit, requires permission
- `delete_file(path)` — deletes a file (requires permission, logged)
- `move_file(src, dest)` — moves or renames a file (requires permission)
- `list_directory(path, recursive?)` — lists files and dirs
- `search_files(pattern, directory?)` — glob/regex search across files
- `grep_code(query, directory?)` — text search in file contents

**Terminal Tools:**
- `run_command(command, cwd?)` — runs a shell command in E2B sandbox, streams output
- `run_background(command, label)` — runs a command in the background, reports when done
- `read_process_output(label)` — reads output from a background process

**Memory Tools:**
- `query_memory(query)` — semantic search of the vector store
- `update_memory(content, file?)` — writes to an agent's memory file
- `create_artifact(name, content)` — creates a planning artifact

**Web Tools (if enabled):**
- `web_search(query)` — searches the web (via configured search provider)
- `fetch_url(url)` — fetches a URL and returns content

**Code Tools:**
- `run_tests(pattern?)` — runs tests matching pattern
- `run_linter(path?)` — runs the project's configured linter
- `run_type_check()` — runs the project's type checker

**Agent Tools (Main agent only):**
- `spawn_agent(role, model, goal, context)` — spawns a sub-agent
- `message_agent(role, message)` — sends a message to a specific sub-agent
- `list_agents()` — lists all active agents and their current status
- `terminate_agent(role)` — terminates a sub-agent

### 4.9 Permission System

Default mode: **Ask every time** (safest).

When an agent wants to perform any of the following, a permission dialog appears in the TUI:

| Action | Permission Level |
|---|---|
| `read_file` | Auto-approved (reads only) |
| `list_directory` | Auto-approved |
| `query_memory` | Auto-approved |
| `web_search` | Auto-approved |
| `write_file` (new file) | Requires approval |
| `write_file` (overwrite) | Requires approval + shows diff |
| `edit_file` | Requires approval + shows diff |
| `delete_file` | Requires approval + red warning |
| `run_command` | Requires approval + shows full command |
| `run_background` | Requires approval |
| `spawn_agent` | Requires approval (shows agent config) |
| `update_memory` | Requires approval |

**Bypass modes:**
- `capy --yolo` — all permissions auto-approved, user is warned at startup
- Users can configure per-tool auto-approval in `~/.capybara/config.ts`

### 4.10 Session Logging

Every session produces a full audit trail stored at `~/.capybara/logs/session-[timestamp].json`:
```json
{
  "session_id": "ses_1744563201",
  "started_at": "2026-04-13T08:00:01Z",
  "project": "/Users/josiah/my-app",
  "model_primary": "claude-sonnet-4-6",
  "events": [
    { "ts": "...", "type": "user_message", "content": "..." },
    { "ts": "...", "type": "tool_call", "tool": "read_file", "args": {...}, "result": "..." },
    { "ts": "...", "type": "agent_spawned", "role": "frontend", "model": "kimi-k2-s" },
    ...
  ],
  "files_modified": ["src/components/Navbar.tsx", "src/api/auth.ts"],
  "tokens_used": { "input": 45200, "output": 12800 }
}
```

Users can run `/export-log` at any time to generate a clean markdown report:
```
~/.capybara/logs/session-[timestamp]-report.md
```

The report includes a timeline, all decisions made, all files changed, all commands run, and a summary of what was accomplished.

### 4.11 Theme Engine

Full theme system built on `@inkjs/ui`'s `ThemeProvider` + `extendTheme`.

**Built-in presets:**
- **Capy Gold** (default) — warm dark background with golden amber accents, like a golden retriever's coat
- **Midnight** — pure black background, cold blue accents
- **Hacker Green** — classic dark-green-on-black terminal aesthetic
- **Snow** — light mode, cream background, charcoal text
- **Obsidian** — deep purple-black with violet accents
- **Ember** — dark charcoal with warm red-orange accents

**Theme properties (all overrideable):**
- Background colors (primary, secondary, tertiary, elevated)
- Accent colors (primary, bright, muted)
- Text colors (primary, secondary, muted, code)
- Status colors (success, error, warning, info)
- Border style (single, double, round, none)
- Layout density (compact, normal, spacious)
- Font style (monospace weight, bold weight)
- Spinner style (dots, line, arc, bounce)
- Timestamp visibility (on/off)

**Agent-generated themes:**
The main agent can propose a custom theme (via `update_config(theme, {...})`) which triggers a permission dialog. If approved, Capy writes the theme to config and performs a live hot-reload without restarting. The user sees the new theme applied in real time.

### 4.12 Slash Commands (Full List)

| Command | Description |
|---|---|
| `/plan` | Toggle plan mode (on by default). Agent always creates artifact before implementing |
| `/btw [message]` | Tell the agent something without interrupting its current work |
| `/debug [context?]` | Enter debug mode. Agent focuses on diagnosing and fixing a specific issue |
| `/codereview` | Full codebase review using the best available model. Returns a structured report |
| `/test-run [pattern?]` | Run tests. Agent reads output, diagnoses failures, and fixes them |
| `/cyber` | Runs exploit/security analysis in E2B sandbox against current codebase |
| `/commit [message?]` | Stage all changes and create a git commit (agent writes message if not provided) |
| `/diff` | Show a git diff of all changes made in this session |
| `/undo` | Revert the last file change made by any agent |
| `/checkpoint` | Save a named snapshot of the current codebase state |
| `/restore [name]` | Restore a named checkpoint |
| `/export-log` | Export current session as a markdown report |
| `/model [name]` | Switch the main agent's model mid-session |
| `/agents` | Show all active agents and their current status/task |
| `/kill [@agent]` | Terminate a specific sub-agent |
| `/pet` | Open the pet hatching interface |
| `/theme [name?]` | Switch themes or open theme editor |
| `/config` | Open the config editor |
| `/memory` | View the memory dashboard (agent files + vector store stats) |
| `/tools` | List all available tools, their descriptions, and status |
| `/mcp` | List all connected MCP servers and their available tools |
| `/plugins` | List all loaded plugins |
| `/help` | Show command reference |
| `/clear` | Clear the chat panel (does not lose context) |
| `/reset` | Full session reset (new context, agents terminated) |
| `/cost` | Show current session token usage and estimated cost |
| `/voice [on/off]` | Toggle voice input (if microphone permission granted) |

### 4.13 Inter-Agent Communication

**Hybrid mode (default):** User can toggle agent chatter on/off with `Tab` key or by setting `show_agent_chat: true/false` in config.

When chatter is ON, a dedicated panel in the TUI shows the live agent communication feed:
```
[backend → main]   ✅ Auth middleware complete. JWT refresh working.
[main → frontend]  Start implementing the protected route wrapper.
[frontend → main]  Blocked: need the auth hook interface. Which file?
[main → frontend]  See src/hooks/useAuth.ts — I just wrote it.
[frontend]         Reading useAuth.ts... building ProtectedRoute...
```

When chatter is OFF, only final outputs and status updates are shown. The feed is still logged.

### 4.14 Onboarding Flow

When `capy` is launched for the first time in any directory:

1. **Trust prompt** (VS Code style):
```
┌──────────────────────────────────────────────────────────────────┐
│  🐾 Capy — Trust this folder?                                    │
│                                                                  │
│  /Users/josiah/projects/my-app                                   │
│                                                                  │
│  Capy will read files in this folder to build context.           │
│  Only trust folders you own and understand.                      │
│                                                                  │
│  [ Yes, I trust this folder ]    [ No, cancel ]                  │
└──────────────────────────────────────────────────────────────────┘
```

2. If trust granted → Capy checks `~/.capybara/.env` for API keys
3. If no keys found → API key setup prompt (input field, masked, saved to `~/.capybara/.env`)
4. Capy auto-detects the project type (reads `package.json`, `pyproject.toml`, `Cargo.toml`, etc.)
5. Capy generates a brief `codebase.md` from the project structure
6. Capy is ready. Welcome message shown with the user's active pet.

### 4.15 MCP (Model Context Protocol)

Capy is an MCP client. It can connect to any MCP server.

**Where MCPs are configured:** `~/.capybara/mcps.json`
```json
{
  "servers": [
    { "name": "github", "url": "https://github.mcp.server/sse", "auth": "env:GITHUB_TOKEN" },
    { "name": "postgres", "command": "npx @modelcontextprotocol/server-postgres", "env": {...} }
  ]
}
```

**How MCPs are loaded:** Lazy — Capy does NOT load all MCPs on startup. It only connects to an MCP server when an agent needs a tool from it. This keeps startup fast and context clean.

**How agents use MCPs:** The tool is injected into the agent's tool set at call time. The agent sees it as a normal tool with a description.

### 4.16 Plugin System

Plugins extend Capy's capabilities beyond what MCP servers can provide. A plugin is a Node.js module that exports:
```typescript
export interface CapyPlugin {
  name: string;
  version: string;
  tools?: CapyTool[];               // custom tools
  commands?: CapySlashCommand[];    // custom slash commands
  agentHooks?: CapyAgentHook[];     // intercept agent lifecycle events
  themePresets?: CapyTheme[];       // custom themes
}
```

**Where plugins live:** `~/.capybara/plugins/[plugin-name]/index.js`
**How plugins are loaded:** Lazy — same as MCPs, only loaded when needed.
**Official plugins (planned):** `capy-plugin-git`, `capy-plugin-docker`, `capy-plugin-postgres`, `capy-plugin-firebase`

### 4.17 The /cyber Command

When the user runs `/cyber`:
1. Capy spawns a security sub-agent with a specialized security system prompt
2. The agent analyzes the codebase for attack surface
3. All exploit execution happens in an **E2B sandbox** (isolated cloud VM)
4. The agent runs security checks: dependency audit, SAST scan, known exploit patterns, injection vulnerabilities, auth bypass attempts, privilege escalation paths
5. All findings are compiled into a security report artifact
6. The agent proposes fixes with full diffs
7. **User must explicitly approve** each fix before it is applied to the actual codebase
8. Nothing from the /cyber run touches the host machine or the real codebase until approved

### 4.18 E2B Sandbox Integration

All terminal command execution (`run_command`, `/cyber`) goes through E2B.

```typescript
// Pattern used throughout Capy
const sandbox = await Sandbox.create({ 
  apiKey: process.env.E2B_API_KEY,
  template: 'base' // or custom template
});

// Commands stream output back to TUI in real time
const execution = await sandbox.commands.run(command, {
  onStdout: (data) => broadcastToTUI('stdout', data),
  onStderr: (data) => broadcastToTUI('stderr', data),
});

await sandbox.close();
```

The user's host machine never runs AI-generated commands directly. E2B provides the execution environment.

---

## 5. The Pet System (Summary)

See `05_PET_SYSTEM.md` for full specification.

20 unique pets, 5 rarity tiers. Each pet has a soul — a `.md` file containing its personality system prompt, its memory of the user, and its comment style. Pets observe what the user and agents are doing and occasionally comment via thought bubbles next to the input.

**Tiers:** Common → Uncommon → Rare → Epic → Legendary (Capybara)

Pets are hatched via `/pet` — the user enters a command, sees a hatching animation, and their pet appears based on a weighted random draw. Pets learn from the user over time and their comments become increasingly personalized.

---

## 6. Competitive Differentiation

| Feature | Claude Code | Cursor | GitHub Copilot | Capy |
|---|---|---|---|---|
| Multi-agent parallel execution | ❌ | ❌ | ❌ | ✅ |
| Local vector memory (codebase RAG) | Limited | ✅ | Limited | ✅ |
| Support for Ollama/local models | ❌ | ✅ | ❌ | ✅ |
| Provider failover | ❌ | ❌ | ❌ | ✅ |
| E2B sandboxed execution | ❌ | ❌ | ❌ | ✅ |
| /cyber security mode | ❌ | ❌ | ❌ | ✅ |
| Pet companion system | ❌ | ❌ | ❌ | ✅ |
| Full theme engine | Limited | Limited | ❌ | ✅ |
| MCP client | ✅ | Limited | ❌ | ✅ |
| Plugin system | Limited | ✅ | ✅ | ✅ |
| Open source (Apache-2.0) | ✅ | ❌ | ❌ | ✅ |
| Pure terminal (no IDE) | ✅ | ❌ | ❌ | ✅ |
| Session export / audit trail | ❌ | ❌ | ❌ | ✅ |

---

## 7. Distribution

### Install Methods

**Method 1: npm global install (recommended)**
```bash
npm install -g capy-harness
capy
```

**Method 2: One-command install script**
```bash
# macOS / Linux
curl -fsSL https://getcapy.dev/install.sh | bash

# Windows PowerShell
irm https://getcapy.dev/install.ps1 | iex
```

**Method 3: npx (no install)**
```bash
npx capy-harness
```

### Post-install Setup
After install, the user runs `capy` for the first time. The onboarding flow handles everything else. No config file to edit manually before first use.

---

## 8. The North Star Metric

**Capy is winning when:** A developer opens their project directory, types `capy`, gives it a complex multi-file feature request, goes and gets coffee, and comes back to find a pull-ready implementation with tests passing, docs updated, and their pet has left three comments about their commit message style.

That is the target. Build toward it, always.
