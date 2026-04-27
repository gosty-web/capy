# CAPY — CODEX UI DESIGN SYSTEM

## The Complete Visual & Interaction Specification for the TUI

**For:** Codex (and any AI builder working on Capy's terminal interface)
**Stack:** Ink v5 + React 18 + TypeScript | Node.js v24+
**Read this entire document before writing a single line of UI code.**

---

## PART 0: THE PRIME DIRECTIVE

Capy's UI must look like nothing else in the terminal world. Not Claude Code.
Not generic Ink apps. Not another boring chat loop. It must feel like a premium
tool — warm, layered, alive, and precise.

The reference aesthetic is OpenCode's website: a warm near-black terminal with
monospace-first design. Capy adapts this into a TUI with its own golden-amber
accent language. Every panel has depth. Every state communicates clearly.
Every token of whitespace is intentional.

**The test:** If someone screenshots the Capy TUI and posts it on X, people
should immediately ask "what is this?" because it's so different from what
they've seen before.

---

## PART 1: COLOR SYSTEM

### 1.1 Core Palette (Ink hex notation — works in all modern terminals)

```typescript
// src/ui/themes/presets/capy-gold.ts
// This is THE DEFAULT THEME. Ship this first. All other themes extend it.

export const capyGold = {
  // === SURFACE COLORS ===
  bg: "#201d1d", // warm near-black (OpenCode dark) — use as Text bg
  bgElevated: "#2a2525", // slightly lighter — elevated panels, highlighted rows
  bgSurface: "#302c2c", // surface above bg — tool call blocks, code areas

  // === TEXT COLORS ===
  text: "#fdfcfc", // primary text — warm off-white, NOT pure white
  textSec: "#9a9898", // secondary text — labels, timestamps, metadata
  textMuted: "#6e6e73", // muted — disabled, placeholders, dim info
  textDim: "#4a4646", // barely visible — decorative borders, very dim hints

  // === ACCENT: GOLDEN AMBER (Capy's identity color) ===
  accent: "#e8a020", // golden amber — the primary accent
  accentBright: "#f5b840", // brighter amber — active states, emphasis
  accentDim: "#a06c10", // dim amber — subtle glow, borders with amber tint

  // === SEMANTIC COLORS (Apple HIG) ===
  blue: "#007aff", // info, links, model names
  green: "#30d158", // success, done, write operations
  red: "#ff3b30", // danger, error, delete operations
  orange: "#ff9f0a", // warning, blocked state
  purple: "#bf5af2", // researcher agent, special events

  // === AGENT ROLE COLORS (each agent has a unique color) ===
  agentMain: "#e8a020", // main/orchestrator — golden amber
  agentFront: "#007aff", // frontend — blue
  agentBack: "#30d158", // backend — green
  agentDB: "#bf5af2", // database — purple
  agentTest: "#ff9f0a", // testing — orange
  agentSec: "#ff3b30", // security — red
  agentDocs: "#9a9898", // docs — gray
  agentResearch: "#5ac8fa", // researcher — sky blue
} as const;
```

### 1.2 Color Usage Rules — MANDATORY

```
RULE 1: Never use pure black (#000000) or pure white (#ffffff). Ever.
        Always use #201d1d and #fdfcfc or their variants.

RULE 2: The golden amber accent (#e8a020) appears in:
        - The Capy name/logo in the header
        - The active/focused input border
        - The main agent badge
        - Section dividers where emphasis is needed
        - Spinner color when main agent is thinking

RULE 3: Agent role colors are CONSISTENT. frontend is ALWAYS blue.
        backend is ALWAYS green. This creates spatial memory for the user.

RULE 4: Semantic colors carry meaning, never decoration:
        green = something was written/created/succeeded
        red = something was deleted/failed/dangerous
        orange = something is blocked/waiting/warned
        blue = information, models, links

RULE 5: Text hierarchy is enforced through these three only:
        #fdfcfc (primary) → #9a9898 (secondary) → #6e6e73 (muted)
        Weight/brightness is the ONLY hierarchy tool. No font sizes in terminal.
```

---

## PART 2: BOX DRAWING & BORDER SYSTEM

Ink renders to a terminal — no CSS borders. All visual structure comes from
Unicode box-drawing characters. Use them deliberately and consistently.

### 2.1 Border Character Sets

```typescript
// src/ui/constants/borders.ts

export const BORDERS = {
  // STANDARD — used for main panels
  standard: {
    topLeft: "┌",
    topRight: "┐",
    bottomLeft: "└",
    bottomRight: "┘",
    horizontal: "─",
    vertical: "│",
    teeRight: "├",
    teeLeft: "┤",
    teeDown: "┬",
    teeUp: "┴",
    cross: "┼",
  },

  // HEAVY — used for focused elements, the active input
  heavy: {
    topLeft: "┏",
    topRight: "┓",
    bottomLeft: "┗",
    bottomRight: "┛",
    horizontal: "━",
    vertical: "┃",
    teeRight: "┣",
    teeLeft: "┫",
    teeDown: "┳",
    teeUp: "┻",
    cross: "╋",
  },

  // DOUBLE — used for permission dialogs (they need to DEMAND attention)
  double: {
    topLeft: "╔",
    topRight: "╗",
    bottomLeft: "╚",
    bottomRight: "╝",
    horizontal: "═",
    vertical: "║",
    teeRight: "╠",
    teeLeft: "╣",
    teeDown: "╦",
    teeUp: "╩",
    cross: "╬",
  },

  // ROUNDED — used for agent badges, pills, tags
  rounded: {
    topLeft: "╭",
    topRight: "╮",
    bottomLeft: "╰",
    bottomRight: "╯",
    horizontal: "─",
    vertical: "│",
  },

  // DASHED — used for pending/streaming states
  dashed: {
    horizontal: "╌",
    vertical: "╎",
  },
} as const;

// Use these for inline separators:
export const DIVIDERS = {
  thin: "─────────────────────────────────────────────────",
  dot: "· · · · · · · · · · · · · · · · · · · · · · · · ·",
  wave: "∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿",
} as const;
```

### 2.2 Panel Border Color Rules

```
- Main outer frame:    color="#4a4646"  (textDim) — subtle, structural
- Panel separators:    color="#4a4646"  (textDim)
- Tool call block:     color="#302c2c"  (bgSurface) — slightly visible
- Active input border: color="#e8a020"  (accent)   — golden, stands out
- Permission dialog:   color="#ff3b30"  (red)       — danger, demands attention
- /cyber border:       color="#ff3b30"  (red) + blink animation
- Success state:       color="#30d158"  (green)
- Blocked state:       color="#ff9f0a"  (orange)
```

---

## PART 3: TYPOGRAPHY IN INK

Ink uses the terminal's monospace font. We can't set font-family. What we CAN do:

```typescript
// Available text modifiers in Ink:
<Text bold>            // font-weight: 700 equivalent
<Text italic>          // italic
<Text underline>       // underline
<Text strikethrough>   // strikethrough
<Text color="#e8a020"> // foreground color
<Text backgroundColor="#302c2c"> // background color
<Text dimColor>        // 50% opacity equivalent (use sparingly)
<Text inverse>         // swap fg/bg colors — VERY useful for badges
```

### 3.1 Text Role Mapping

```
ROLE              INK TREATMENT              EXAMPLE USE
─────────────────────────────────────────────────────────────
Primary text      color="#fdfcfc"            Agent responses, user messages
Secondary text    color="#9a9898"            Timestamps, metadata, labels
Muted text        color="#6e6e73"            Hints, disabled, dim system info
Header/Title      color="#fdfcfc" bold       Panel labels in header bars
Accent label      color="#e8a020" bold       "capy", active agent name, hotkeys
Success text      color="#30d158"            "done", file written, test passed
Error text        color="#ff3b30"            Errors, failures, dangerous ops
Warning text      color="#ff9f0a"            Blocked state, warnings
Info text         color="#007aff"            Model names, links, info notes
Code/path text    color="#9a9898" italic     File paths, code snippets inline
Dim structural    color="#4a4646"            Box borders, separators
```

### 3.2 Spacing in Terminal

Since we can't use px values, spacing is done with spaces and newlines:

```
1 space   = micro spacing between icon and text
2 spaces  = standard inline gap
4 spaces  = indent level (tool args, sub-items)
8 spaces  = deep indent

<Newline /> = 1 blank line between sections
<Box marginTop={1} /> = 1 blank line via Ink
<Box paddingX={2} /> = 2 chars padding on each side
```

---

## PART 4: LAYOUT COMPOSITION

The Capy TUI has a fixed layout structure. The App.tsx root orchestrates panels.

### 4.1 Overall Layout Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  HEADER BAR (1 line, always visible)                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                                                                             │
│  MAIN CONTENT AREA (flexGrow, fills available height)                       │
│  Contains: ChatPanel (primary) + optional AgentChatterPanel (sidebar)       │
│                                                                             │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  INPUT AREA (dynamic height, 1 line minimum, expands with multiline input)  │
├─────────────────────────────────────────────────────────────────────────────┤
│  STATUS BAR (1 line, always visible)                                        │
└─────────────────────────────────────────────────────────────────────────────┘
```

When AgentChatterPanel is OPEN:

```
┌──────────────────────────────────────────┬──────────────────────────────────┐
│                                          │  AGENT CHATTER PANEL             │
│  CHAT PANEL (flexGrow: 1)               │  (width: 40 chars, fixed)        │
│                                          │                                  │
├──────────────────────────────────────────┴──────────────────────────────────┤
│  INPUT AREA                                                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│  STATUS BAR                                                                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Ink Layout Implementation Pattern

```tsx
// src/ui/App.tsx
export function App() {
  return (
    <Box flexDirection="column" height="100%">
      <HeaderBar />
      <Box flexDirection="row" flexGrow={1}>
        <ChatPanel flexGrow={1} />
        {chatterOpen && <AgentChatterPanel width={40} />}
      </Box>
      <InputArea />
      <StatusBar />
    </Box>
  );
}
```

---

## PART 5: COMPONENT SPECIFICATIONS (ALL STATES)

---

### 5.1 HEADER BAR

**File:** `src/ui/panels/HeaderBar.tsx`
**Height:** 3 lines (border top + content + border bottom)

#### State: IDLE (no agents running)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🐾 capy  ·  my-saas-app   ·   no active agents                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

Color spec:

- `🐾 capy` → color="#e8a020" bold (golden accent, brand identity)
- `·` → color="#4a4646"
- `my-saas-app` → color="#fdfcfc" bold (project name, prominent)
- `·` → color="#4a4646"
- `no active agents` → color="#6e6e73"

#### State: AGENTS ACTIVE (multiple agents running)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🐾 capy  ·  my-saas-app   ·   ◉ main  ◉ frontend  ◉ backend  ○ testing    │
└─────────────────────────────────────────────────────────────────────────────┘
```

Color spec:

- `◉ main` → color="#e8a020" (amber — main agent)
- `◉ frontend` → color="#007aff" (blue)
- `◉ backend` → color="#30d158" (green)
- `○ testing` → color="#6e6e73" (dim — agent exists but idle)
- `◉` = working, `◯` = idle, `⊘` = blocked, `✓` = done

#### State: FAILOVER OCCURRING

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🐾 capy  ·  my-saas-app   ·   ⚡ rerouting claude-opus → gemini-3.1-pro   │
└─────────────────────────────────────────────────────────────────────────────┘
```

Color spec:

- `⚡ rerouting...` → color="#ff9f0a" (orange warning)
- animate: this line blinks twice then resolves

#### Implementation:

```tsx
// HeaderBar.tsx
export function HeaderBar({ projectName, agents, failover }: HeaderBarProps) {
  return (
    <Box flexDirection="column">
      <Text color="#4a4646">{"─".repeat(process.stdout.columns || 80)}</Text>
      <Box paddingX={2}>
        <Text color="#e8a020" bold>
          🐾 capy
        </Text>
        <Text color="#4a4646"> · </Text>
        <Text color="#fdfcfc" bold>
          {projectName}
        </Text>
        <Text color="#4a4646"> · </Text>
        {failover ? (
          <Text color="#ff9f0a">
            ⚡ rerouting {failover.from} → {failover.to}
          </Text>
        ) : (
          <AgentStatusRow agents={agents} />
        )}
      </Box>
      <Text color="#4a4646">{"─".repeat(process.stdout.columns || 80)}</Text>
    </Box>
  );
}
```

---

### 5.2 AGENT BADGE

**File:** `src/ui/components/AgentBadge.tsx`
**Used in:** every message, tool call, chatter entry

#### All Badge Variants:

```
╭──────╮    ╭──────────╮    ╭─────────╮    ╭───────────╮
│ main │    │ frontend │    │ backend │    │ database  │
╰──────╯    ╰──────────╯    ╰─────────╯    ╰───────────╯
#e8a020      #007aff          #30d158        #bf5af2

╭─────────╮    ╭──────────╮    ╭──────╮    ╭────────────╮
│ testing │    │ security │    │ docs │    │ researcher │
╰─────────╯    ╰──────────╯    ╰──────╯    ╰────────────╯
#ff9f0a         #ff3b30         #9a9898      #5ac8fa
```

Status modifiers appended AFTER the badge name:

```
╭──────────╮          ╭──────────╮          ╭──────────╮
│ frontend │ thinking │ frontend │ working  │ frontend │ blocked
╰──────────╯          ╰──────────╯          ╰──────────╯
             #9a9898              #007aff                #ff9f0a
```

#### Implementation:

```tsx
const AGENT_COLORS: Record<AgentRole, string> = {
  main: "#e8a020",
  frontend: "#007aff",
  backend: "#30d158",
  database: "#bf5af2",
  testing: "#ff9f0a",
  security: "#ff3b30",
  docs: "#9a9898",
  researcher: "#5ac8fa",
};

export function AgentBadge({ role, status }: AgentBadgeProps) {
  const color = AGENT_COLORS[role] ?? "#9a9898";
  const statusSymbol =
    {
      idle: "",
      thinking: " ·thinking",
      working: " ·working",
      blocked: " ⊘ blocked",
      done: " ✓",
      error: " ✕",
    }[status] ?? "";

  return (
    <Box>
      <Text color={color}>╭{"─".repeat(role.length + 2)}╮</Text>
      {/* Render as inline — use a helper for the pill shape */}
      <Text color={color}>│ {role} │</Text>
      <Text color={color}>╰{"─".repeat(role.length + 2)}╯</Text>
      {status !== "idle" && (
        <Text
          color={
            status === "blocked"
              ? "#ff9f0a"
              : color === "#e8a020"
                ? "#e8a020"
                : "#9a9898"
          }
        >
          {statusSymbol}
        </Text>
      )}
    </Box>
  );
}
// NOTE: In Ink, true "rounded boxes" must be rendered as 3 separate lines OR
// use inverse text for a simpler inline badge. See below for inline variant:

export function AgentBadgeInline({ role, status }: AgentBadgeProps) {
  const color = AGENT_COLORS[role] ?? "#9a9898";
  return (
    <Text backgroundColor={color} color="#201d1d" bold>
      {" "}
      {role}{" "}
    </Text>
  );
}
// The inline inverse badge is more practical — use it in message headers.
// The rounded box version use in agent status displays only.
```

---

### 5.3 CHAT PANEL — MESSAGE RENDERING

**File:** `src/ui/panels/ChatPanel.tsx` + `src/ui/components/Message.tsx`

#### State: USER MESSAGE

```

  you  14:23

  Build me an auth system with JWT refresh tokens and
  a protected route middleware. Use the backend agent
  for the API and frontend for the route wrapper.

```

Color spec:

- `you` → backgroundColor="#302c2c" color="#9a9898" — inline badge, dim
- `14:23` → color="#4a4646"
- Message body → color="#fdfcfc"
- 2 spaces left margin on all message content (visual indent)

#### State: AGENT RESPONSE — STREAMING

```

  main  14:23  claude-opus-4-6                                    ▋

  Planning the auth implementation. I'll coordinate
  the backend agent for JWT logic and the frontend|

```

Color spec:

- `main` badge → backgroundColor="#e8a020" color="#201d1d"
- `14:23` → color="#4a4646"
- `claude-opus-4-6` → color="#007aff" (model name always blue)
- `▋` cursor → color="#e8a020" (amber blinking cursor during stream)
- Body text → color="#fdfcfc"

#### State: AGENT RESPONSE — COMPLETE

```

  main  14:23  claude-opus-4-6

  I've broken this into two parallel tracks. The backend
  agent will handle JWT token generation, refresh endpoint,
  and middleware. The frontend agent will build the
  ProtectedRoute wrapper and useAuth hook simultaneously.

  Spawning agents now...

```

No cursor, no streaming indicator. Clean.

#### State: @-MENTION TARGETING

```

  you  14:25

  @frontend fix the navbar spacing issue on mobile

```

Color spec:

- `@frontend` → color="#007aff" bold (target agent color)
- Rest of message → color="#fdfcfc"

#### State: /btw INJECTION

```

  ↗ btw: don't use localStorage for the token — use httpOnly cookies

```

Color spec:

- Full line → color="#6e6e73" italic
- `↗ btw:` → color="#6e6e73"
- This appears BETWEEN messages, not as a standalone message block

#### Implementation pattern:

```tsx
// Message.tsx
export function Message({ message }: { message: CapyMessage }) {
  return (
    <Box flexDirection="column" marginBottom={1}>
      {/* Header row */}
      <Box gap={1} paddingLeft={2}>
        <AgentBadgeInline role={message.role} />
        <Text color="#4a4646">{formatTime(message.timestamp)}</Text>
        {message.model && <Text color="#007aff">{message.model}</Text>}
        {message.streaming && <StreamCursor />}
      </Box>
      {/* Body */}
      <Box paddingLeft={2} paddingTop={0} marginTop={0}>
        <Text color="#fdfcfc">{message.content}</Text>
        {message.streaming && <Text color="#e8a020">▋</Text>}
      </Box>
    </Box>
  );
}
```

---

### 5.4 TOOL CALL RENDERING

**File:** `src/ui/components/ToolCall.tsx`

This is one of the most important components. Tool calls must be visually
distinct from conversation — they show the agent actually DOING something.

#### State: TOOL CALL — IN PROGRESS (streaming)

```
  ╭─ read_file ──────────────────────────────────────────────────────╮
  │  📂 reading   src/api/auth.ts                                     │
  ╰──────────────────────────────────────────────────────────────────╯
```

Color spec:

- Box border → color="#302c2c"
- `read_file` → color="#9a9898" bold (tool name)
- `📂 reading` → color="#9a9898" (action verb, dim)
- `src/api/auth.ts` → color="#fdfcfc" (the subject is primary)
- Box background → backgroundColor="#2a2525" (slightly elevated surface)

#### State: TOOL CALL — WRITE FILE (in progress)

```
  ╭─ write_file ─────────────────────────────────────────────────────╮
  │  ✏️  writing  src/middleware/auth.middleware.ts                    │
  ╰──────────────────────────────────────────────────────────────────╯
```

- `✏️  writing` → color="#30d158" (green — a creation/write)

#### State: TOOL CALL — RUN COMMAND (in progress)

```
  ╭─ run_command ────────────────────────────────────────────────────╮
  │  ⚡ running  npm run test:auth                                    │
  │                                                                   │
  │  > jest --testPathPattern=auth                                    │
  │    PASS  src/tests/auth.test.ts (1.2s)                           │
  │    ✓ JWT generation (45ms)                                        │
  │    ✓ Token refresh (62ms)                                         │
  │    ✓ Expired token rejection (12ms)                               │
  │                                                                   │
  ╰──────────────────────────────────────────────────────────────────╯
```

Color spec:

- Command text `npm run test:auth` → color="#fdfcfc" bold
- Stdout lines inside → color="#9a9898" (secondary — it's raw output)
- `✓` lines → color="#30d158"
- `✕` lines → color="#ff3b30"
- Box fills in real-time as stdout streams in

#### State: TOOL CALL — COMPLETE (collapsed)

After a tool call finishes, it collapses to a single summary line:

```
  ✓ read_file · src/api/auth.ts
  ✓ write_file · src/middleware/auth.middleware.ts  (+47 lines)
  ✓ run_command · npm run test:auth  (all 3 tests passing)
```

Color spec:

- `✓` → color="#30d158"
- Tool name → color="#6e6e73"
- `·` → color="#4a4646"
- Path/subject → color="#9a9898"
- `(+47 lines)` / summary → color="#6e6e73"
- Full line is 2-space left-indented, under the agent message

#### State: TOOL CALL — FAILED

```
  ✕ run_command · npm run build  (exit code 1 — see error below)
```

- `✕` → color="#ff3b30"
- `(exit code 1 — see error below)` → color="#ff3b30"

#### State: TOOL CALL — QUEUED (agent spawning multiple tools)

```
  ╭─ Running 3 tools in parallel ────────────────────────────────────╮
  │  ⠿ read_file     src/api/auth.ts                    in progress  │
  │  ⠿ read_file     src/hooks/useAuth.ts               in progress  │
  │  ◌ write_file    src/middleware/jwt.ts               queued       │
  ╰──────────────────────────────────────────────────────────────────╯
```

- `⠿` → animated spinner (see spinner spec below), color="#e8a020"
- `◌` → waiting, color="#4a4646"
- `in progress` → color="#e8a020"
- `queued` → color="#4a4646"

#### Implementation:

```tsx
// ToolCall.tsx
const TOOL_ICONS: Record<string, string> = {
  read_file: "📂",
  write_file: "✏️ ",
  edit_file: "✏️ ",
  run_command: "⚡",
  delete_file: "🗑 ",
  web_search: "🔍",
  spawn_agent: "🤖",
  message_agent: "💬",
  query_memory: "🧠",
  update_memory: "🧠",
};

const TOOL_VERBS: Record<string, string> = {
  read_file: "reading",
  write_file: "writing",
  edit_file: "editing",
  run_command: "running",
  delete_file: "deleting",
  web_search: "searching",
  spawn_agent: "spawning",
  message_agent: "messaging",
  query_memory: "querying memory",
  update_memory: "updating memory",
};

export function ToolCall({ tool, status, output }: ToolCallProps) {
  const cols = process.stdout.columns || 80;
  const innerWidth = cols - 4; // account for border + padding

  if (status === "done" || status === "error") {
    // Collapsed single-line view
    return (
      <Box paddingLeft={2} marginBottom={0}>
        <Text color={status === "done" ? "#30d158" : "#ff3b30"}>
          {status === "done" ? "✓" : "✕"}
        </Text>
        <Text color="#6e6e73"> {tool.name} · </Text>
        <Text color="#9a9898">{tool.displaySubject}</Text>
        {tool.summary && <Text color="#6e6e73"> ({tool.summary})</Text>}
      </Box>
    );
  }

  // Expanded in-progress view
  return (
    <Box flexDirection="column" paddingLeft={2} marginBottom={1}>
      <Box>
        <Text color="#4a4646">╭─ </Text>
        <Text color="#9a9898" bold>
          {tool.name}
        </Text>
        <Text color="#4a4646">
          {" " +
            "─".repeat(Math.max(0, innerWidth - tool.name.length - 4)) +
            "╮"}
        </Text>
      </Box>
      <Box>
        <Text color="#4a4646">│ </Text>
        <Text color={VERB_COLORS[tool.name] ?? "#9a9898"}>
          {TOOL_ICONS[tool.name] ?? "○"} {TOOL_VERBS[tool.name] ?? "processing"}
        </Text>
        <Text color="#fdfcfc"> {tool.displaySubject}</Text>
        <Text color="#4a4646">{"  " + "│"}</Text>
      </Box>
      {output &&
        output.lines.map((line, i) => (
          <Box key={i}>
            <Text color="#4a4646">│ </Text>
            <Text
              color={
                line.type === "success"
                  ? "#30d158"
                  : line.type === "error"
                    ? "#ff3b30"
                    : "#9a9898"
              }
            >
              {line.text}
            </Text>
          </Box>
        ))}
      <Box>
        <Text color="#4a4646">╰{"─".repeat(innerWidth)}╯</Text>
      </Box>
    </Box>
  );
}
```

---

### 5.5 SPINNER COMPONENT

**File:** `src/ui/components/Spinner.tsx`

#### Spinner Variants by Context:

```typescript
// Different spinners for different states

// Main agent thinking — golden amber dots
const SPINNER_THINKING = ["·  ", "·· ", "···", " ··", "  ·", "   "];

// Tool in progress — braille spinner (fast, compact)
const SPINNER_WORKING = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

// Waiting for approval — slow pulse
const SPINNER_WAITING = ["○", "◔", "◑", "◕", "●", "◕", "◑", "◔"];

// Streaming response — cursor blink
const SPINNER_STREAMING = ["▋", " "];
```

#### Thinking indicator (appears inline in agent header during think):

```
  main  14:23  claude-opus-4-6  ···

  Analyzing the codebase structure...
```

- `···` → color="#e8a020", animates as SPINNER_THINKING at 300ms interval
- Body text streams in character by character during thinking

#### Implementation:

```tsx
export function Spinner({ type = "working", color = "#e8a020" }: SpinnerProps) {
  const frames = {
    thinking: ["·  ", "·· ", "···", " ··", "  ·"],
    working: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
    waiting: ["○", "◔", "◑", "◕", "●", "◕", "◑", "◔"],
    streaming: ["▋", " "],
  }[type];

  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const interval = setInterval(
      () => {
        setFrame((f) => (f + 1) % frames.length);
      },
      type === "thinking" ? 400 : type === "waiting" ? 600 : 150,
    );
    return () => clearInterval(interval);
  }, [type, frames.length]);

  return <Text color={color}>{frames[frame]}</Text>;
}
```

---

### 5.6 PERMISSION DIALOG

**File:** `src/ui/panels/PermissionDialog.tsx`

This dialog appears OVER the chat when an agent requests a dangerous operation.
It must demand attention without being obnoxious. Double-line border.

#### State: FILE DELETE PERMISSION

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║   🗑  backend wants to delete a file                                      ║
║                                                                           ║
║   Path:    src/old-auth/legacy-auth.ts                                    ║
║   Reason:  Replaced by the new JWT middleware. File is no longer          ║
║            imported anywhere in the codebase.                             ║
║                                                                           ║
║   [ y ] allow once    [ a ] always allow deletes    [ n ] deny            ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

Color spec:

- Double-line border → color="#ff3b30" (red — destructive action)
- `🗑  backend wants to delete a file` → color="#ff3b30" bold
- `Path:` label → color="#9a9898"
- `src/old-auth/legacy-auth.ts` → color="#fdfcfc" bold
- `Reason:` label → color="#9a9898"
- Reason text → color="#9a9898"
- `[ y ]` → backgroundColor="#30d158" color="#201d1d" (allow = green)
- `[ a ]` → backgroundColor="#007aff" color="#201d1d" (always = blue)
- `[ n ]` → backgroundColor="#ff3b30" color="#fdfcfc" (deny = red)
- The FOCUSED option has a blinking border or inverse color

#### State: SHELL COMMAND PERMISSION

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║   ⚡  backend wants to run a shell command                                ║
║                                                                           ║
║   Command: npm run db:migrate -- --env production                         ║
║   Sandbox: E2B cloud (your host is safe)                                  ║
║                                                                           ║
║   [ y ] allow once    [ a ] allow all commands    [ n ] deny              ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

- `E2B cloud (your host is safe)` → color="#30d158" (reassuring green)

#### State: /yolo mode — no dialogs, show notice instead

```
  ⚡ --yolo mode  ·  permission gates disabled  ·  you asked for this
```

- Full line → color="#ff9f0a" italic, appears once at startup, stays dim

#### Implementation:

```tsx
export function PermissionDialog({
  request,
  onAllow,
  onAllowAlways,
  onDeny,
}: PermissionDialogProps) {
  const cols = process.stdout.columns || 80;
  const isDestructive = request.type === "delete" || request.type === "shell";
  const borderColor = isDestructive ? "#ff3b30" : "#ff9f0a";

  return (
    <Box flexDirection="column" marginY={1}>
      <Text color={borderColor}>{"╔" + "═".repeat(cols - 2) + "╗"}</Text>
      <Text color={borderColor}>{"║" + " ".repeat(cols - 2) + "║"}</Text>
      {/* Title */}
      <Box>
        <Text color={borderColor}>║ </Text>
        <Text color={borderColor} bold>
          {getIcon(request.type)} {getTitle(request)}
        </Text>
        <Spacer />
        <Text color={borderColor}> ║</Text>
      </Box>
      {/* ... fields ... */}
      {/* Actions */}
      <Box>
        <Text color={borderColor}>║ </Text>
        <Text backgroundColor="#30d158" color="#201d1d">
          {" "}
          y{" "}
        </Text>
        <Text color="#9a9898"> allow once </Text>
        <Text backgroundColor="#007aff" color="#201d1d">
          {" "}
          a{" "}
        </Text>
        <Text color="#9a9898"> always allow </Text>
        <Text backgroundColor="#ff3b30" color="#fdfcfc">
          {" "}
          n{" "}
        </Text>
        <Text color="#9a9898"> deny</Text>
        <Spacer />
        <Text color={borderColor}>║</Text>
      </Box>
      <Text color={borderColor}>{"╚" + "═".repeat(cols - 2) + "╝"}</Text>
    </Box>
  );
}
```

---

### 5.7 INPUT AREA

**File:** `src/ui/components/InputArea.tsx`

The input is the user's primary interaction point. When focused (always), it
gets the amber accent border.

#### State: IDLE INPUT (cursor waiting)

```
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  ┃  ▋                                                                   ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

- Heavy border → color="#e8a020" (amber — this is the focus point)
- `▋` cursor → color="#e8a020", blinking

#### State: TYPING — TEXT ENTERED

```
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  ┃  build me a complete auth system with JWT refresh▋                   ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

#### State: TYPING — SLASH COMMAND (autocomplete)

When user types `/`, an autocomplete overlay appears ABOVE the input:

```
  ┌─────────────────────────────────────────────────────────────────────┐
  │  /btw         Tell the agent something without interrupting         │
  │  /codereview  Run a full code review on the current changes         │
  │  /commit      Smart commit with generated message                   │
  │  /compact     Summarize conversation, reset context                 │
  │  /cyber       Run security analysis in E2B sandbox                  │
  │  /pet         Hatch or interact with your companion                 │
  │  /help        Show all commands                                     │
  └─────────────────────────────────────────────────────────────────────┘
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  ┃  /▋                                                                  ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

Autocomplete color spec:

- Box border → color="#4a4646"
- `/btw` → color="#e8a020" bold (command trigger, amber)
- Description → color="#6e6e73"
- HOVERED row → backgroundColor="#2a2525" (elevated)
- SELECTED row → backgroundColor="#302c2c" with `/btw` color="#e8a020"

#### State: TYPING — @-MENTION (agent targeting)

```
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  ┃  @▋                                                                  ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

Same autocomplete pattern but shows active agents:

```
  ┌─────────────────────────────────────────────────────────────────────┐
  │  @main        ◉ working  claude-opus-4-6                            │
  │  @frontend    ◉ working  kimi-k2-s                                  │
  │  @backend     ◉ thinking  gpt-5.2-codex                             │
  └─────────────────────────────────────────────────────────────────────┘
```

#### State: AGENT RUNNING (input locked — agent is mid-stream)

```
  ┌─────────────────────────────────────────────────────────────────────┐
  │  esc to interrupt  ·  ctrl+c to hard stop  ·  /btw to inject note   │
  └─────────────────────────────────────────────────────────────────────┘
```

- Border → color="#4a4646" (dimmed — input is locked)
- All text → color="#6e6e73"
- `esc to interrupt` → color="#ff9f0a" (actionable, orange)

---

### 5.8 STATUS BAR

**File:** `src/ui/panels/StatusBar.tsx`
**Height:** 3 lines (border + content + nothing — abuts terminal bottom)

#### State: NORMAL

```
─────────────────────────────────────────────────────────────────────────────
  capy-gold  ·  claude-opus-4-6  ·  ↑2.4k ↓8.1k tokens  ·  🐾 Pip  zzzz
```

Color spec:

- `capy-gold` → color="#e8a020" (theme name, amber)
- `·` → color="#4a4646"
- `claude-opus-4-6` → color="#007aff" (model always blue)
- `·` → color="#4a4646"
- `↑2.4k ↓8.1k tokens` → color="#9a9898"
- `·` → color="#4a4646"
- `🐾 Pip` → color="#e8a020" (pet name in amber)
- `zzzz` → color="#4a4646" (pet is sleeping, idle state)

#### State: AGENTS ACTIVE — LIVE STATS

```
─────────────────────────────────────────────────────────────────────────────
  capy-gold  ·  3 agents  ·  ↑12.1k ↓34.8k tokens  ·  🐾 Pip  !!!   ctrl+c
```

- `3 agents` → color="#e8a020" (amber, prominent)
- `!!!` → color="#ff9f0a" (pet excited, orange)
- `ctrl+c` → color="#ff3b30" (hint to stop, red)

#### State: /cyber MODE

```
─────────────────────────────────────────────────────────────────────────────
  🔴 CYBER MODE  ·  E2B sandbox active  ·  findings: 3  ·  claude-opus-4-6
```

- `🔴 CYBER MODE` → color="#ff3b30" bold (dangerous, prominent)
- `E2B sandbox active` → color="#30d158" (reassuring green)
- `findings: 3` → color="#ff9f0a" (warning)

---

### 5.9 AGENT CHATTER PANEL

**File:** `src/ui/panels/AgentChatterPanel.tsx`
**Width:** 40 characters fixed | **Activation:** `/chatter` toggle

This is a vertical sidebar showing real-time inter-agent messages.
It has its own border on the left side to separate from the main chat.

#### Layout:

```
│                                        │  chatter                          │
│  MAIN CHAT AREA                        ├───────────────────────────────────┤
│                                        │                                   │
│                                        │  main → frontend                  │
│                                        │  Start building ProtectedRoute    │
│                                        │  after I finish useAuth.          │
│                                        │                                   │
│                                        │  frontend → main                  │
│                                        │  Blocked: need auth hook          │
│                                        │  interface. Which file?           │
│                                        │                                   │
│                                        │  main → frontend                  │
│                                        │  See src/hooks/useAuth.ts —       │
│                                        │  just finished it.                │
│                                        │                                   │
│                                        │  frontend                         │
│                                        │  Reading useAuth.ts... ok         │
│                                        │  building ProtectedRoute now.     │
│                                        │                                   │
```

Color spec:

- `chatter` header → color="#9a9898" bold
- Panel left border → color="#4a4646"
- `main → frontend` sender line → sender color + `→` color="#4a4646" + recipient color
- Message body → color="#9a9898"
- `Blocked:` → color="#ff9f0a"
- Solo agent name (no recipient) → just agent color (broadcasting to all)

#### Chatter Entry Rendering:

```tsx
function ChatterEntry({ entry }: { entry: ChatterMessage }) {
  const fromColor = AGENT_COLORS[entry.from];
  const toColor = entry.to ? AGENT_COLORS[entry.to] : null;

  return (
    <Box flexDirection="column" marginBottom={1}>
      <Box>
        <Text color={fromColor}>{entry.from}</Text>
        {toColor && (
          <>
            <Text color="#4a4646"> → </Text>
            <Text color={toColor}>{entry.to}</Text>
          </>
        )}
      </Box>
      <Text color="#9a9898" wrap="wrap">
        {entry.message}
      </Text>
    </Box>
  );
}
```

---

### 5.10 PET DISPLAY & THOUGHT BUBBLES

**File:** `src/ui/components/PetDisplay.tsx` + `ThoughtBubble.tsx`

The pet appears as ASCII art in the status bar area AND shows thought bubbles
as temporary overlays above the input when it has something to say.

#### Pet ASCII examples (must fit in ~10 chars wide × 5 lines tall):

```
CAPYBARA (Legendary — the rarest):
  ╭──────╮
  │ ≽ ≼  │ 🐾
  │  ᵔᴥᵔ │
  ╰──────╯
  Pip

DUCK (Common):
  ╭────╮
  │(•>  │
  │ ( > │
  ╰────╯
  Quill
```

#### Thought Bubble — appears above input, auto-dismisses after 6s:

```
                                ╭────────────────────────────────────────╮
                                │  💭  you've been in this file for 20   │
                                │      minutes. maybe commit what you    │
                                │      have? — Pip                       │
                                ╰────────────────────────────────────────╯
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  ┃  ▋                                                                    ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

Color spec:

- Bubble border → color="#9a9898"
- `💭` → emoji
- Text → color="#9a9898" italic
- `— Pip` (pet attribution) → color="#e8a020" (amber, pet name)
- Bubble fades in: start with color="#4a4646", transition to "#9a9898"
- Auto-dismiss: reverse fade back to "#4a4646" then unmount

#### Pet Hatching Animation (/pet command):

```
  ╭──────────────────────────────────────────────────────────────────╮
  │                                                                  │
  │                    ╭──────────────────╮                          │
  │                    │  ╭────────────╮  │                          │
  │                    │  │ 🥚         │  │                          │
  │                    │  │    ...     │  │                          │
  │                    │  ╰────────────╯  │                          │
  │                    ╰──────────────────╯                          │
  │                                                                  │
  │            a new companion is hatching...                        │
  │                                                                  │
  ╰──────────────────────────────────────────────────────────────────╯
```

Then egg cracks, ascii art appears, pet name is revealed with amber flash.

---

### 5.11 ONBOARDING / TRUST PROMPT

**File:** `src/cli/onboarding.ts`

This appears on FIRST RUN. It's not Ink — it's a full-terminal takeover using
readline. But if implemented in Ink, it looks like this:

```

  ┌──────────────────────────────────────────────────────────────────────┐
  │                                                                      │
  │   🐾  capy — Trust this folder?                                      │
  │                                                                      │
  │   /Users/josiah/projects/my-saas-app                                 │
  │                                                                      │
  │   Capy will read files in this folder to build context.              │
  │   Only trust folders you own and understand.                         │
  │                                                                      │
  │   [ y ] Yes, I trust this folder        [ n ] No, cancel             │
  │                                                                      │
  └──────────────────────────────────────────────────────────────────────┘

```

Color spec:

- Border → color="#4a4646"
- `🐾  capy` → color="#e8a020" bold
- `Trust this folder?` → color="#fdfcfc" bold
- Path → color="#9a9898"
- Body text → color="#9a9898"
- `[ y ]` → backgroundColor="#e8a020" color="#201d1d" bold
- `[ n ]` → color="#9a9898" (dim — not recommended action)

---

### 5.12 FAILOVER NOTIFICATION

Appears inline in the chat, NOT as a dialog. It's a system notification line:

```
  ─────────────────────────────────────────────────────────────────────────
  ⚡  claude-opus-4-6 rate limited → routing to gemini-3.1-pro  ·  seamless
  ─────────────────────────────────────────────────────────────────────────
```

- `⚡` → color="#ff9f0a"
- `claude-opus-4-6` → color="#007aff"
- ` rate limited` → color="#ff9f0a"
- `→` → color="#4a4646"
- `gemini-3.1-pro` → color="#007aff"
- `seamless` → color="#30d158"
- Thin horizontal rules → color="#4a4646"
- Full line gets color="#2a2525" background to stand out from chat

---

## PART 6: ANIMATION SPECIFICATIONS

Ink supports animation via state + useEffect intervals. Here are all animated
elements with their exact timing:

```typescript
// src/ui/constants/animations.ts

export const ANIMATION = {
  // Spinner frames per second
  spinnerFps: 10, // 100ms — working spinner (braille)
  thinkingFps: 2.5, // 400ms — thinking dots
  waitingFps: 1.5, // 667ms — waiting pulse
  cursorFps: 2, // 500ms — streaming cursor blink

  // Auto-dismiss timings
  petBubbleMs: 6000, // pet thought bubble lives for 6 seconds
  failoverNoticeMs: 4000, // failover banner, then disappears
  systemNoticeMs: 3000, // generic system notices

  // Transition timings (achieved via color cycling)
  fadeInSteps: ["#4a4646", "#6e6e73", "#9a9898"], // for appearing elements
  fadeOutSteps: ["#9a9898", "#6e6e73", "#4a4646"], // for disappearing elements
  stepMs: 120, // ms per fade step
} as const;
```

---

## PART 7: THE THEME ENGINE

The theme is runtime-swappable via `/theme [name]`. Every color value in the
UI comes from the theme object — never hardcoded except in the theme files.

### 7.1 Theme Interface

```typescript
// src/ui/themes/theme.types.ts
export interface CapyTheme {
  name: string; // 'capy-gold', 'midnight', etc.

  // Surfaces
  bg: string;
  bgElevated: string;
  bgSurface: string;

  // Text
  text: string;
  textSec: string;
  textMuted: string;
  textDim: string;

  // Accent (the identity color of the theme)
  accent: string;
  accentBright: string;
  accentDim: string;

  // Semantic (keep Apple HIG values or theme can override)
  blue: string;
  green: string;
  red: string;
  orange: string;
  purple: string;

  // Agent role colors (themes CAN override these)
  agents: {
    main: string;
    frontend: string;
    backend: string;
    database: string;
    testing: string;
    security: string;
    docs: string;
    researcher: string;
  };
}
```

### 7.2 Theme Presets (ship all of these)

```typescript
// midnight.ts — deep space, no warmth, electric blue accent
export const midnight: CapyTheme = {
  name: "midnight",
  bg: "#0a0a0f",
  bgElevated: "#12121a",
  bgSurface: "#1a1a28",
  text: "#e8e8f0",
  textSec: "#8888a8",
  textMuted: "#555568",
  textDim: "#2a2a3a",
  accent: "#4488ff",
  accentBright: "#66aaff",
  accentDim: "#224488",
  // ... semantic same
};

// hacker-green.ts — classic terminal green on black
export const hackerGreen: CapyTheme = {
  name: "hacker-green",
  bg: "#000f00",
  bgElevated: "#001a00",
  bgSurface: "#002800",
  text: "#00ff41",
  textSec: "#00aa2a",
  textMuted: "#006618",
  textDim: "#002200",
  accent: "#00ff41",
  accentBright: "#88ffaa",
  accentDim: "#004410",
  // ...
};

// snow.ts — inverted light mode, warm paper
export const snow: CapyTheme = {
  name: "snow",
  bg: "#f5f0eb",
  bgElevated: "#ede8e3",
  bgSurface: "#e5e0da",
  text: "#201d1d",
  textSec: "#6b6663",
  textMuted: "#9e9a96",
  textDim: "#c8c4c0",
  accent: "#a05020",
  // ...
};

// ember.ts — deep red, glowing coals
export const ember: CapyTheme = {
  name: "ember",
  bg: "#1a0a0a",
  bgElevated: "#2a1010",
  bgSurface: "#3a1818",
  text: "#fdf0e8",
  textSec: "#cc8866",
  textMuted: "#884433",
  textDim: "#441818",
  accent: "#ff4422",
  // ...
};

// obsidian.ts — volcanic, subtle purple undertone
export const obsidian: CapyTheme = {
  name: "obsidian",
  bg: "#13111a",
  bgElevated: "#1e1a28",
  bgSurface: "#2a2438",
  text: "#f0eeff",
  textSec: "#9988bb",
  textMuted: "#665577",
  textDim: "#332244",
  accent: "#aa88ff",
  // ...
};
```

---

## PART 8: /CYBER MODE VISUAL TREATMENT

When the user runs `/cyber`, the entire UI shifts to a distinct visual state
that communicates "we're in security mode now."

### Header changes:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🔴 CYBER  ·  my-saas-app   ·   ◉ security  ·  E2B sandbox active           │
└─────────────────────────────────────────────────────────────────────────────┘
```

- `🔴 CYBER` → color="#ff3b30" bold (replaces normal `🐾 capy`)
- `E2B sandbox active` → color="#30d158"

### Tool calls in /cyber mode get RED borders:

```
  ╭─ run_command ─ [E2B SANDBOX] ────────────────────────────────────────────╮
  │  ⚡ running  npm audit --json                                             │
  ╰──────────────────────────────────────────────────────────────────────────╯
```

- `[E2B SANDBOX]` tag → color="#ff3b30" bold
- Box border → color="#ff3b30" (red, danger mode)

### Findings display:

```
  ╭─ Security Findings ──────────────────────────────────────────────────────╮
  │                                                                          │
  │  CRITICAL  Prototype pollution in lodash ≤4.17.20          CVE-2021-XXXX │
  │  HIGH      SQL injection via unsanitized req.query.id                    │
  │  MEDIUM    JWT secret hardcoded in src/config/index.ts                   │
  │                                                                          │
  │  3 findings  ·  1 critical  ·  1 high  ·  1 medium                       │
  │                                                                          │
  ╰──────────────────────────────────────────────────────────────────────────╯
```

- `CRITICAL` → backgroundColor="#ff3b30" color="#fdfcfc"
- `HIGH` → color="#ff3b30" bold
- `MEDIUM` → color="#ff9f0a"
- Finding text → color="#fdfcfc"
- CVE tag → color="#9a9898"
- Summary line → mixed colors matching severity

---

## PART 9: WELCOME MESSAGE (First run)

After onboarding completes, this appears ONCE before the first prompt:

```

  ┌──────────────────────────────────────────────────────────────────────┐
  │                                                                      │
  │          ░█▀▀░█▀█░█▀█░█░█                                            │
  │          ░█░░░█▀█░█▀▀░░█░                                            │
  │          ░▀▀▀░▀░▀░▀░░░░▀░                                            │
  │                                                                      │
  │   the agentic coding harness  ·  v1.0.0  ·  mit                     │
  │                                                                      │
  │   project   my-saas-app  (node.js, react, supabase detected)         │
  │   model     claude-opus-4-6                                          │
  │   memory    no existing codebase index — building now...             │
  │   pet       🐾 Pip (Capybara, Legendary) says hello!                 │
  │                                                                      │
  │   type /help for commands · /pet to see Pip · /theme to change look  │
  │                                                                      │
  └──────────────────────────────────────────────────────────────────────┘

```

Color spec:

- ASCII logo → color="#e8a020" (amber, brand identity)
- `the agentic coding harness` → color="#9a9898"
- `v1.0.0` → color="#6e6e73"
- `mit` → color="#6e6e73"
- Labels (`project`, `model`, etc.) → color="#9a9898"
- Values → color="#fdfcfc"
- `(node.js, react, supabase detected)` → color="#30d158" (detection = success)
- `building now...` → color="#e8a020" + Spinner
- `/help`, `/pet`, `/theme` → color="#e8a020"

---

## PART 10: CRITICAL IMPLEMENTATION RULES

### 10.1 Never Do These:

```
❌ Never use hardcoded color strings anywhere except theme preset files
   Use: theme.accent   Not: '#e8a020'

❌ Never use process.exit() — use proper cleanup
❌ Never render a blank screen during loading — always show a placeholder
❌ Never show raw stack traces to the user — humanize all errors
❌ Never use emoji that don't render in all terminals (stick to the list below)

SAFE EMOJI for terminals:
✓ 🐾 ⚡ 🔍 🧠 💬 🤖 🗑 ✏️  📂 🔴 🥚 💭 ✓ ✕ ·
```

### 10.2 Always Do These:

```
✅ Every component reads colors from the theme context — never hardcode
✅ Every border uses BORDERS constants, never raw characters
✅ Every spinner uses the ANIMATION constants for timing
✅ Every agent always has its role color — no defaults to gray unless it's the
   docs agent specifically
✅ Every error state shows: what went wrong, which agent, a suggested fix
✅ Every tool call that modifies the filesystem shows the file path prominently
✅ Terminal width (process.stdout.columns) is read on every render for panels
   that need to stretch full-width
```

### 10.3 Performance Rules:

```typescript
// Use Ink's <Static> for completed messages — they should NOT re-render
// Only the current streaming message + input area should re-render

// WRONG — causes whole list to re-render on every stream update:
<Box>{messages.map(m => <Message key={m.id} message={m} />)}</Box>

// RIGHT — historical messages are static, only the active one updates:
<Static items={completedMessages}>
  {(message) => <Message key={message.id} message={message} />}
</Static>
<Message message={streamingMessage} />  {/* this one re-renders */}
```

### 10.4 Width Handling:

```typescript
// ALWAYS get terminal width dynamically — it can change on resize
const { columns } = useStdout();
const panelWidth = Math.min(columns, 120); // cap at 120 for very wide terminals
const mainChatWidth = chatterOpen ? panelWidth - 40 : panelWidth;

// For full-width dividers:
const divider = "─".repeat(columns - 1);

// Never hardcode 80 — always use columns
```

---

## PART 11: SAMPLE FULL SESSION (Reference Screenshot Target)

This is what a typical Capy session looks like after the system is built.
Use this as the quality bar.

```
─────────────────────────────────────────────────────────────────────────────
  🐾 capy  ·  my-saas-app   ·   ◉ main  ◉ frontend  ◉ backend
─────────────────────────────────────────────────────────────────────────────

  you  09:14

  build me a complete auth system: JWT refresh tokens,
  protected routes, and a login/register UI

  main  09:14  claude-opus-4-6

  Planning auth implementation across frontend and backend.
  Spawning two agents now.

  ✓ spawn_agent · @backend  (JWT middleware, refresh endpoint)
  ✓ spawn_agent · @frontend (login UI, ProtectedRoute wrapper)

  backend  09:14  gpt-5.2-codex

  Starting JWT implementation.

  ╭─ write_file ─────────────────────────────────────────────────────╮
  │  ✏️  writing  src/middleware/auth.middleware.ts                    │
  ╰──────────────────────────────────────────────────────────────────╯

  ✓ write_file · src/middleware/auth.middleware.ts  (+89 lines)

  frontend  09:15  kimi-k2-s

  Building login UI and ProtectedRoute.

  ✓ write_file · src/components/LoginForm.tsx  (+134 lines)
  ✓ write_file · src/components/ProtectedRoute.tsx  (+47 lines)

  main  09:15  claude-opus-4-6

  Both agents completed their tracks. Auth system is ready.
  Run /codereview to verify or just test it.

─────────────────────────────────────────────────────────────────────────────
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  ┃  ▋                                                                    ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
─────────────────────────────────────────────────────────────────────────────
  capy-gold  ·  claude-opus-4-6  ·  ↑18.4k ↓52.1k tokens  ·  🐾 Pip  !!!
```

That is the target. If your output looks worse than this — redo it.

---

## PART 12: HOW TO USE THIS DOCUMENT

1. Read all 12 parts before writing code. Do not skip.
2. Start with `src/ui/themes/presets/capy-gold.ts` — get the colors right first.
3. Build `src/ui/constants/borders.ts` next — get structure right.
4. Then build components in this order:
   - AgentBadge (used everywhere, needs to work first)
   - StatusBar (simple, validates theme is working)
   - HeaderBar (validates layout)
   - InputArea (validates interaction)
   - Message (validates the core chat loop)
   - ToolCall (most complex, do last among basics)
   - PermissionDialog (modal, last)
5. After each component, run `capy` and verify it matches the mockups above.
6. If something looks wrong, fix the theme or border constants — don't hack
   individual components with one-off colors.

The goal is a UI where every screen state looks intentional, polished, and
premium. A user should look at this terminal and feel like they're using
something built by people who care deeply. Because you do.

---

_End of CAPY Codex Design System · v1.0.0-alpha_

```

```
