# CAPY — DESIGN ADDITIONS PROMPT

## Feed this to Codex AFTER the main design system document.

## These are ADDITIVE instructions. The main CAPY_CODEX_DESIGN_SYSTEM.md still applies.

---

## ADDITION 1: THE CAPY ASCII LOGO

The Capy ASCII art logo must be BIG, colored, and unmistakable. It appears in
two places:

1. The welcome screen (full large version, centered)
2. The header bar (compact inline version, replaces plain "capy" text)

---

### 1.1 FULL LOGO — Welcome Screen Version

This is the large version shown on first launch and via the `/logo` easter egg.
Render each segment in a different amber/gold shade for a gradient-like effect.

```
  ██████╗ █████╗ ██████╗ ██╗   ██╗
  ██╔════╝██╔══██╗██╔══██╗╚██╗ ██╔╝
  ██║     ███████║██████╔╝ ╚████╔╝
  ██║     ██╔══██║██╔═══╝   ╚██╔╝
  ╚██████╗██║  ██║██║        ██║
   ╚═════╝╚═╝  ╚═╝╚═╝        ╚═╝
```

**Color treatment — apply per character column for a left-to-right gradient:**

- Columns 1-8: color="#a06c10" (dim amber, far left)
- Columns 9-16: color="#c8890e" (mid amber)
- Columns 17-24: color="#e8a020" (bright amber, center)
- Columns 25-32: color="#f5b840" (peak gold)
- Columns 33+: color="#e8a020" (back to standard amber)

**Below the logo, on the next line:**

```
  the agentic coding harness  ·  v1.0.0  ·  mit  ·  open source
```

color="#6e6e73" — full line dimly muted, lets the logo breathe

**Tagline below that:**

```
  any model. any project. one harness.
```

color="#9a9898" — slightly brighter than the version line

**Implementation:**

```tsx
// src/ui/components/CapyLogo.tsx
import { Box, Text } from "ink";

const LOGO_LINES = [
  "  ██████╗ █████╗ ██████╗ ██╗   ██╗",
  "  ██╔════╝██╔══██╗██╔══██╗╚██╗ ██╔╝",
  "  ██║     ███████║██████╔╝ ╚████╔╝ ",
  "  ██║     ██╔══██║██╔═══╝   ╚██╔╝  ",
  "  ╚██████╗██║  ██║██║        ██║   ",
  "   ╚═════╝╚═╝  ╚═╝╚═╝        ╚═╝  ",
];

// Color stops for the gradient across character positions
function getGradientColor(charIndex: number, lineLength: number): string {
  const ratio = charIndex / lineLength;
  if (ratio < 0.2) return "#a06c10";
  if (ratio < 0.4) return "#c8890e";
  if (ratio < 0.6) return "#e8a020";
  if (ratio < 0.8) return "#f5b840";
  return "#e8a020";
}

export function CapyLogoFull() {
  return (
    <Box flexDirection="column" alignItems="center" paddingY={1}>
      {LOGO_LINES.map((line, lineIndex) => (
        <Box key={lineIndex}>
          {line.split("").map((char, charIndex) => (
            <Text
              key={charIndex}
              color={
                char !== " "
                  ? getGradientColor(charIndex, line.length)
                  : undefined
              }
            >
              {char}
            </Text>
          ))}
        </Box>
      ))}
      <Box marginTop={1}>
        <Text color="#6e6e73">
          the agentic coding harness · v1.0.0 · mit · open source
        </Text>
      </Box>
      <Text color="#9a9898">any model. any project. one harness.</Text>
    </Box>
  );
}
```

---

### 1.2 COMPACT INLINE LOGO — Header Bar Version

Used in the top header bar replacing the plain `capy` text. Fits in one line.

```
▓█▀▀ ▓█▀█ ▓█▀█ ▓█ ▓█
░█   ░█▀█ ░█▀▀  ░▀█░
░▀▀▀ ░▀░▀ ░▀     ░▀
```

That's three lines — too tall for a 1-line header. For the header, use
a single-line pixel-style rendering instead:

```
[C][A][P][Y]
```

Rendered as:

