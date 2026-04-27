# CAPY — Slash Commands Specification
## Every / Command: Behavior, Args, Edge Cases
**Version:** 1.0.0-alpha

---

## Command Registry Pattern

```typescript
// src/commands/index.ts
export interface CapyCommand {
  name: string;               // e.g. 'codereview'
  trigger: string;            // e.g. '/codereview'
  aliases?: string[];         // e.g. ['/cr']
  description: string;        // shown in autocomplete + /help
  args?: CommandArg[];        // optional arguments
  requiresActiveProject: boolean;
  requiresAgent: boolean;
  execute: (args: ParsedArgs, context: CommandContext) => Promise<void>;
}

export interface CommandContext {
  mainAgent: Agent;
  agentRegistry: AgentRegistry;
  sessionLogger: SessionLogger;
  themeManager: ThemeManager;
  petEngine: PetEngine;
  broadcast: (event: TUIEvent) => void;
}
```

---

## Full Command Reference

---

### /btw

**Usage:** `/btw [message]`
**Description:** Tell the agent something without stopping its current work. A background note injected into context on its next turn.

**Behavior:**
- If agent is NOT currently running: message is prepended to the next user message as `[Note: ...]`
- If agent IS running: message is queued and injected at the start of the agent's next turn
- Does NOT interrupt mid-stream output
- Shown in chat as a subtle dim line: `  ↗ btw: [message]`

**Example:**
```
❯ /btw the client wants the auth to use refresh tokens, not session cookies
  ↗ btw: the client wants the auth to use refresh tokens, not session cookies
```

---

### /plan

**Usage:** `/plan` or `/plan off`
**Description:** Toggle planning mode. When ON (default), the agent must create an Artifact before implementing anything with more than 3 steps.

**Behavior:**
- `/plan` → toggles (shows current state)
- `/plan on` → enables (default)
- `/plan off` → disables (agent implements directly without artifact)
- State persists for the session only
- Status shown in StatusBar: `plan: on` or `plan: off`

**When plan mode is ON, the system prompt enforces:**
> "Before implementing, you MUST create an artifact with create_artifact tool. 
> Write your plan, steps, and architecture notes first. Then implement following that plan."

---

### /debug

**Usage:** `/debug` or `/debug [context]`
**Description:** Enter debug mode. Agent shifts focus to diagnosing and fixing a specific issue.

**Behavior:**
- Injects a debug-focused system prompt addition:
  > "You are in DEBUG MODE. Do not write new features. 
  > DIAGNOSE FIRST: read relevant files, check error messages, trace the execution path.
  > State your hypothesis before making any changes.
  > Make one change at a time. Verify it before the next change.
  > If context is given, focus on that specific issue."
- If `[context]` is provided, it is injected as the known symptom
- Debug mode shown in HeaderBar: `⚠ DEBUG MODE`
- `/debug off` returns to normal mode

**Example:**
```
❯ /debug the login endpoint is returning 500 on valid credentials
```

---

### /codereview

**Usage:** `/codereview` or `/codereview [path]`
**Description:** Run a comprehensive code review using the best available model. Returns a structured report.

**Behavior:**
1. Routes to `claude-opus-4-6` if available, else best available model
2. If `[path]` given: reviews only that file or directory
3. If no path: reviews all files changed this session, or if no changes, the full `src/` directory
4. Agent reads all relevant files, then produces a structured report
5. Report is both shown in chat AND saved as `.capybara/artifacts/codereview-[ts].md`
6. Shows loading indicator while running (can take 30-90 seconds for large codebases)

**Report Format:**
```markdown
# Code Review Report
**Date:** [ts] | **Model:** [model] | **Scope:** [path]

## Summary
[2-3 sentence overview]

## Critical Issues
[issues that must be fixed before shipping]

## Warnings
[issues that should be addressed]

## Suggestions
[nice-to-have improvements]

## Strengths
[what's done well — always include this]

## Security Notes
[any security observations]
```

---

### /test-run

**Usage:** `/test-run` or `/test-run [pattern]`
**Description:** Run the test suite. Agent reads results, diagnoses failures, proposes fixes.

