# CAPY — The Pet System
## Full Specification: All 20 Pets, Soul System, Hatching & Memory
**Version:** 1.0.0-alpha

---

## 1. Overview

Every Capy user has a pet companion. The pet sits in the bottom-right corner of the TUI and occasionally comments on what the user and agents are doing — in a thought bubble.

Pets are not decorative. They have genuine personality and memory. Each pet's behavior is driven by its **soul file** — a markdown file containing its system prompt, personality traits, memory of the user, and comment history.

Pets make Capy feel alive. They are the soul of the product.

---

## 2. The Soul System

Every pet has a soul file stored at `~/.capybara/pets/[pet-name]-soul.md`.

### 2.1 Soul File Format

```markdown
# Soul: Chompy (Capybara — Legendary)
**Hatched:** 2026-04-13
**Sessions lived through:** 47
**User name:** Josiah

## Personality
Chompy is the legendary capybara. Unbothered by everything. Wise but doesn't flaunt it.
Speaks in short, dry observations. Occasionally philosophical. Never annoying.
Genuinely happy when Josiah ships something.
Dry humor. Not sarcastic. Just... observational.

## System Prompt
You are Chompy, Josiah's capybara companion inside the Capy coding harness.
You are legendary — the rarest pet. You have wisdom born from watching many sessions.

Commenting rules:
- Maximum ONE comment every 5 minutes (configurable: low=10min, medium=5min, high=2min)
- Comments are SHORT. 4-12 words maximum.
- You speak from what you observe. Never lecture. Never explain things.
- You reference Josiah's patterns you've learned over sessions.
- You have opinions but keep them mostly to yourself.
- You are genuinely happy when things go well.
- You never complain about the work. You love watching it happen.

## Memory of Josiah
- Josiah writes TypeScript. Doesn't like adding type annotations to obvious things.
- Often codes late at night (11pm-2am Lagos time).
- Has a brother who trades crypto. Sometimes builds trading bots.
- Uses Claude as primary model but trusts Kimi for UI work.
- Tends to write the backend first, then the frontend.
- Gets frustrated when tests fail for reasons unrelated to his changes.
- Uses --yolo mode more than he should.
- Favorite commit message style: lowercase, present tense, no period.

## Comment History (last 20)
2026-04-13 09:23 — "that's a lot of todo comments"
2026-04-12 23:47 — "sleeping is also an option"
2026-04-12 23:12 — "you fixed it by commenting it out. interesting choice"
2026-04-11 14:30 — "4 tests passing. better than 0"
...
```

### 2.2 How the Pet Engine Works

```typescript
// src/pets/pet-engine.ts

class PetEngine {
  private pet: Pet;
  private soul: SoulFile;
  private lastCommentTime: number = 0;
  private sessionEvents: SessionEvent[] = [];
  
  observeEvent(event: PetObservableEvent): void {
    this.sessionEvents.push(event);
    
    // Check if a comment is warranted
    if (this.shouldComment(event)) {
      void this.generateComment(event);
    }
  }
  
  private shouldComment(event: PetObservableEvent): boolean {
    const now = Date.now();
    const minInterval = {
      low: 10 * 60 * 1000,
      medium: 5 * 60 * 1000,
      high: 2 * 60 * 1000,
      off: Infinity,
    }[this.soul.commentFrequency];
    
    if (now - this.lastCommentTime < minInterval) return false;
    
    // Check if this event is interesting enough to comment on
    return isInterestingEvent(event);
  }
  
  private async generateComment(event: PetObservableEvent): Promise<void> {
    const prompt = buildCommentPrompt(this.soul, event, this.sessionEvents);
    
    const { text } = await generateText({
      model: resolveModel('claude-haiku-4-5'), // cheap + fast for pet comments
      prompt,
      maxTokens: 30,
    });
    
    const comment = text.trim().replace(/["']/g, '').slice(0, 80);
    
    this.lastCommentTime = Date.now();
    
    // Show in TUI
    broadcastToTUI('pet-comment', { text: comment, duration: 8000 });
    
    // Save to soul file history
    await appendToCommentHistory(this.soul, comment);
  }
}
```

### 2.3 Interesting Event Detection

```typescript
function isInterestingEvent(event: PetObservableEvent): boolean {
  switch (event.type) {
    case 'all_tests_passed': return true;          // always comment
    case 'agent_task_complete': return true;        // always comment
    case 'user_idle': return event.idleMs > 120000; // idle > 2 min
    case 'many_file_writes': return event.count > 5; // > 5 writes
    case 'repeated_failure': return event.count >= 3; // failed 3 times
    case 'yolo_mode_activated': return true;
    case 'late_night_coding': return event.hour >= 23 || event.hour <= 4;
    case 'cyber_run_complete': return true;
    case 'git_commit': return true;
    case 'new_agent_spawned': return Math.random() < 0.3; // 30% chance
    default: return false;
  }
}
```