```tsx
export function CapyLogoInline() {
  // Blocky single-line logo using filled unicode blocks
  const letters = [
    { char: "▐█▌", label: "C" },
    { char: "█▀█", label: "A" },
    { char: "█▀▀", label: "P" },
    { char: "▀▄▀", label: "Y" },
  ];
  // Simple version — use this in the header:
  return (
    <Text color="#e8a020" bold>
      ⬡ CAPY
    </Text>
    // ⬡ is a hexagonal gem shape — unique, geometric, works in all terminals
  );
}
```

For the header specifically, use:

```
⬡ CAPY
```

- `⬡` → color="#f5b840" (bright gold — the gem/claw mark)
- `CAPY` → color="#e8a020" bold (standard amber)

This reads instantly and looks like a proper logomark. The hex symbol is the
brand icon. It's geometric, unique, and always renders.

Alternatively — if terminal supports it — use:

```
◈ CAPY
```

- `◈` = a diamond with center dot — also works as an icon

Test both in the target terminal. Use whichever renders cleanly.

---

### 1.3 LOADING LOGO — Startup Animation

When Capy first launches, before the welcome screen, show a brief logo
animation (500ms total). Do NOT show a blank screen during startup.

```
Frame 1 (0ms):     color="#2a2525"
  ██████╗ █████╗ ██████╗ ██╗   ██╗

Frame 2 (150ms):   color="#4a4646"
  ██████╗ █████╗ ██████╗ ██╗   ██╗

Frame 3 (300ms):   color="#a06c10"
  ██████╗ █████╗ ██████╗ ██╗   ██╗

Frame 4 (500ms):   full gradient version (as above)
  → transition into welcome screen
```

This gives the logo a "power on" feel — dims to full brightness in 4 frames.

---

## ADDITION 2: PET IN THE INPUT AREA

The pet does NOT live in the status bar. The pet LIVES in the input area —
sitting at the far right end of the input box, always visible, always watching.

### 2.1 Layout

```
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━┓
  ┃  ▋                                                      ┃  (•ᴥ•)    ┃
  ┃                                                         ┃  Pip      ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┻━━━━━━━━━━━┛
```

The input box is SPLIT into two sections:

- Left: the text input field (flexGrow, takes all remaining width)
- Right: the pet compartment (fixed 12 characters wide)
- They share the same heavy amber border (`┏━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┓`)
- The vertical `┃` divider separates them
- At bottom the `┻` T-junction connects both sections

### 2.2 Pet Compartment States

**IDLE — pet is resting:**

```
  ┃  (•ᴥ•)    ┃
  ┃  Pip      ┃
```

- Pet emoji/ascii → color="#9a9898"
- Pet name → color="#e8a020" (amber — pet name always amber)

**THINKING — agent is running, pet is watching:**

```
  ┃  (oᴥo)    ┃
  ┃  Pip  👀  ┃
```

- Pet face changes to wide-eyed → color="#e8a020" (watching = excited)
- `👀` → appears when agent is actively running

**AGENT WORKING — pet cheering:**

```
  ┃  (^ᴥ^)    ┃
  ┃  Pip  !   ┃
```

- Face → happy, color="#f5b840"
- `!` → color="#e8a020"

**ERROR / FAILURE STATE:**

```
  ┃  (×ᴥ×)    ┃
  ┃  Pip  oof ┃
```

- Face → X eyes, color="#ff3b30"
- `oof` → color="#ff3b30"

**BLOCKED STATE:**

```
  ┃  (·ᴥ·)    ┃
  ┃  Pip  ...  ┃
```

- Neutral face, color="#ff9f0a"
- `...` → color="#ff9f0a", slowly animates (dot by dot)

**SUCCESS / SHIP STATE:**

```
  ┃  (★ᴥ★)   ┃
  ┃  Pip  ✓   ┃
```

- Star eyes, color="#f5b840"
- `✓` → color="#30d158"

**/cyber MODE:**

```
  ┃  (>ᴥ<)    ┃
  ┃  Pip  !!! ┃
```

- Alert face, color="#ff3b30"

**NO PET (before /pet is run):**

```
  ┃  [ /pet ] ┃
  ┃           ┃
```

- color="#4a4646" — dim hint to hatch a pet

### 2.3 Thought Bubbles from the Input Position

When the pet has something to say, the bubble pops up ABOVE the input box,
anchored to the right side where the pet sits:

```
                                          ╭──────────────────────────────╮
                                          │  💭  commit what you have.   │
                                          │      — Pip                   │
                                          ╰──────────────────────────────╯
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━┓
  ┃  ▋                                                       ┃  (★ᴥ★)   ┃
  ┃                                                          ┃  Pip  ✓  ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┻━━━━━━━━━━━┛
```

The bubble is right-aligned and appears above the pet compartment.
Auto-dismisses after 6 seconds. Never interrupts typing.

### 2.4 Implementation

```tsx
// src/ui/components/InputArea.tsx
export function InputArea({ petState, petName, petFace }: InputAreaProps) {
  const cols = process.stdout.columns || 80;
  const petWidth = 12;
  const inputWidth = cols - petWidth - 4; // account for borders

  return (
    <Box flexDirection="column">
      {petState.thoughtBubble && (
        <PetThoughtBubble
          message={petState.thoughtBubble}
          petName={petName}
          rightAligned
        />
      )}
      {/* Main input row */}
      <Box>
        {/* Top border */}
        <Text color="#e8a020">
          {"┏" + "━".repeat(inputWidth) + "┳" + "━".repeat(petWidth) + "┓"}
        </Text>
      </Box>
      <Box>
        {/* Input field */}
        <Text color="#e8a020">┃</Text>
        <TextInput
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSubmit}
        />
        <Text color="#e8a020">┃</Text>
        {/* Pet compartment */}
        <Box width={petWidth} flexDirection="column" alignItems="center">
          <Text color={getPetColor(petState.mood)}>{petFace}</Text>
          <Box>
            <Text color="#e8a020">{petName}</Text>
            {petState.indicator && (
              <Text color={getPetColor(petState.mood)}>
                {" "}
                {petState.indicator}
              </Text>
            )}
          </Box>
        </Box>
        <Text color="#e8a020">┃</Text>
      </Box>
      <Box>
        {/* Bottom border */}
        <Text color="#e8a020">
          {"┗" + "━".repeat(inputWidth) + "┻" + "━".repeat(petWidth) + "┛"}
        </Text>
      </Box>
    </Box>
  );
}
```

---

## ADDITION 3: EXTRA DESIGN TIPS

These are the details that separate a polished TUI from a generic one.
Every single one of these must be implemented.

---

### 3.1 The Verb System — Agent Action Labels

When an agent is working, a verb appears in the tool call block.
Make them memorable, funny, and varied. Rotate through these 20 verbs:

```typescript
// src/ui/constants/verbs.ts
// These rotate based on: hash of tool name + session time
// So the same tool doesn't always show the same verb

export const AGENT_VERBS = [
  "discombobulating", // general confusion energy
  "demolishing", // for delete operations
  "aura farming", // when agent is on a roll
  "gooning", // deep focus mode
  "destroying the codebase", // writing a lot of files
  "speedrunning", // when running fast
  "manifesting", // writing new files
  "touching grass", // when reading docs/web
  "cooking", // when building something complex
  "no-scoping", // when it skips a step and still works
  "vibing", // idle + light work
  "sending it", // --yolo mode specifically
  "brainrotting", // memory queries
  "sigma grinding", // long running tasks
  "going goblin mode", // when running tests at 2am
  "getting built different", // when a complex task succeeds fast
  "eating good", // successful tool call
  "locking in", // multi-step long task
  "on god", // when writing security code
  "not missing", // when all tests pass on first run
] as const;

// Shown under the tool call box, replacing the static "working" label:
// Example:
//   ╭─ write_file ──────────────────╮
//   │  ✏️  src/api/auth.ts           │
//   ╰──────────────────────────────╯
//   backend is cooking...
//
// Color: color="#6e6e73" italic — dim, doesn't distract from the tool call
// Format: "[agent_role] is [verb]..."
```

**Verb selection logic:**

```typescript
function getVerb(
  toolName: string,
  agentRole: string,
  timestamp: number,
): string {
  // Semantic bias: certain verbs make more sense for certain tools
  const toolBias: Record<string, string[]> = {
    delete_file: ["demolishing", "destroying the codebase", "sending it"],
    write_file: ["manifesting", "cooking", "locking in", "building different"],
    run_command: [
      "no-scoping",
      "speedrunning",
      "sigma grinding",
      "going goblin mode",
    ],
    web_search: ["touching grass", "brainrotting"],
    spawn_agent: ["aura farming", "cooking"],
    query_memory: ["brainrotting", "vibing"],
  };

  const candidates = toolBias[toolName] ?? AGENT_VERBS;
  const index = (timestamp + agentRole.length) % candidates.length;
  return candidates[index];
}
```