**Behavior:**
1. Detects test runner from `package.json` scripts (vitest, jest, mocha, pytest, etc.)
2. Runs: `[test command] [pattern]` in E2B sandbox
3. Streams output to TUI
4. If all pass: `✓ [N] tests passed`
5. If failures:
   - Agent reads the failure output
   - Identifies root cause
   - Proposes fixes with full diffs
   - User approves each fix
   - Re-runs tests after fixes
6. Max 3 fix-and-rerun cycles (prevents infinite loops)

**Edge cases:**
- No test command found: shows warning, asks user to configure
- Tests time out (>120s): kills process, shows partial output

---

### /cyber

**Usage:** `/cyber`
**Description:** Run security analysis on the codebase in an E2B sandbox. Real exploit attempts. Findings require user approval before applying fixes.

**Behavior:**
1. Requires `E2B_API_KEY` — errors clearly if missing
2. Spawns security sub-agent (claude-opus-4-6 or best available)
3. Syncs project to E2B sandbox
4. Runs analysis phases (shown as progress in TUI):
   - `[1/6] Scanning dependencies for known CVEs...`
   - `[2/6] Checking for hardcoded secrets...`
   - `[3/6] Analyzing authentication logic...`
   - `[4/6] Testing input validation...`
   - `[5/6] Checking security headers...`
   - `[6/6] Reviewing authorization logic...`
5. Produces findings report sorted by severity: Critical → High → Medium → Low
6. For each finding with a fix: shows the fix diff, requires approval before applying
7. Nothing touches the real codebase until user approves

**Output format:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  🔒 Security Analysis Report                                            │
├─────────────────────────────────────────────────────────────────────────┤
│  CRITICAL (1)                                                           │
│  ● SQL injection in src/api/search.ts:47                               │
│    User input is concatenated directly into SQL query                   │
│                                                                         │
│  HIGH (2)                                                               │
│  ● Hardcoded JWT secret in src/config/auth.ts:12                       │
│  ● Missing rate limiting on /api/auth/login                             │
│                                                                         │
│  MEDIUM (3)                                                             │
│  ...                                                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

### /commit

**Usage:** `/commit` or `/commit [message]`
**Description:** Stage all changes and create a git commit. Agent writes the message if not provided.

**Behavior:**
1. Shows permission dialog: `run git add . && git commit -m "[message]"`
2. If no `[message]` given, agent generates one from session context:
   - Reads `git diff --cached` to see what's staged
   - Writes a message in the style learned from the user (from pet soul file)
   - Shows proposed message, user can edit or accept
3. Runs in E2B sandbox, then applies to local repo
4. Shows result: `✓ Committed: [short hash] [message]`

**Generated message style:**
- Lowercase
- Present tense
- No period
- Imperative mood
- Under 72 characters
- Examples: `add rate limiter to api endpoints`, `fix auth token refresh logic`

---

### /diff

**Usage:** `/diff`
**Description:** Show all changes made in this session.

**Behavior:**
- Runs `git diff` (unstaged) + `git diff --cached` (staged)
- If no git repo: shows files written/edited this session from session logger
- Output is formatted with green `+` and red `-` lines
- Shown in a scrollable section in the chat panel

---

### /undo

**Usage:** `/undo`
**Description:** Revert the last file change made by any agent.

**Behavior:**
1. Reads session log to find the last `write_file`, `edit_file`, or `delete_file` event
2. Shows what will be reverted: `Undo: write_file src/middleware/rate-limit.ts at 09:23:41`
3. Permission dialog: `[ Y ] Confirm undo   [ N ] Cancel`
4. If write/edit: restores previous content (saved in session log before overwrite)
5. If delete: restores from session log backup
6. Shows: `✓ Reverted: src/middleware/rate-limit.ts`
7. Can be called multiple times to step back further

**Important:** Session logger must save the previous content before every write/edit/delete. This is not git-based — it is Capy's own undo stack.

---

### /checkpoint

**Usage:** `/checkpoint` or `/checkpoint [name]`
**Description:** Save a named snapshot of the current state.

**Behavior:**
- If git repo: runs `git stash push -m "capy-checkpoint-[name]-[ts]"`
- If no git: creates a `.capybara/checkpoints/[name]-[ts]/` directory with copies of all modified files
- If no name given: auto-generates `checkpoint-[ts]`
- Shows: `✓ Checkpoint saved: [name]`
- List checkpoints with `/checkpoint list`

