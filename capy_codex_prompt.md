# CAPYBARA — CODEX BUILD PROMPTS

## Three Execution Prompts for Codex

---

# ═══════════════════════════════════════════════════

# PROMPT 1: TUI REDESIGN — CLAUDE CODE UI CLONE + BRANDING + NEW FEATURES

# ═══════════════════════════════════════════════════

````
You are a senior TypeScript engineer and UI/UX designer working on CAPYBARA — an agentic coding harness built on Node.js v24, Ink v5, React 18, and the Vercel AI SDK. Your job is to completely overhaul the TUI (terminal UI) of this project and add three new feature systems: a Codex subscription integration, an agent skills system, and a frontend beauty layer that makes agents write jaw-dropping UI code.

This is a full execution prompt. Read every section. Do not skip. Do not start coding until you have read everything.

---

## STEP 0: UNDERSTAND THE CODEBASE

Before writing a single line, do the following in order:

1. Read `src/ui/App.tsx` — understand the root layout
2. Read `src/ui/panels/ChatPanel.tsx`, `HeaderBar.tsx`, `StatusBar.tsx`, `InputArea.tsx`
3. Read `src/ui/themes/presets/capy-gold.ts`
4. Read `src/ui/constants/borders.ts` if it exists — if not, you will create it
5. Read `CAPY_CODEX_DESIGN_SYSTEM.md` in full
6. Read `capy-design-additions.md` in full
7. Now open the `claude-code/` folder. This is a cloned copy of the Claude Code open-source repository. Spend time reading through it:
   - Find their main TUI entry point and UI component tree
   - Find their theme/color system
   - Find their input component, message renderer, and tool call display
   - Find their pet/companion system if it exists
   - Find their slash command system
   - Find their header and status bar implementations
   - Find their keybinding / hotkey handler
   - Note their architecture patterns — what they abstract, how they compose components
8. Take note of EVERYTHING useful from `claude-code/`. You will be borrowing heavily from this.

---

## STEP 1: RENAME THE APP

The terminal app is now called CAPYBARA. Not Capy. Not capy. CAPYBARA.

- CLI command: `capybara` (keep `capy` as an alias for backward compat)
- Display name everywhere in the UI: `CAPYBARA`
- Package name in package.json: `capybara-harness`
- Config home: `~/.capybara/` (create migration path from `~/.capy/` if it exists)
- Update ALL references to "capy" in display strings, help text, and welcome messages

---

## STEP 2: COPY CLAUDE CODE'S UI — WITH CAPYBARA BRANDING

You are going to copy the visual structure and interaction patterns of Claude Code's TUI, but with these mandatory differences so we don't infringe:

### 2.1 Color System
Replace ALL of Claude Code's colors with CAPYBARA's golden-amber palette from `capy-gold.ts`:
- Background: `#201d1d` (warm near-black — NOT Claude Code's pure dark)
- Primary accent: `#e8a020` (golden amber — our identity, replaces Claude Code's purple/orange)
- Success: `#30d158`
- Error: `#ff3b30`
- Blue: `#007aff`
- Text: `#fdfcfc`
- Secondary text: `#9a9898`
- Muted: `#6e6e73`

### 2.2 Logo & Name
- Replace Claude Code's ASCII logo with CAPYBARA's block-letter logo (from `capy-design-additions.md`, Section 1.1)
- The logo uses a left-to-right amber gradient: `#a06c10` → `#c8890e` → `#e8a020` → `#f5b840` → `#e8a020`
- Header bar displays: `◈ CAPYBARA` — `◈` in `#f5b840`, `CAPYBARA` in `#e8a020` bold
- Sub-tagline: `the agentic coding harness · any model · any project · one harness`

### 2.3 Border & Structure
Copy Claude Code's layout structure exactly (header → scrollable chat → status bar → input area), but use CAPYBARA's border system from `capy-design-addtions.md`:
- Standard panels: `┌─┐` style, color `#4a4646`
- Active input: heavy border `┏━┓`, color `#e8a020`
- Permission dialogs: double border `╔═╗`, color `#ff3b30`
- Agent badges: rounded border `╭─╮`

### 2.4 Pet System (copy + brand)
Claude Code has a companion system. Copy that architecture but replace it with CAPYBARA's pet system:
- Pet lives in the RIGHT SIDE of the input area (split input box: left = text field, right = pet compartment, 12 chars wide)
- Pet compartment shows: ASCII face + pet name
- Pet face changes with app state: idle `(•ᴥ•)`, thinking `(oᴥo)`, working `(^ᴥ^)`, error `(×ᴥ×)`, blocked `(·ᴥ·)`, success `(★ᴥ★)`, cyber mode `(>ᴥ<)`
- Pet name always in `#e8a020`
- Default pet: Pip (Capybara, Legendary tier)

### 2.5 Action Verbs (copy + replace)
Claude Code has action verbs for tool calls. Copy that system. Replace their verbs with CAPYBARA's verbs from `capy-design-additions.md` Section 3.1:
- Examples: "manifesting", "cooking", "locking in", "speedrunning", "sigma grinding", "going goblin mode", "brainrotting", "aura farming"
- Display format: `backend is cooking...` — shows below the active tool call block

### 2.6 Slash Command System
Copy Claude Code's slash command autocomplete system completely. Then ensure these commands work:
`/help`, `/pet`, `/theme`, `/clear`, `/compact`, `/cyber`, `/codereview`, `/logo`, `/skills`, `/providers`, `/status`, `/export`

Autocomplete shows on `/` keypress. Commands display with descriptions in a floating box above the input area.

### 2.7 UI Components to Copy from `claude-code/`
For each of these, copy the implementation, then replace colors/branding:
- Message renderer (streaming support, code blocks, markdown)
- Tool call block (expandable/collapsible, args + result)
- Header bar (project name, active agents)
- Status bar (tokens, model name, session timer)
- Keybinding handler (Ctrl+C, Ctrl+T, Ctrl+P, Ctrl+K, Escape)
- Input area (multi-line support, history navigation with arrow keys)
- Spinner component
- Permission/approval dialog

### 2.8 New UI Elements to ADD (not in Claude Code)
After copying Claude Code's base, add these CAPYBARA-exclusive elements:
- **Context meter** in header bar: `ctx [████░░░░] 52%` — green/orange/red based on fill %
- **Multi-agent parallel status** strip: shows all active agents with their current task, only visible when 2+ agents are running
- **Sync pulse line**: `≈ backend wrote src/api/auth.ts → frontend notified` — auto-fades in 3 seconds
- **Agent spawn animation**: `◌ → ◔ → ◑ → ◕ → ●` frames at 150ms each, then collapses to single line
- **Session timer** in status bar: `01:23:47`, turns orange after 2 hours
- **Rotating hotkey hints** in status bar, rotating every 30 seconds

---

## STEP 3: CODEX SUBSCRIPTION INTEGRATION

Add a feature that lets users connect their OpenAI Codex subscription to CAPYBARA. The official OpenAI way to do this is via OAuth 2.0 with PKCE flow.

### 3.1 Web search required
Before building this, search the web for:
- "OpenAI OAuth PKCE flow developer documentation"
- "OpenAI platform OAuth 2.0 authorization code flow"
- "OpenAI API user authentication 2025"

Read the official documentation and implement accordingly.

### 3.2 Implementation

Create `src/integrations/codex-oauth.ts`:

```typescript
// This module handles connecting a user's OpenAI Codex subscription
// to CAPYBARA via the official OpenAI OAuth 2.0 PKCE flow.
// It opens a local server to receive the callback, stores the token
// in ~/.capybara/.env, and makes gpt-5-codex models available.
````

The flow:

1. User runs `/connect codex` or is prompted on first use of a Codex model
2. CAPYBARA opens a local HTTP server on `localhost:5173/callback`
3. CAPYBARA generates a PKCE code verifier + challenge
4. CAPYBARA launches the browser to OpenAI's authorization URL with: `client_id`, `redirect_uri`, `response_type=code`, `scope`, `code_challenge`, `code_challenge_method=S256`
5. User authorizes in browser → OpenAI redirects to localhost callback with `code`
6. CAPYBARA exchanges `code` + `code_verifier` for access token via OpenAI's token endpoint
7. Token stored in `~/.capybara/.env` as `OPENAI_ACCESS_TOKEN`
8. Local server shuts down
9. TUI shows: `✓ Codex subscription connected · gpt-5 codex models unlocked`

### 3.3 UI for OAuth flow

While waiting for OAuth callback, show in the TUI:

```
  ╭─ connecting codex subscription ──────────────────────────────────────╮
  │                                                                        │
  │  Opening browser for OpenAI authorization...                          │
  │  Waiting for callback on localhost:5173                               │
  │                                                                        │
  │  If browser didn't open, visit:                                       │
  │  https://[auth-url-here]                                              │
  │                                                                        │
  │  Press Ctrl+C to cancel                                               │
  │                                                                        │
  ╰────────────────────────────────────────────────────────────────────────╯
```

Use a spinner on the waiting line. Border color: `#007aff`.

### 3.4 Status display

After connection, status bar shows: `◈ CAPYBARA · codex ✓ · claude opus · ...`

---

## STEP 4: AGENT SKILLS SYSTEM

Agents can now load and use "skills" — reusable, pre-built capability modules that extend what an agent can do.

### 4.1 Skills Architecture

Create `src/skills/`:

```
src/skills/
├── skill.types.ts          ← CapySkill interface
├── skill-registry.ts       ← discovers, loads, and indexes skills
├── skill-loader.ts         ← injects skills into agent tool set
└── built-in/
    ├── web-search.skill.ts    ← Tavily/Brave web search
    ├── code-review.skill.ts   ← structured code quality review
    ├── ui-generator.skill.ts  ← generates beautiful UI components
    ├── api-designer.skill.ts  ← designs and scaffolds REST/GraphQL APIs
    ├── test-writer.skill.ts   ← writes comprehensive test suites
    └── db-schema.skill.ts     ← designs database schemas
```

```typescript
// skill.types.ts
export interface CapySkill {
  name: string; // "web-search"
  displayName: string; // "Web Search"
  description: string; // What this skill enables
  version: string;
  tools: CapyTool[]; // Tools injected into agents that use this skill
  systemPromptAddition?: string; // Extra system prompt context
  agentRoles?: string[]; // Which agent roles this skill applies to (empty = all)
}
```

Skills live in:

- `~/.capybara/skills/` (user's custom skills)
- `src/skills/built-in/` (shipped with CAPYBARA)

### 4.2 Skills UI

Add `/skills` command to the slash command system:

- Shows a list of all available skills with their status (enabled/disabled)
- User can toggle skills: `/skills enable web-search`, `/skills disable db-schema`
- Active skills shown in header bar as small pill badges after the agent names
- When an agent uses a skill, tool calls show the skill name: `╭─ web_search · via web-search skill ─╮`

### 4.3 Skills for frontend agents

The `@frontend` agent gets the `ui-generator` skill by default. This skill injects additional system prompt content that makes the agent produce stunning frontend code:

- It knows modern animation patterns (Framer Motion, GSAP)
- It uses design tokens instead of raw values
- It creates accessible, responsive components
- It knows Tailwind, shadcn/ui, CSS-in-JS patterns
- It produces code with thoughtful spacing, typography hierarchy, and micro-interactions
- It always considers dark mode, loading states, and empty states

---

## STEP 5: FRONTEND DESIGN EXCELLENCE SYSTEM

Add a system that makes CAPYBARA's agents dramatically better at producing beautiful frontends.

### 5.1 Create `src/agents/specializations/frontend-excellence.ts`

This module is loaded by the `@frontend` agent. It contains:

```typescript
// A curated library of frontend patterns the frontend agent must follow.
// These are injected into the frontend agent's system prompt.

export const FRONTEND_EXCELLENCE_PROMPT = `
You are CAPYBARA's frontend agent. You do not write average UI. You write stunning, production-grade interfaces.

DESIGN PRINCIPLES you always follow:
1. Every component has a loading state, an empty state, and an error state — never just the happy path
2. Colors come from design tokens, never raw hex values
3. Typography creates clear visual hierarchy: one dominant size, one supporting size, one metadata size
4. Spacing uses a consistent scale (4px base: 4, 8, 12, 16, 24, 32, 48, 64)
5. Animations are purposeful: 150–300ms for micro-interactions, easing-out for entrances, easing-in for exits
6. Borders and shadows create depth — cards feel elevated, modals feel floating
7. Interactive elements have hover, focus, active, and disabled states — all four, always
8. Every form has validation states — inline errors, success states, loading states
9. Code is accessible: ARIA labels, keyboard navigation, focus rings
10. Mobile-first: design for 375px then scale up

SPECIFIC PATTERNS you always use:
- Glassmorphism: backdrop-filter: blur(12px), semi-transparent backgrounds with border
- Micro-animations: subtle scale on button hover (1.02), smooth transitions (all 200ms ease)
- Premium shadows: layered box-shadows, not single flat shadows
- Dark mode: always use CSS variables or Tailwind dark: prefix
- Skeleton loading: always show skeleton screens, never empty boxes
`;
```

### 5.2 Create `src/skills/built-in/ui-generator.skill.ts`

This skill, when enabled, adds a `generate_ui_component` tool to the frontend agent. The tool:

1. Takes a description of the desired component
2. Thinks through: layout, states, animations, accessibility, responsiveness
3. Produces complete, self-contained component code
4. Always uses the project's existing design system if one is detected

---

## STEP 6: FIX ALL EMPTY FILES

After the above work, scan the entire `src/` directory for files that are empty or have only stub content (less than 5 lines, or just a comment saying "TODO"). For every empty file:

1. Read the file's name and path to understand its intended purpose
2. Read the `02_ARCHITECTURE.md` and `04_AGENT_SYSTEM.md` files for context on what that file should do
3. Implement a complete, working version of that file
4. Ensure it integrates correctly with files that import it

Do NOT skip files. Do NOT leave stubs. If a file is named `context-sync.ts`, it must contain working context sync logic.

---

## STEP 7: COMPONENT DESIGN, DATA FLOW, AND FAILURE MODES

For every component and module you build or modify, think through all of these before writing code:

### Component Design

- What is the single responsibility of this component?
- What props does it receive? What does it own internally as state?
- What are all the states it can be in? (loading, error, empty, populated, streaming, etc.)
- How does it behave when terminal width changes? (Always use `useStdout().columns`)

### Data Flow

- Where does data originate? (Agent output, user input, file system, API call)
- How does it flow to this component? (Props, context, event emitter, shared state)
- When data changes, what re-renders? Use Ink's `<Static>` for completed messages — only streaming content re-renders

### Failure Modes

- What happens if an API call fails? (Show error in TUI, offer retry, never crash)
- What happens if a file doesn't exist? (Graceful fallback, create it, inform user)
- What happens if the terminal is too narrow? (Minimum 60 columns, degrade gracefully below that)
- What happens if an agent's model runs out of credits? (Auto-failover to next available model, notify user)
- What happens if the Codex OAuth token expires? (Re-prompt for re-auth, don't break the session)

### Scalability

- Can this handle 10 simultaneous agents without performance degradation?
- Are completed messages in `<Static>` blocks so they don't re-render?
- Is the LanceDB query batched or debounced to avoid hammering the vector store?
- Does the context sync bus throttle broadcast events if many file changes fire simultaneously?

### Distribution

- Does this work on Windows (PowerShell), macOS (zsh/bash), and Linux?
- Does it handle paths correctly with `path.join()` and never hardcode `/` separators?
- Does it respect `process.stdout.columns` for width? (Never hardcode 80)
- Does it clean up properly on `SIGTERM`, `SIGINT`, and `process.exit()`?

---

## STEP 8: CODE QUALITY STANDARDS

Every file you write must meet all of these standards. Non-negotiable.

### DRY (Do Not Repeat Yourself)

- If a color value is used more than once, it comes from `theme.ts` — never duplicated
- If a border pattern is used more than once, it comes from `borders.ts` — never inline
- If a piece of logic runs in multiple places, it becomes a utility function
- If a UI pattern repeats, it becomes a component
- Before writing any code, check: does this logic already exist somewhere in the codebase?

### TypeScript Standards

- Strict mode. No `any`. Ever.
- All function parameters and return types are explicitly typed
- Use `interface` for object shapes, `type` for unions/intersections
- Use `const` assertions where appropriate
- Every async function has proper error handling with typed error types

### File Organization

- One responsibility per file — a file that does two things becomes two files
- Barrel `index.ts` exports for each folder
- No circular imports — use dependency injection or event emitters to break cycles
- Imports are organized: Node built-ins → external packages → internal modules

### Error Handling

- Never show raw stack traces to users — humanize all errors
- Every `try/catch` logs the full error for debugging but shows a clean message in the TUI
- Errors have recovery suggestions where possible: "API key invalid — run /providers to update"

---

## STEP 9: BUILD THE CAPYBARA SYSTEM PROMPT

The main agent and each sub-agent needs a proper system prompt. Use `09_CODEX_SYSTEM_PROMPT.md` as your reference — it contains Google Antigravity's system prompt as an architectural example.

Create `src/agents/system-prompts/`:

```
src/agents/system-prompts/
├── main-agent.ts      ← orchestrator system prompt
├── frontend.ts        ← frontend agent system prompt
├── backend.ts         ← backend agent system prompt
├── database.ts        ← database agent system prompt
├── testing.ts         ← testing agent system prompt
├── security.ts        ← security agent system prompt
├── docs.ts            ← docs agent system prompt
└── researcher.ts      ← researcher agent system prompt
```

Each system prompt must include:

1. **Identity** — what this agent is, what its specialty is
2. **Execution Standards** — read codebase.md first, create an Artifact before starting, use LanceDB for context
3. **Tool Use Rules** — when to use which tool, how to handle failures
4. **Quality Standards** — DRY, TypeScript strict, accessibility, etc.
5. **Communication** — how to report to main agent, how to handle blocks
6. **Thinking Protocol** — before any action, think through: component design, data flow, failure modes, scalability, distribution

For the main agent's system prompt, base the structure on Antigravity's `task_boundary` + `notify_user` + `task_artifact` pattern from `09_CODEX_SYSTEM_PROMPT.md`. Adapt it for CAPYBARA's architecture (no task_boundary tool, but the PLANNING → EXECUTION → VERIFICATION mode concept applies).

---

## STEP 10: VERIFICATION

After all the above work, verify:

1. Run `npm run build` — zero TypeScript errors
2. Run `capybara` — the TUI launches, logo appears with amber gradient, pet shows in input area
3. Type "hello" — main agent responds, message renders correctly
4. Type `/skills` — skills list shows
5. Type `/connect codex` — OAuth flow initiates (browser opens or URL shown)
6. The TUI layout matches the reference in `CAPY_CODEX_DESIGN_SYSTEM.md` Part 11
7. No hardcoded colors anywhere in component files — all from theme
8. No empty files in `src/`

If any check fails, fix it before marking the task complete.

---

## FILES TO READ BEFORE STARTING:

- `01_PRODUCT_OVERVIEW.md`
- `02_ARCHITECTURE.md`
- `04_AGENT_SYSTEM.md`
- `CAPY_CODEX_DESIGN_SYSTEM.md`
- `capy-design-additions.md`
- `09_CODEX_SYSTEM_PROMPT.md`
- Everything in `claude-code/` (the cloned source — spy heavily here)

```

---
---
---

# ═══════════════════════════════════════════════════
# PROMPT 2: AGENT SYSTEMS + ARCHITECTURE HARDENING
# ═══════════════════════════════════════════════════

```

You are a senior TypeScript systems engineer working on CAPYBARA — an agentic coding harness. Your job in this session is to harden the agent system, implement system thinking capabilities, build the full agent runtime with proper failure handling, and make the internal architecture production-grade.

This is not a UI task. This is a backend / systems task. You are building the brain of CAPYBARA.

Read every section before writing code. Do not skip.

---

## STEP 0: UNDERSTAND THE CURRENT STATE

Read these files in this order before anything else:

1. `01_PRODUCT_OVERVIEW.md` — understand what CAPYBARA is
2. `02_ARCHITECTURE.md` — understand the full directory structure and data flow
3. `04_AGENT_SYSTEM.md` — understand the multi-agent protocol in detail
4. `06_BACKEND_INFRA.md` — understand memory, vector store, and provider setup
5. `09_CODEX_SYSTEM_PROMPT.md` — this is a reference system prompt (Google Antigravity's) that you must study for architectural patterns
6. Scan `src/agents/` — note which files are empty or incomplete
7. Scan `src/tools/` — note which files are empty or incomplete
8. Scan `src/memory/` — note which files are empty or incomplete

After reading, list every empty or stub file. You will fill all of them.

---

## STEP 1: IMPLEMENT SYSTEM THINKING PROTOCOL

Every agent in CAPYBARA must think in five dimensions before taking any action. This is called the System Thinking Protocol.

### 1.1 Create `src/agents/system-thinking.ts`

```typescript
// The System Thinking Protocol — every agent runs this before acting.
// This is not shown to the user (it's internal chain-of-thought).
// It prevents bad decisions by forcing structured reasoning upfront.

export interface SystemThinkingOutput {
  componentDesign: string; // What is being built, its responsibility, its interface
  dataFlow: string; // Where data comes from, how it moves, who owns it
  failureModes: string[]; // Every way this could go wrong + how to handle each
  scalability: string; // Performance at 10x load — what breaks, how to prevent it
  distribution: string; // OS compatibility, path handling, terminal differences
}

export async function runSystemThinking(
  task: string,
  context: AgentContext,
): Promise<SystemThinkingOutput> {
  // Call the agent's model with a structured thinking prompt
  // Returns structured JSON containing all five dimensions
  // This output is stored in the agent's Artifact file before execution begins
}
```

### 1.2 System Thinking Prompt Template

When an agent calls `runSystemThinking`, it sends this prompt to its model:

```
You are about to execute the following task:
[TASK]

Before executing, think through each of these five dimensions. Be specific and concrete. This is your pre-execution plan.

COMPONENT DESIGN:
- What exactly are you building? What is its single responsibility?
- What is its interface — inputs, outputs, side effects?
- What states can it be in? (loading, success, error, empty, streaming)
- How does it compose with other parts of the system?

DATA FLOW:
- Where does the data for this task originate?
- How does it flow through the system to reach you?
- What transforms it? What validates it?
- Who else depends on the output of this task?

FAILURE MODES:
List every realistic way this task could fail:
- External failures (API down, token expired, network timeout)
- Internal failures (type mismatch, missing file, null reference)
- State failures (stale data, race conditions, concurrent writes)
For each: how will you detect it? How will you recover?

SCALABILITY:
- If this runs 10x more often, does it break? Why?
- Is there any N+1 query pattern or repeated work that should be batched?
- Is there any state that grows unbounded? How do you cap it?

DISTRIBUTION:
- Does this work on Windows (PowerShell), macOS, and Linux?
- Does it handle file paths with path.join(), never hardcoded separators?
- Does it handle different terminal widths correctly?
- Does it clean up resources (file handles, servers, timers) on exit?

Respond in JSON format only.
```

### 1.3 Integrate into agent lifecycle

In `src/agents/agent-runner.ts`, before the agent starts executing any task:

1. Call `runSystemThinking(task, context)`
2. Append the output to the agent's Artifact file
3. Only then enter the main tool-calling loop

The System Thinking output is stored in `.capybara/artifacts/[task-name]-[timestamp].md` under a `## System Thinking` section.

---

## STEP 2: IMPLEMENT THE FULL AGENT RUNTIME

### 2.1 `src/agents/main-agent.ts`

The main agent is the orchestrator. Implement a complete `MainAgent` class with:

```typescript
class MainAgent {
  // Core lifecycle
  async start(goal: string): Promise<void>;
  async pause(): Promise<void>;
  async resume(): Promise<void>;
  async stop(): Promise<void>;

  // Planning
  private async createPlan(goal: string): Promise<AgentPlan>;
  private async createArtifact(plan: AgentPlan): Promise<string>; // returns artifact path

  // Sub-agent management
  async spawnAgent(role: AgentRole, task: string): Promise<SubAgent>;
  async pollAgents(): Promise<AgentStatus[]>;
  async handleAgentBlocked(agent: SubAgent, reason: string): Promise<void>;
  async handleAgentCompleted(agent: SubAgent, result: string): Promise<void>;
  async handleAgentFailed(agent: SubAgent, error: Error): Promise<void>;

  // Context sync
  private onContextChange(event: ContextChangeEvent): void;

  // Communication
  async sendToAgent(agentId: string, message: string): Promise<void>;
  async broadcastToAgents(message: string): Promise<void>;
}
```

### 2.2 `src/agents/sub-agent.ts`

```typescript
class SubAgent {
  readonly id: string;
  readonly role: AgentRole;
  readonly model: string;
  status: "spawning" | "running" | "blocked" | "completed" | "failed";

  async execute(task: string): Promise<AgentResult>;
  async receiveMessage(message: string): Promise<void>;
  async receiveContextUpdate(event: ContextChangeEvent): Promise<void>;
  reportStatus(): AgentStatus;
}
```

Each SubAgent must:

1. Run System Thinking before executing
2. Load its role-specific system prompt from `src/agents/system-prompts/[role].ts`
3. Query LanceDB for relevant codebase context before starting
4. Create and maintain its own Artifact file
5. Broadcast file changes to the context sync bus
6. Report back to main agent on completion, failure, or block

### 2.3 `src/agents/context-sync.ts`

```typescript
// Context Sync Bus — every agent subscribes to this
// When any agent writes, deletes, or moves a file, this fires
class ContextSyncBus extends EventEmitter {
  private changeHistory: ContextChangeEvent[] = [];

  broadcast(event: ContextChangeEvent): void; // agents call this on file ops
  subscribe(
    agentId: string,
    handler: (event: ContextChangeEvent) => void,
  ): void;
  unsubscribe(agentId: string): void;
  getRecentChanges(since: Date): ContextChangeEvent[];
}

interface ContextChangeEvent {
  agent: string; // which agent made the change
  action: "write" | "delete" | "move" | "create";
  path: string; // file path affected
  summary: string; // brief description of what changed
  timestamp: Date;
  diff?: string; // optional: the actual diff
}
```

### 2.4 `src/agents/agent-router.ts`

The router assigns models to tasks based on task type and model strengths:

```typescript
const MODEL_STRENGTHS: Record<string, TaskType[]> = {
  "kimi-k2-s": ["frontend", "ui", "design", "css", "animation"],
  "gpt-5.2-codex": ["long-context", "complex-refactor", "architecture"],
  "claude-opus-4-6": ["reasoning", "planning", "system-design", "security"],
  "claude-sonnet-4-6": ["general", "backend", "testing", "docs"],
  "gemini-3.1-pro": ["research", "analysis", "writing"],
};

// Router picks best available model for the task type
// Falls back to next best if primary model's key is missing/rate-limited
// User's explicit model preference in ~/.capybara/.env always overrides
```

Auto-failover: if a model's API call returns a non-retryable error (401, 402, 429 exhausted):

1. Log the failure internally
2. Select next best model for that task type
3. Reconstruct context (last message + tool results)
4. Hand off seamlessly
5. Emit to TUI: `⚡ claude-opus-4-6 rate limited → routing to gemini-3.1-pro`

---

## STEP 3: IMPLEMENT THE MEMORY SYSTEM

### 3.1 Two-layer memory

**Layer 1 — Markdown files** (`~/.capybara/memory/`):

- `codebase.md` — architecture overview, tech stack, patterns (auto-generated on first run)
- `decisions.md` — ADRs, why things were built certain ways
- `agents/[role].md` — each agent's working memory
- `user.md` — user preferences, writing style, frequently used patterns
- `sessions/[date].md` — session logs

Implement `src/memory/markdown-memory.ts`:

```typescript
class MarkdownMemory {
  async read(file: string): Promise<string>;
  async append(file: string, content: string): Promise<void>;
  async update(file: string, key: string, value: string): Promise<void>;
  async generateCodebaseIndex(projectPath: string): Promise<void>;
}
```

**Layer 2 — LanceDB Vector Store** (`~/.capybara/db/`):
Implement `src/memory/vector-store.ts`:

```typescript
class VectorStore {
  async indexCodebase(projectPath: string): Promise<void>; // chunks by file/function/class
  async updateFile(path: string, content: string): Promise<void>; // incremental update
  async query(text: string, filters?: QueryFilter): Promise<Chunk[]>; // hybrid search
  async queryForTask(task: string, role: AgentRole): Promise<string>; // pre-task context pull
}
```

### 3.2 Memory Graph

Implement `src/memory/memory-graph.ts`:

```typescript
// Tracks relationships between files
// Answers: "what would break if we change this file?"
class MemoryGraph {
  addEdge(
    from: string,
    to: string,
    type: "import" | "calls" | "modified-by",
  ): void;
  getImpacted(path: string): string[]; // what files depend on this path
  getDependencies(path: string): string[]; // what this path depends on
}
```

---

## STEP 4: IMPLEMENT ALL TOOLS

Every tool in `src/tools/` must be fully implemented. No stubs.

For each tool, the implementation must:

1. Handle all failure modes (file not found, permission denied, API timeout, etc.)
2. Return structured results that agents can parse
3. Emit the right event to the context sync bus when files change
4. Work cross-platform (Windows paths, Linux paths, macOS paths)

Priority tools to implement (if not already done):

- `read_file` — with line range support, binary detection, encoding handling
- `write_file` — atomic write (write to temp, then rename), creates parent dirs
- `edit_file` — string replace with uniqueness validation
- `delete_file` — with confirmation flag (skip if `--yolo`)
- `list_files` — respects .gitignore, shows file tree
- `run_command` — goes through E2B sandbox, streams stdout/stderr to TUI
- `web_search` — Tavily or Brave API, returns structured results
- `spawn_agent` — creates SubAgent instance, registers in AgentRegistry
- `query_memory` — queries LanceDB vector store

---

## STEP 5: PROVIDER SYSTEM

Implement `src/providers/`:

```
src/providers/
├── provider.types.ts      ← ModelProvider interface
├── provider-registry.ts   ← discovers and validates API keys on startup
├── anthropic.ts           ← Anthropic provider
├── openai.ts              ← OpenAI provider (standard keys + OAuth Codex tokens)
├── google.ts              ← Google Gemini provider
├── kimi.ts                ← Kimi provider
├── ollama.ts              ← Ollama local provider
├── lmstudio.ts            ← LMStudio local provider
└── openrouter.ts          ← OpenRouter provider
```

On startup, `provider-registry.ts`:

1. Reads `~/.capybara/.env`
2. Validates each API key with a lightweight test call
3. Marks providers as available/unavailable
4. Emits the available provider list to TUI (shown in `/providers` command)
5. Builds the routing table for `agent-router.ts`

---

## STEP 6: MCP CLIENT

Implement `src/mcp/`:

```
src/mcp/
├── mcp-client.ts      ← connects to MCP servers defined in ~/.capybara/mcps.json
├── mcp-registry.ts    ← discovers available MCP tools per server
├── mcp-loader.ts      ← lazy-loads MCP servers when agent needs a tool
└── mcp-types.ts       ← MCP tool/server type definitions
```

Key behavior: MCPs are lazy-loaded. CAPYBARA does NOT connect to all MCP servers on startup. It connects to an MCP server only when an agent needs a tool from it. This keeps startup under 2 seconds.

---

## STEP 7: ERROR HANDLING STANDARDS

Apply these to every file you touch:

### Pattern: Typed Results (Railway Pattern)

```typescript
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E; message: string; recovery?: string };

// Every function that can fail returns Result<T>
// Never throw unless truly unrecoverable
async function readFile(path: string): Promise<Result<string>> {
  try {
    const content = await fs.readFile(path, "utf-8");
    return { success: true, data: content };
  } catch (err) {
    return {
      success: false,
      error: err as Error,
      message: `Could not read ${path}`,
      recovery: "Check the file exists and you have read permissions",
    };
  }
}
```

### Never do this:

```typescript
// ❌ Raw throws that crash the agent
const content = fs.readFileSync(path);

// ❌ Unhandled promise rejections
someAsyncOp().then((result) => process(result));

// ❌ Generic error messages
throw new Error("Something went wrong");
```

---

## STEP 8: FILL ALL EMPTY FILES

After completing the above, scan the entire `src/` directory. Any file that is empty, has fewer than 10 lines, or contains only comments/stubs must be fully implemented.

Use the architecture documents (`02_ARCHITECTURE.md`, `04_AGENT_SYSTEM.md`, `06_BACKEND_INFRA.md`) to understand what each file should contain. Implement it completely.

---

## STEP 9: INTEGRATION TEST

After all implementation:

1. Run `npm run typecheck` — zero errors
2. Run `npm run build` — builds successfully
3. Run `capybara` — starts, shows welcome screen, shows provider status
4. Give it a simple task: "create a hello world function in src/hello.ts" — agent plans, creates artifact, writes file
5. Verify the artifact was created in `.capybara/artifacts/`
6. Verify the file was written to `src/hello.ts`
7. Verify the context sync bus fired and logged the file write
8. Verify the memory was updated (LanceDB indexed the new file)

If anything fails, trace it through the data flow and fix it.

```

---
---
---

# ═══════════════════════════════════════════════════
# PROMPT 3: CAPYBARA DESKTOP APP
# ═══════════════════════════════════════════════════

```

You are a senior Electron + TypeScript engineer. Your task is to build the CAPYBARA Desktop App — a full GUI desktop application that wraps and extends the CAPYBARA terminal agent into a premium, visually stunning desktop experience.

This is a separate Electron application that lives in `desktop/` at the root of the CAPYBARA monorepo. It syncs with the terminal app via shared state and IPC. It is its own installable desktop program.

Read every section. Do not start coding until you have read everything.

---

## STEP 0: RESEARCH FIRST

Before writing any code, search the web for:

1. "Electron 2025 best practices IPC main renderer" — understand latest Electron security model
2. "Electron contextBridge preload script TypeScript" — how to safely expose APIs
3. "Electron webContents preview local server" — how to preview web apps inside Electron
4. "Electron sidebar collapsible React TypeScript example" — implementation patterns
5. "Electron app sync with CLI process shared state file" — how desktop and terminal share state

Read the documentation and patterns. Then proceed.

---

## STEP 1: SETUP

### 1.1 Create `desktop/` folder structure

```
desktop/
├── package.json              ← Electron app package (separate from root package.json)
├── tsconfig.json
├── electron.vite.config.ts   ← use electron-vite for fast HMR
├── src/
│   ├── main/
│   │   ├── index.ts          ← Electron main process
│   │   ├── ipc-handlers.ts   ← IPC handler registrations
│   │   ├── state-sync.ts     ← syncs with terminal app state
│   │   ├── window-manager.ts ← manages main window, preview windows
│   │   └── preview-server.ts ← local HTTP server for app preview panel
│   │
│   ├── preload/
│   │   └── index.ts          ← contextBridge — exposes safe APIs to renderer
│   │
│   └── renderer/
│       ├── index.html
│       ├── src/
│       │   ├── App.tsx        ← root layout
│       │   ├── components/
│       │   │   ├── Sidebar/
│       │   │   │   ├── Sidebar.tsx          ← left panel
│       │   │   │   ├── ProjectList.tsx      ← collapsible project groups
│       │   │   │   ├── ChatThread.tsx       ← individual chat item
│       │   │   │   └── WorkspaceSection.tsx ← collapsible workspace container
│       │   │   ├── ChatArea/
│       │   │   │   ├── ChatArea.tsx         ← main chat panel (center)
│       │   │   │   ├── MessageBubble.tsx    ← chat message renderer
│       │   │   │   ├── ToolCallBlock.tsx    ← tool call display
│       │   │   │   ├── AgentStatus.tsx      ← active agents strip
│       │   │   │   └── InputBar.tsx         ← bottom input with skills/model picker
│       │   │   ├── PreviewPanel/
│       │   │   │   ├── PreviewPanel.tsx     ← right panel (app preview)
│       │   │   │   ├── AppPreview.tsx       ← webview for running the app
│       │   │   │   ├── FileExplorer.tsx     ← file tree browser
│       │   │   │   └── PreviewTabs.tsx      ← tabs: Preview | Files | Terminal
│       │   │   └── TitleBar/
│       │   │       └── TitleBar.tsx         ← custom frameless title bar
│       │   ├── hooks/
│       │   │   ├── useCapybaraState.ts  ← syncs renderer with main process state
│       │   │   ├── useChat.ts           ← manages chat history per thread
│       │   │   ├── useAgents.ts         ← tracks active agents and their status
│       │   │   └── usePreview.ts        ← controls the preview panel
│       │   ├── styles/
│       │   │   ├── globals.css
│       │   │   └── tokens.css           ← design tokens as CSS variables
│       │   └── store/
│       │       ├── index.ts             ← Zustand store
│       │       ├── chat.store.ts
│       │       ├── sidebar.store.ts
│       │       └── agents.store.ts
```

### 1.2 Tech stack for desktop app

- **Framework:** Electron (latest stable) with `electron-vite` for fast dev
- **Renderer:** React 18 + TypeScript (strict)
- **State:** Zustand (no Redux, keep it simple)
- **Styling:** Tailwind CSS + CSS variables for theming
- **Build:** `electron-builder` for packaging
- **IPC:** `contextBridge` + typed IPC channels (no `remote` module — it's deprecated)

---

## STEP 2: DESIGN LANGUAGE — CAPYBARA DARK PREMIUM

The desktop app must look stunning. Not generic Electron. Not another dark-mode SaaS. Premium, calm, and distinctly CAPYBARA.

### 2.1 Design tokens (`desktop/src/renderer/src/styles/tokens.css`)

```css
:root {
  /* Surfaces */
  --bg-base: #141212; /* deeper than terminal — proper desktop black */
  --bg-elevated: #1c1919; /* sidebar, panels */
  --bg-surface: #242020; /* cards, message blocks, input */
  --bg-overlay: #2a2525; /* hover states, selected rows */
  --bg-glass: rgba(28, 25, 25, 0.85); /* glassmorphism panels */

  /* CAPYBARA Amber — the identity */
  --amber-peak: #f5b840; /* logo, high emphasis */
  --amber-base: #e8a020; /* primary accent, active borders, icons */
  --amber-dim: #a06c10; /* secondary amber, subtle glow */
  --amber-ghost: rgba(232, 160, 32, 0.1); /* hover backgrounds */

  /* Text hierarchy */
  --text-primary: #fdfcfc;
  --text-secondary: #9a9898;
  --text-muted: #6e6e73;
  --text-ghost: #4a4646;

  /* Semantic */
  --green: #30d158;
  --red: #ff3b30;
  --orange: #ff9f0a;
  --blue: #007aff;
  --purple: #bf5af2;

  /* Agent role colors */
  --agent-main: #e8a020;
  --agent-frontend: #007aff;
  --agent-backend: #30d158;
  --agent-database: #bf5af2;
  --agent-testing: #ff9f0a;
  --agent-security: #ff3b30;

  /* Layout */
  --sidebar-width: 260px;
  --preview-width: 420px;
  --titlebar-height: 38px;
  --input-height: 80px;

  /* Borders */
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-accent: rgba(232, 160, 32, 0.3);
  --border-strong: rgba(255, 255, 255, 0.12);

  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.4);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.5);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.6);
  --shadow-glow-amber: 0 0 20px rgba(232, 160, 32, 0.15);

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;

  /* Transitions */
  --transition-fast: all 150ms ease;
  --transition-base: all 200ms ease;
  --transition-slow: all 300ms ease;
}
```

### 2.2 Overall Layout

```
┌──────────────────────────────────────────────────────────────────┐
│  TITLE BAR (38px) — ◈ CAPYBARA · project name · window controls │
├──────────────┬──────────────────────────────┬────────────────────┤
│              │                              │                    │
│   SIDEBAR    │        CHAT AREA             │   PREVIEW PANEL    │
│   (260px)    │     (flex grow, center)      │     (420px)        │
│              │                              │                    │
│  Projects    │  Messages + agents strip     │  [Preview] [Files] │
│  Workspaces  │                              │  [Terminal]        │
│  Threads     │                              │                    │
│              │                              │  <webview>         │
│              │                              │  or file tree      │
│              ├──────────────────────────────┤                    │
│              │  INPUT BAR                   │                    │
└──────────────┴──────────────────────────────┴────────────────────┘
```

The layout is three-column: Sidebar | Chat | Preview. All three panels can be resized by dragging their edges. Sidebar and Preview panel can be collapsed entirely with a toggle button.

### 2.3 Visual details

**Sidebar:**

- Background: `var(--bg-elevated)`
- Right border: `1px solid var(--border-subtle)`
- No sharp left edge on the window — the sidebar IS the window edge
- Project groups are collapsible with a smooth height animation (200ms ease)
- Active thread has: left border in `var(--amber-base)` + background `var(--bg-overlay)`
- Hover states: background `var(--amber-ghost)`
- Workspace name: `var(--text-secondary)` uppercase small-caps
- Thread title: `var(--text-primary)` 14px
- Thread subtitle (last message preview): `var(--text-muted)` 12px truncated

**Chat area:**

- Background: `var(--bg-base)`
- Messages from user: right-aligned, background `var(--bg-surface)`, border `var(--border-subtle)`
- Messages from agents: left-aligned, agent color accent on left border (4px colored line)
- Code blocks: monospace font, background `var(--bg-surface)`, border `var(--border-subtle)`, syntax highlighting
- Agent status strip (when multiple agents active): pinned below header, subtle background `var(--bg-elevated)`, shows agent name + task + progress spinner
- Streaming messages: show a blinking cursor at end of text while streaming

**Input bar:**

- Background: `var(--bg-surface)`
- Top border: `1px solid var(--border-accent)` (amber tint — input area has amber energy)
- Inside: textarea (auto-grows up to 6 lines), model picker dropdown, skills chips row
- Send button: amber background on hover, rounded, glows on hover
- `/` key opens command palette (same commands as terminal app)
- `@` key opens agent address picker (address a specific agent)

**Preview panel:**

- Background: `var(--bg-elevated)`
- Left border: `1px solid var(--border-subtle)`
- Tabs: Preview | Files | Terminal — styled as pill tabs, active tab has amber underline
- Preview webview: white background (it's showing the user's app), border radius inside the dark panel
- File tree: standard tree with icons, expand/collapse, file type colors
- Terminal tab: embeds an xterm.js terminal instance showing live output from the CAPYBARA process

**Title bar:**

- Frameless window with custom title bar
- Left: `◈ CAPYBARA` logo in amber + current project name
- Center: breadcrumb (project > workspace > thread)
- Right: custom minimize/maximize/close buttons (match app aesthetic — no native OS buttons)
- On macOS: traffic lights on the left, rest of content shifted right

---

## STEP 3: SIDEBAR — PROJECTS AND WORKSPACES

### 3.1 Data Structure

```typescript
interface Project {
  id: string;
  name: string;
  path: string; // absolute filesystem path
  lastActive: Date;
  workspaces: Workspace[];
}

interface Workspace {
  id: string;
  projectId: string;
  name: string;
  collapsed: boolean;
  threads: ChatThread[];
}

interface ChatThread {
  id: string;
  workspaceId: string;
  title: string; // auto-generated from first message
  lastMessage: string; // preview of last message
  lastActive: Date;
  agentCount: number; // how many agents are in this thread
  isActive: boolean; // currently selected
}
```

### 3.2 Sidebar behaviors

**Collapsible workspaces:** Click workspace name to collapse/expand. Smooth height transition (200ms ease). Arrow icon rotates 90° when collapsed.

**Deletable threads:** Hover a thread to show a `×` delete button on the right. Confirm with a subtle undo toast (5 seconds to cancel).

**New thread:** Plus button at top of sidebar. Creates a new thread in the current workspace. Focuses the chat input.

**Drag to reorder:** Threads can be dragged to reorder within a workspace. Uses a simple drag-and-drop library (react-beautiful-dnd or dnd-kit).

**Search:** Search bar at top of sidebar. Filters threads and projects by name in real-time.

---

## STEP 4: SYNC WITH THE TERMINAL APP

The desktop app and the terminal app share state. They must stay in sync.

### 4.1 Shared state file

CAPYBARA writes its state to `~/.capybara/state.json` on every meaningful change:

```json
{
  "activeSession": {
    "projectPath": "/users/josiah/projects/my-app",
    "agents": [{ "id": "main", "status": "running", "task": "building auth" }],
    "messages": [...],
    "tokens": { "used": 18400, "total": 200000 }
  },
  "lastUpdated": "2026-04-18T23:37:00Z"
}
```

The desktop app watches `~/.capybara/state.json` with `fs.watch()` and updates the renderer state via IPC whenever the file changes.

### 4.2 IPC channels

```typescript
// preload/index.ts — exposed via contextBridge
const capybaraAPI = {
  // State
  onStateUpdate: (callback: (state: CapybaraState) => void) =>
    ipcRenderer.on("state:update", callback),

  // Send messages to the terminal agent
  sendMessage: (threadId: string, message: string) =>
    ipcRenderer.invoke("agent:message", { threadId, message }),

  // Spawn new sessions
  openProject: (path: string) => ipcRenderer.invoke("project:open", path),

  // Preview
  getPreviewUrl: (threadId: string) =>
    ipcRenderer.invoke("preview:url", threadId),

  // File system
  listFiles: (path: string) => ipcRenderer.invoke("fs:list", path),
  readFile: (path: string) => ipcRenderer.invoke("fs:read", path),
};
```

### 4.3 Live terminal in preview panel

The Terminal tab in the preview panel embeds xterm.js connected to the CAPYBARA process:

- Use `node-pty` in the Electron main process to spawn a PTY
- Pipe the PTY output to the renderer via IPC
- xterm.js renders the output with proper ANSI color support
- User can type in the terminal — keystrokes are sent back to the PTY

---

## STEP 5: APP PREVIEW PANEL

### 5.1 Web app preview (Preview tab)

When CAPYBARA agents build a web app (detected by: `package.json` with a `dev` script, or a Vite/Next.js config), the Preview panel shows the running app:

1. CAPYBARA desktop detects when a dev server starts (by watching stdout for common patterns: `localhost:`, `Local:`, `ready on`)
2. Desktop app extracts the URL
3. Loads it in a sandboxed `<webview>` element
4. Shows the URL in an address bar above the webview
5. Provides refresh button, "Open in browser" button, and viewport size presets (Mobile 375px, Tablet 768px, Desktop)

### 5.2 File explorer (Files tab)

A file tree showing the current project directory:

- Expand/collapse folders
- Click files to show a read-only preview of the file content (syntax highlighted using highlight.js or prism)
- File icons by type (use a file icon library)
- Changed files (recently written by agents) shown with a subtle amber dot indicator
- Right-click context menu: Copy path, Copy content, Open in system editor

### 5.3 Component Design for preview

- **States:** loading (skeleton), active (shows app), error (connection refused, show retry), empty (no dev server running yet, show instructions)
- **Data flow:** `node-pty` stdout → IPC → `usePreview` hook → webview `src` attribute
- **Failure modes:** Dev server crashes → show "Server stopped" with restart button; Port changes → auto-detect new URL; CORS issues → inform user but don't crash
- **Scalability:** Only one webview active at a time — switching threads suspends the previous webview

---

## STEP 6: BEAUTIFUL MICRO-INTERACTIONS

These are what separate a premium app from a mediocre one. Implement all of them.

**Sidebar thread hover:** Background transitions to `var(--amber-ghost)` in 150ms. The amber border hint appears on the left.

**New message animation:** Messages animate in from below with opacity 0→1 and translateY 8px→0 in 200ms.

**Agent status indicators:** The colored dot next to each active agent slowly pulses (opacity 0.6→1→0.6 over 2 seconds using CSS animation).

**Typing indicator:** While an agent is streaming, show three animated dots before the message appears.

**Workspace collapse:** Height animates from full to 0 in 200ms with `overflow: hidden`. The arrow icon rotates smoothly.

**Delete thread:** The row fades out and shrinks in height (200ms) before being removed from state.

**Active thread:** Left border slides in from the edge (200ms translateX). Background fades in.

**Send button:** Scale 1→0.96 on mousedown, 0.96→1 on mouseup. Background brightens on hover.

**Preview panel toggle:** Panel slides in/out with translateX, 250ms ease. The toggle button rotates 180°.

**Title bar drag region:** The title bar must be draggable (set `-webkit-app-region: drag` on the bar, exclude buttons with `no-drag`).

---

## STEP 7: COMPONENT DESIGN, DATA FLOW, FAILURE MODES

Think through these for EVERY component before building it:

### Component Design

- Single responsibility — ChatArea renders messages only, does not handle state sync
- Container/Presentational split — smart components in `hooks/`, dumb components in `components/`
- All components handle loading, error, and empty states explicitly
- No component directly calls Electron IPC — goes through `capybaraAPI` from context

### Data Flow

```
Terminal app writes state.json
  → fs.watch fires in Electron main process
    → main process reads state.json
      → sends via IPC to renderer
        → useCapybaraState hook updates Zustand store
          → components re-render from store
```

Never bypass this flow. Never call `ipcRenderer` directly from components.

### Failure Modes

- `state.json` is corrupted → catch JSON parse error, show warning, use last known good state
- Terminal app not running → show "CAPYBARA terminal not active" in chat area with "Start session" button
- Dev server URL not detected → show "Waiting for dev server..." in preview with a spinner
- IPC handler throws → catch in main process, send error back to renderer, show toast
- Window is resized below minimum (600×500) → enforce minimum size in `BrowserWindow` config
- App crashes mid-session → Electron's `app.on('uncaughtException')` shows a recovery dialog, saves state

### Scalability

- Large chat histories (1000+ messages) → virtualized list (react-virtual or tanstack-virtual)
- Many projects in sidebar → virtual scrolling in sidebar list
- Large files in file explorer → lazy load file content on demand, never load all at once
- WebSocket to terminal state → debounce state updates at 60fps max

### Distribution

- macOS: `.dmg` installer, native menu bar, traffic light window controls
- Windows: `.exe` NSIS installer, custom title bar (no native frame), file path separators handled correctly
- Linux: `.AppImage` and `.deb`, handle PATH for `capybara` CLI location
- Code signing: set up Electron Builder config for signing (user must provide certs)
- Auto-update: configure Electron's `autoUpdater` pointing to a GitHub releases endpoint

---

## STEP 8: PACKAGING

Create `desktop/electron-builder.config.ts`:

- App ID: `dev.capybara.desktop`
- Product name: `CAPYBARA`
- macOS: `.dmg`, icon `assets/icon.icns`
- Windows: `.exe` NSIS, icon `assets/icon.ico`
- Linux: `.AppImage` + `.deb`, icon `assets/icon.png` (512x512)
- Files to include: `dist/` (built renderer + main + preload)
- extraResources: any native Node addons

Add npm scripts:

```json
{
  "dev": "electron-vite dev",
  "build": "electron-vite build && electron-builder",
  "build:mac": "electron-vite build && electron-builder --mac",
  "build:win": "electron-vite build && electron-builder --win",
  "build:linux": "electron-vite build && electron-builder --linux"
}
```

---

## STEP 9: TITLE BAR + CAPYBARA BRANDING

The title bar is custom (no native OS chrome):

```
[◈ CAPYBARA] [my-saas-app › frontend workspace › Auth fix thread] [─] [□] [×]
```

- `◈ CAPYBARA`: amber logo, 14px bold, click opens About dialog
- Breadcrumb: project → workspace → thread, separated by `›`, each segment clickable
- Window controls: custom styled (matches dark theme), not native OS buttons
- Subtle bottom border: `1px solid var(--border-subtle)`
- Height: 38px, `-webkit-app-region: drag` on the full bar
- Window control buttons: `no-drag` region, 12px diameter circles (macOS style) or rectangles (Windows style) based on platform

---

## STEP 10: VERIFICATION

After building:

1. Run `npm run dev` in `desktop/` — app opens, shows sidebar with sample project
2. Sidebar collapses and expands workspaces with animation
3. Click a thread — chat area updates, active thread highlighted with amber border
4. Delete a thread — fades out, undo toast appears
5. Preview panel shows "Waiting for dev server..." in default state
6. Open a project that has a running Vite server — preview shows the app
7. File explorer shows the file tree
8. Terminal tab shows xterm.js running
9. Run `npm run build:mac` (or your OS) — produces a distributable installer
10. The installed app launches from the installer

If any check fails, trace and fix before marking complete.

```

```