**Display format:**

```
  backend is cooking...
```

Appears on a new line immediately below the closing `╰───╯` of the tool call.
Disappears when the tool call collapses to the single-line `✓` format.

---

### 3.2 The Live Context Counter

In the header bar, show a live context fill meter. This tells the user exactly
how full the context window is before hitting compaction.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ⬡ CAPY  ·  my-saas-app   ·   ◉ main  ◉ frontend  ·  ctx [████░░░░] 52%   │
└─────────────────────────────────────────────────────────────────────────────┘
```

```typescript
function ContextMeter({ usedTokens, maxTokens }: { usedTokens: number, maxTokens: number }) {
  const pct = usedTokens / maxTokens;
  const meterWidth = 8;
  const filled = Math.round(pct * meterWidth);
  const empty = meterWidth - filled;
  const bar = '█'.repeat(filled) + '░'.repeat(empty);

  const color = pct < 0.6 ? '#30d158'   // green — plenty of space
              : pct < 0.8 ? '#ff9f0a'   // orange — getting full
              : '#ff3b30';              // red — almost full

  return (
    <Box>
      <Text color="#4a4646">ctx </Text>
      <Text color="#4a4646">[</Text>
      <Text color={color}>{bar}</Text>
      <Text color="#4a4646">] </Text>
      <Text color={color}>{Math.round(pct * 100)}%</Text>
    </Box>
  );
}
```

When context hits 80%+, also show a dim warning in the chat:

```
  · context window is 80% full  ·  /compact to reset cleanly  ·
```

color="#4a4646" — very dim, not intrusive, but there if the user looks.

---

### 3.3 The Sync Pulse

When the context sync bus fires (an agent made a file change that other
agents need to know about), show a brief single-line pulse in the chat:

```
  ≈  backend wrote src/api/auth.ts  →  frontend notified
```

- `≈` → color="#4a4646" (wave symbol — this is a sync event, not a message)
- `backend` → color="#30d158" (backend's green)
- `wrote src/api/auth.ts` → color="#6e6e73"
- `→  frontend notified` → color="#007aff" (frontend's blue)
- Full line: color="#2a2525" background, 1px elevated

This line auto-fades from "#6e6e73" → "#4a4646" → hidden over 3 seconds.
It should never pile up — only the MOST RECENT sync event is shown.

---

### 3.4 Empty State — No Messages Yet

When the chat panel has no messages (first session, or after `/clear`),
show a beautiful empty state instead of a blank area:

```

                         ⬡ CAPY

               the agentic coding harness

       ┌──────────────────────────────────────┐
       │                                      │
       │   tell me what you're building       │
       │   and i'll handle the rest.          │
       │                                      │
       └──────────────────────────────────────┘

       /help for commands  ·  /pet to hatch a companion

```

Color spec:

- `⬡ CAPY` → color="#e8a020" bold
- `the agentic coding harness` → color="#4a4646"
- Inner box border → color="#302c2c"
- `tell me what you're building` → color="#9a9898"
- `and i'll handle the rest.` → color="#6e6e73"
- Hint line → color="#4a4646"

This empty state disappears the moment the first message is sent.

---

### 3.5 Model Name Formatting

Model names must always be formatted consistently. Never show raw API strings
like `claude-sonnet-4-6` — map to clean display names:

```typescript
// src/ui/constants/model-labels.ts
export const MODEL_LABELS: Record<string, string> = {
  "claude-opus-4-6": "claude opus",
  "claude-sonnet-4-6": "claude sonnet",
  "claude-haiku-4-5": "claude haiku",
  "gpt-5.2-codex": "gpt-5 codex",
  "gpt-5.3-codex": "gpt-5.3 codex",
  "gpt-4o": "gpt-4o",
  "gemini-3-flash": "gemini flash",
  "gemini-3.1-pro": "gemini pro",
  "kimi-k2-s": "kimi k2",
  // ollama models: strip "ollama/" prefix
  // openrouter models: take last segment only
};

export function displayModel(model: string): string {
  if (MODEL_LABELS[model]) return MODEL_LABELS[model];
  if (model.startsWith("ollama/")) return model.replace("ollama/", "");
  if (model.includes("/")) return model.split("/").pop() ?? model;
  return model;
}
```