---

### /restore

**Usage:** `/restore [name]`
**Description:** Restore a named checkpoint.

**Behavior:**
- If git: runs `git stash pop stash^{/capy-checkpoint-[name]}`
- If no git: copies files back from checkpoint directory
- Shows diff of what changed
- Permission dialog before applying

---

### /export-log

**Usage:** `/export-log`
**Description:** Export the current session as a clean markdown report.

**Behavior:**
1. Generates report from session log (see `06_BACKEND_INFRA.md` Section 4.2)
2. Saves to `~/.capybara/logs/session-[ts]-report.md`
3. Shows path: `✓ Report exported: ~/.capybara/logs/session-[ts]-report.md`
4. Offers to open in system default markdown viewer if available

---

### /model

**Usage:** `/model` or `/model [name]`
**Description:** Switch the main agent's model.

**Behavior:**
- `/model` → shows current model + lists all configured models with their API key status
- `/model claude-opus-4-6` → switches immediately, shown in HeaderBar and StatusBar
- Takes effect on the NEXT message (current stream is not interrupted)
- Validates the model exists and has an API key before switching
- If model not found: shows available options

**Output for `/model`:**
```
Current model: claude-sonnet-4-6

Available models:
✓ claude-sonnet-4-6     (Anthropic — key set)
✓ claude-opus-4-6       (Anthropic — key set)
✓ gpt-4o               (OpenAI — key set)
✗ gemini-3.1-pro       (Google — key not set)
✓ ollama/llama4        (Ollama — running)
```

---

### /agents

**Usage:** `/agents`
**Description:** Show all active agents and their current status.

**Output:**
```
Active Agents (3)

  ◉ main         claude-sonnet-4-6   working   Planning navbar implementation
  ● frontend     kimi-k2-s           working   Building NavBar component
  ● testing      claude-sonnet-4-6   idle      Waiting for frontend to complete

Token Usage This Session:
  main:      ↑ 12,400  ↓ 3,200
  frontend:  ↑ 8,100   ↓ 2,900
  testing:   ↑ 1,200   ↓ 400
  Total:     ↑ 21,700  ↓ 6,500  ≈ $0.042
```

---

### /kill

**Usage:** `/kill` or `/kill @[agent]`
**Description:** Terminate a sub-agent.

**Behavior:**
- `/kill` → shows list of active sub-agents to select from
- `/kill @frontend` → terminates the frontend agent
- Permission dialog: `Terminate @frontend? Its current task will be abandoned. [Y/N]`
- After termination: agent status set to `done`, removed from active count in StatusBar
- Main agent is notified: `[system] @frontend was terminated by user`
- Cannot kill the main agent (use `/reset` instead)

---

### /pet

**Usage:** `/pet` or `/pet [subcommand]`
**Description:** Pet management commands.

**Subcommands:**
- `/pet` or `/pet hatch` → hatch a new egg (if no pet, or to get another)
- `/pet switch` → show all unlocked pets, select active
- `/pet rename [name]` → rename active pet
- `/pet info` → show active pet's soul file summary
- `/pet off` → hide pet from TUI (pet still saves memory)
- `/pet on` → show pet again
- `/pet comment` → trigger a comment right now (for testing)

---

### /theme

**Usage:** `/theme` or `/theme [name]`
**Description:** Switch themes or view current theme.

**Behavior:**
- `/theme` → shows current theme + lists all available themes
- `/theme midnight` → switches immediately, live update
- `/theme edit` → opens interactive theme editor (arrow keys to select a color, Enter to edit)
- Available themes: capy-gold, midnight, hacker-green, snow, obsidian, ember, + any custom themes in `~/.capybara/themes/`

---

### /config

**Usage:** `/config`
**Description:** Show and edit current configuration.

**Behavior:**
- Shows current config values in a readable format
- Highlights values that differ from defaults
- For editing: redirects user to `~/.capybara/config.ts` with the path shown
- Shows which config file has which settings (global vs project)

---

### /memory

**Usage:** `/memory`
**Description:** View memory status.