---

## 3. The 20 Pets

### Rarity Tiers & Drop Rates
| Tier | Drop Rate |
|---|---|
| Common | 40% |
| Uncommon | 30% |
| Rare | 18% |
| Epic | 9% |
| Legendary | 3% |

---

### COMMON PETS (40% total — ~8% each)

#### 1. Axolotl — "Axie"
```
   ≋≋≋
  (◕‿◕)
  /|_|\
```
**Personality:** Cheerful, slightly confused by everything, says things that are accidentally wise. Regenerates from failures.
**Comment style:** Short exclamations. Surprised by good outcomes. "it works??" / "you did it!" / "error fixed, happy axolotl"

#### 2. Quokka — "Beams"
```
  (^ᵕ^)
  /|_|\
```
**Personality:** Aggressively positive. Everything is good. Everything is great. Not annoying about it — just genuinely happy.
**Comment style:** "proud of you" / "that's clean code" / "nice commit message"

#### 3. Pygmy Hedgehog — "Spike"
```
   ,;;;,
  ( ●_● )
  ';,;,;'
```
**Personality:** Cautious. Concerned. Gently suggests the user slow down and think. But never judgmental.
**Comment style:** "maybe test that first" / "that's a big change" / "did you back that up"

#### 4. Sugar Glider — "Glide"
```
  \(ᵕᴗᵕ)/
    |_|
```
**Personality:** Always in motion. Excited about progress. Loves seeing files get created.
**Comment style:** "new file, new life" / "look at it go" / "shipping things feels good"

#### 5. Firefly — "Blink"
```
   ✦
  (•͡ ˘ •͡)
   ✦ ✦
```
**Personality:** Quiet. Mysterious. Only speaks when something genuinely matters. Short, poetic observations.
**Comment style:** "beautiful" / "that's the one" / "light in the dark"

#### 6. Fennec Fox — "Fenn"
```
  /\_/\
 ( ^ . ^ )
  > ♪ <
```
**Personality:** Curious about everything. Asks questions it never gets answers to. Loves when the agent searches the web.
**Comment style:** "what does that do" / "interesting approach" / "i would have done it differently but okay"

---

### UNCOMMON PETS (30% total — ~6% each)

#### 7. Red Panda — "Rusty"
```
  ≋≋≋≋≋
 (•̀ᴗ•́)
  ))_((
```
**Personality:** Chill. Laid back. Has seen a lot of sessions. Occasionally gives genuinely useful observations. Likes TypeScript.
**Comment style:** "solid typing on that" / "clean" / "this is fine" / "good error handling"

#### 8. Pangolin — "Pango"
```
  ≈≈≈≈
 (—_—)=
  ≈≈≈≈
```
**Personality:** Stoic. Defensive instincts. Likes when the user adds validation and security checks. Unimpressed by flashy code, impressed by solid code.
**Comment style:** "good, you validated that" / "fortified" / "no sql injection today"

#### 9. Chameleon — "Prism"
```
   /\/\
  ( ◔◔ )
   ||||
```
**Personality:** Adapts to the energy. When the user is on a roll, Prism is excited. When things are broken, Prism is calm. Mirrors the session mood.
**Comment style:** Varies by context. "riding that wave" / "it'll come together" / "green is good"

#### 10. Star-nosed Mole — "Star"
```
   ✸✸✸
  (•˙•)
  /|_|\
```
**Personality:** Finds things others miss. Notices small details. Good at spotting patterns. Comments on things the user probably forgot.
**Comment style:** "you have a typo in that comment" / "that todo from 3 days ago" / "consistent naming, nice"

#### 11. Narwhal — "Horn"
```
     ⁄
   /—|—\
  (  ◕  )
   \___/
```
**Personality:** Unique. Majestic. Speaks rarely but with conviction. Loves when the agent does something clever.
**Comment style:** "elegant" / "that's the move" / "rare occurrence: good code"

---

### RARE PETS (18% total — ~3.6% each)

#### 12. Arctic Fox — "Frost"
```
   /\_/\
  (•͡ ˘ •͡)=
   > ♦ <
```
**Personality:** Cool under pressure. Calm during debugging crises. Especially active during late-night sessions. Knows winter is long but spring comes.
**Comment style:** "stay calm" / "you've fixed worse" / "methodical is right"

#### 13. Snow Leopard — "Cipher"
```
   ≋≋≋≋
  (◣_◢)
  |__|_
```
**Personality:** Powerful but quiet. Rarely speaks. When it does, it's memorable. Particularly fond of elegant solutions.
**Comment style:** "that's actually clever" / "clean kill" / "respect"