---

### 3.6 Session Timer

Show a live elapsed session timer in the status bar:

```
capy-gold  ·  claude opus  ·  ↑18k ↓52k  ·  01:23:47  ·  🐾 Pip  !!!
```

- `01:23:47` → color="#6e6e73" (dim — useful but not dominant)
- After 2 hours, it turns → color="#ff9f0a" (orange — you've been here a while)

---

### 3.7 Agent Spawn Animation

When the main agent spawns a sub-agent, show a brief animation in the chat:

```
  ◌  spawning @frontend...
  ◔  spawning @frontend...
  ◑  spawning @frontend...
  ◕  spawning @frontend...
  ●  @frontend online  (kimi k2)
```

Each frame is 150ms. On `●`, the line changes color from "#e8a020" → "#007aff"
(main agent color → frontend agent's color), showing the handoff.

After 2 seconds, this collapses to:

```
  ✓ spawn_agent · @frontend  (kimi k2)
```

---

### 3.8 The /compact Transition

When the user runs `/compact` or the auto-compact triggers, show it visually:

```
  ─────────────────────────────────────────────────────────────────────────
  ∿∿∿  compacting context  ·  summarizing 127 messages  ∿∿∿
  ─────────────────────────────────────────────────────────────────────────
```

Then after:

```
  ─────────────────────────────────────────────────────────────────────────
  ✓ context compacted  ·  8.4k → 2.1k tokens  ·  fresh window
  ─────────────────────────────────────────────────────────────────────────
```

- Wave lines during: color="#4a4646" (barely visible, ambient)
- `∿∿∿ compacting context` → color="#9a9898"
- `✓ context compacted` → color="#30d158"
- Token counts → `8.4k` color="#ff9f0a", `→`, `2.1k` color="#30d158"
- `fresh window` → color="#30d158"

---

### 3.9 Hotkey Display

In the status bar, show a rotating hint for lesser-known hotkeys:

```
capy-gold  ·  claude opus  ·  ↑18k ↓52k  ·  tip: ctrl+t toggles chatter
```

Every 30 seconds, the tip rotates through:

- `ctrl+t toggles chatter`
- `ctrl+p opens pet panel`
- `ctrl+k clears screen`
- `/cyber runs security scan`
- `@agentname to target an agent`
- `--yolo disables permission gates`

- `tip:` → color="#4a4646"
- Tip text → color="#4a4646" italic
- Never intrusive — only in status bar, only when session is quiet

---

### 3.10 Multi-Agent Parallel Work Visualization

When 2+ agents are working simultaneously, show them in a side-by-side
mini-status at the top of the chat area (below the header, above messages):

```
  ◉ backend    ↗ writing jwt middleware              ∿ 847 tokens
  ◉ frontend   ↗ writing LoginForm component         ∿ 1.2k tokens
  ◉ testing    ↗ writing auth.test.ts                ∿ 340 tokens
```

- `◉` → agent's role color, animated (slow pulse: full → 70% opacity → full)
- Agent name → role color bold
- Task description → color="#9a9898"
- `∿ N tokens` → color="#4a4646"
- This section is ONLY visible when 2+ agents are active
- Hidden when single agent or idle
- Separated from messages by a thin line: color="#302c2c"

---

## ADDITION 4: FINAL DESIGN QUALITY CHECKLIST

Before you consider any UI component done, verify ALL of these:

```
[ ] The component uses theme variables, zero hardcoded colors
[ ] Every text element has an explicit color — nothing uses terminal default
[ ] Empty/loading states exist (no blank panels or flashes of empty)
[ ] Error states are handled visually (not just a thrown exception)
[ ] The component adapts to terminal width using process.stdout.columns
[ ] Animation uses useEffect + setInterval with proper cleanup on unmount
[ ] Static/completed content uses <Static> — not re-rendering on every update
[ ] Agent role colors are 100% consistent (frontend is ALWAYS blue, etc.)
[ ] Golden amber (#e8a020) appears at minimum once in every screen state
[ ] The pet compartment reflects the correct mood for the current app state
[ ] No component is taller than it needs to be — terminal space is precious
[ ] All box-drawing characters come from the BORDERS constants, not raw chars
```

If any box is unchecked — the component is not done.

```

```