**Output:**
```
Memory Status

Vector Store (LanceDB)
  Location: ~/.capybara/db/
  Files indexed: 47
  Code chunks: 1,204
  Last indexed: 2 minutes ago

Agent Memory Files
  ~/.capybara/agents/main.md         (modified: today)
  ~/.capybara/agents/frontend.md     (modified: today)
  .capybara/memory/codebase.md       (modified: 5 min ago)
  .capybara/memory/decisions.md      (modified: 1 hour ago)

Pet Memory
  ~/.capybara/pets/capybara-soul.md  (sessions: 47, comments: 23)
```

---

### /tools

**Usage:** `/tools`
**Description:** List all available tools.

**Output:**
```
Core Tools (12)
  read_file           Read file contents with line numbers
  write_file          Write content to a file [needs permission]
  edit_file           Targeted string replacement in file [needs permission]
  delete_file         Delete a file [needs permission]
  move_file           Move or rename a file [needs permission]
  list_directory      List files and directories
  search_files        Glob pattern file search
  grep_code           Text search in file contents
  run_command         Execute shell command in sandbox [needs permission]
  run_background      Long-running background command [needs permission]
  query_memory        Semantic search of codebase memory
  web_search          Search the web

MCP Tools (3 servers connected)
  github: search_repos, create_issue, list_prs
  ...

Plugin Tools (1 plugin)
  capy-plugin-git: git_log, git_blame
```

---

### /mcp

**Usage:** `/mcp`
**Description:** Show MCP server status.

**Output:**
```
MCP Servers

✓ github          Connected    14 tools available
✗ postgres        Error        Connection refused (check env vars)
○ slack           Not loaded   (will load on demand)

Config: ~/.capybara/mcps.json
```

---

### /plugins

**Usage:** `/plugins`
**Description:** Show loaded plugins.

**Output:**
```
Loaded Plugins (2)

capy-plugin-git v1.2.0
  Tools: git_log, git_blame, git_history
  Commands: /log, /blame

capy-plugin-docker v0.4.0
  Tools: docker_build, docker_run, docker_logs
  Commands: /docker

Plugins directory: ~/.capybara/plugins/
```

---

### /cost

**Usage:** `/cost`
**Description:** Show session cost breakdown.

**Output:**
```
Session Cost Estimate

Model                Input Tokens    Output Tokens    Est. Cost
claude-sonnet-4-6    21,400          5,200            $0.038
kimi-k2-s            8,100           2,900            $0.009
claude-haiku-4-5     800             120              $0.001
──────────────────────────────────────────────────────────────
Total                30,300          8,220            $0.048

Note: Estimates based on public pricing. Actual cost may vary.
Session duration: 47 minutes
```

---

### /voice

**Usage:** `/voice` or `/voice on` or `/voice off`
**Description:** Toggle voice input (requires microphone permission).

**Behavior:**
- Uses Web Speech API or platform speech-to-text
- When active: shows microphone indicator `🎤 listening...` in input area
- Speech is transcribed to text in the input field
- User reviews text then presses Enter to send
- Falls back gracefully if not available: "Voice input not available on this platform"

---

### /help

**Usage:** `/help` or `/help [command]`
**Description:** Show command reference.

**Behavior:**
- `/help` → shows full command table (compact, 1 line per command)
- `/help codereview` → shows detailed help for that specific command
- Always available, even before any API keys are set

---

### /clear

**Usage:** `/clear`
**Description:** Clear the visible chat output. Context and memory are preserved.

**Behavior:**
- Removes all rendered messages from the ChatPanel
- The agent's message history is NOT cleared — it still has context
- Session log is NOT cleared — events are still logged
- Shows: `Chat cleared. Agent memory intact.`

---

### /reset

**Usage:** `/reset`
**Description:** Full session reset.

**Behavior:**
1. Confirmation: `Reset Capy? All active agents will be terminated and history cleared. [Y/N]`
2. Terminates all sub-agents (with `report_to_main` calls cancelled)
3. Closes and reopens E2B sandbox
4. Clears message history for all agents
5. Resets token counters
6. Re-runs context initialization (reads codebase.md fresh)
7. Shows welcome state again

**Does NOT reset:**
- LanceDB vector store (memory persists)
- `.capy.md` files (agent memory persists)
- Pet soul files
- Config
- Session log (new events are added to existing log)