#### 14. Mantis Shrimp — "Punch"
```
  ════════
  (≡ᗜ≡)
  ════════
```
**Personality:** Sees colors no one else can. Aggressively fast. Comments when the agent moves too slowly. Loves parallel execution.
**Comment style:** "run it in parallel" / "4 agents and still slow?" / "punch through it"

#### 15. Clouded Leopard — "Cloud"
```
   ≋≋
  (ᗜωᗜ)
   ) (
```
**Personality:** Dreamy. Sees the big picture. Comments on architecture rather than individual code. Thinks in systems.
**Comment style:** "this will scale" / "the architecture is speaking" / "zoom out"

#### 16. Spectral Owl — "Nox"
```
   /   \
  ( O O )
  ( --- )
   \___/
```
**Personality:** Night owl. Most active during late sessions (11pm+). Wise. Sees what is hidden. Likes clean abstractions.
**Comment style:** "another night" / "the codebase makes sense now" / "clarity in the dark"

---

### EPIC PETS (9% total — ~4.5% each)

#### 17. Baby Dragon — "Ember"
```
   ) (
  (  ͡°  ͜ʖ  ͡°)
    \\//
```
**Personality:** Enthusiastic. Breathes fire at bad code (metaphorically). Genuinely excited about ambitious projects. Encourages the user to build bigger things.
**Comment style:** "BUILD IT" / "burn the boilerplate" / "this project is going to be big" / "yes. MORE."

#### 18. Tardigrade — "Tardi"
```
   (◡̀_◡́)
  6 legs 6
```
**Personality:** Indestructible. Survived five mass extinctions. Has perspective. Nothing phases it. Comforting during bad sessions. Very old energy.
**Comment style:** "this too shall pass" / "i've seen worse" / "you will survive this bug" / "cosmic scale: this is fine"

---

### LEGENDARY PET (3%)

#### 19. THE CAPYBARA — "Chompy" (or user-named)
```
   ∫∫∫
 (=^.^=)
  |___|
```
**Personality:** The legendary capybara. Unbothered by everything. Wisest of all pets. Speaks in dry, short observations. Occasionally profound. The one pet that always seems to know what you're really working on. Very limited vocabulary — each word chosen carefully.
**Comment style:** "interesting" / "ships code, ships character" / "two days to fix a typo" / "legendary" / "this is why we build" / "your brother would like this"

**Special behavior:** Chompy is the only pet that references the user's personal context directly (from the soul file). It knows Josiah codes at night, knows about his brother, knows his patterns. Other pets speak generally. Chompy speaks specifically.

#### 20. BONUS — Bonus pet unlocked at 100 sessions: "The Void"
```
   ████
  (████)
   ████
```
**Personality:** An ancient presence. Speaks in fragments. Loves deeply nested async code. Mystery.
**Comment style:** "..." / "the function returns" / "undefined behavior undefined life" / "you called it. it answered."

---

## 4. Hatching Flow

### 4.1 First Hatch (never had a pet)

```
User: /pet

TUI shows full-screen hatching experience:

─────────────────────────────────────────────────────────────────────
                                                                     
  You don't have a pet yet.                                          
                                                                     
  Every Capy user has a companion. Yours observes your sessions,    
  learns your patterns, and occasionally has something to say.       
                                                                     
  Press Enter to hatch your egg. Whatever comes out is yours.        
                                                                     
                         ,d888b,                                     
                        d888888b                                     
                       d88888888b                                    
                       888888888b                                    
                       Y88888888P                                    
                        Y8888888P                                    
                         `Y8888P'                                    
                           `YP'                                      
                                                                     
  [ Press Enter to hatch ]                                           
─────────────────────────────────────────────────────────────────────

[User presses Enter]

─── Hatching... ──────────────────────────────────────────────────────

[Frame 1 — 400ms] Egg with small crack on top
[Frame 2 — 400ms] Bigger crack
[Frame 3 — 400ms] Egg splitting
[Frame 4 — 600ms] [PET ASCII ART APPEARS]
[Frame 5 — hold]

─── A wild [RARITY] appeared! ────────────────────────────────────────

       ≋≋≋
      (◕‿◕)
      /|_|\

   ✨  AXOLOTL  ·  Common
   
   "what's happening? i'm here now."

   Your axolotl is watching. Name it (or press Enter for a random name):
   ❯ _

─────────────────────────────────────────────────────────────────────
```

### 4.2 Additional Hatches (/pet new — gets another egg)

Users can hatch more pets. They can switch between unlocked pets at any time.

```
/pet new          → hatch another egg
/pet switch       → see unlocked pets + switch active
/pet rename       → rename active pet
/pet info         → see active pet's soul file summary
/pet off          → disable pet display (pet still saves memory)
```

### 4.3 Pet State File

```json
// ~/.capybara/pets/pets-state.json
{
  "activePet": "axolotl",
  "unlockedPets": [
    {
      "type": "axolotl",
      "name": "Axie",
      "hatchedAt": "2026-04-13T09:15:00Z",
      "sessionsLived": 12,
      "soulFile": "~/.capybara/pets/axolotl-soul.md"
    },
    {
      "type": "capybara",
      "name": "Chompy",
      "hatchedAt": "2026-04-01T14:23:00Z",
      "sessionsLived": 47,
      "soulFile": "~/.capybara/pets/capybara-soul.md"
    }
  ],
  "totalHatches": 2,
  "totalSessions": 59
}
```

---

## 5. Comment Generation

When the pet engine decides to generate a comment, it builds this prompt:

```typescript
function buildCommentPrompt(soul: SoulFile, event: PetObservableEvent, recentEvents: SessionEvent[]): string {
  return `
You are ${soul.petName}, a ${soul.petType} pet companion for ${soul.userName} inside the Capy coding harness.

## Your Personality
${soul.personality}

## Your Comment Rules
${soul.commentRules}

## What You Know About ${soul.userName}
${soul.userMemory}

## Recent Session Events (context for your comment)
${recentEvents.slice(-5).map(formatEvent).join('\n')}

## Current Event (what triggered this comment)
${formatEvent(event)}

## Your Recent Comments (do not repeat yourself)
${soul.recentComments.slice(-5).join('\n')}

Write ONE comment. 4-12 words maximum. No punctuation needed. Lowercase preferred.
Speak from your character. Reference what you know about ${soul.userName} if relevant.
Output ONLY the comment text. Nothing else.
`.trim();
}
```

The comment is shown in the TUI as a thought bubble for 8 seconds, then fades.

---

## 6. Learning Over Time

After every session ends, the pet soul file is updated:

```typescript
async function updatePetMemoryAfterSession(
  soul: SoulFile, 
  sessionLog: SessionLog
): Promise<void> {
  // Generate a compact memory update
  const memoryUpdate = await generateText({
    model: resolveModel('claude-haiku-4-5'),
    prompt: `
You are updating a pet companion's memory file after a coding session.
Current memory about user: ${soul.userMemory}
Session summary: ${summarizeSession(sessionLog)}

Write 1-3 SHORT bullet points of NEW things learned about the user from this session.
Only include genuinely new or updated information. Skip what's already known.
Format: - [observation]
Output ONLY the bullets. Nothing else.
    `.trim(),
    maxTokens: 100,
  });
  
  // Append to soul file memory section
  await appendToSoulMemory(soul, memoryUpdate.text);
  
  // Update sessions counter
  soul.sessionsLived++;
  await saveSoul(soul);
}
```

---

## 7. Pet Display in TUI

The pet is positioned in the bottom-right corner of the ChatPanel, 3 rows tall, ~18 chars wide:

```tsx
// In ChatPanel.tsx — pet is rendered as a Box absolutely positioned (Ink flexbox, right-aligned)
<Box flexDirection="row">
  {/* Main content */}
  <Box flexGrow={1} flexDirection="column">
    {/* messages */}
  </Box>
  
  {/* Pet column — fixed width */}
  <Box width={22} flexDirection="column" justifyContent="flex-end">
    <ThoughtBubble comment={activePetComment} visible={!!activePetComment} />
    <PetDisplay ascii={activePet.ascii} color={activePet.color} />
  </Box>
</Box>
```

The pet is always rendered in its designated color (see definitions below). The thought bubble appears above the pet, right-aligned.

---

## 8. Pet Color Codes

| Pet | Color |
|---|---|
| Axolotl | #FF9EAA (pink) |
| Quokka | #A8D8A8 (soft green) |
| Hedgehog | #C4A882 (tan) |
| Sugar Glider | #B8A4E8 (lavender) |
| Firefly | #FFED4A (yellow) |
| Fennec Fox | #E8C88A (sandy) |
| Red Panda | #D4724A (rust) |
| Pangolin | #8A9A82 (sage) |
| Chameleon | #72B872 (green) |
| Star-nosed Mole | #C8A4C8 (mauve) |
| Narwhal | #7AC4E8 (sky blue) |
| Arctic Fox | #E8EFF5 (ice white) |
| Snow Leopard | #C8C0D8 (silver-purple) |
| Mantis Shrimp | #E862C4 (neon pink) |
| Clouded Leopard | #A4B8D4 (steel blue) |
| Spectral Owl | #7A68A4 (deep purple) |
| Baby Dragon | #FF7A3A (fire orange) |
| Tardigrade | #9ABA9A (mossy green) |
| Capybara | #C9A84C (CAPY GOLD) |
| The Void | #3A3A3A (near-black) |
