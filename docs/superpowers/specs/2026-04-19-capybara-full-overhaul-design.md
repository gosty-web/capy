# CAPYBARA Full Overhaul Design

## Goal

Turn the current Capy scaffold into a real CAPYBARA harness with:

- a Claude-inspired but distinct CAPYBARA-branded TUI
- working runtime foundations for agents, memory, logging, MCP, and session state
- a skills system and frontend excellence specialization
- Codex subscription connectivity via a PKCE-based OAuth integration layer
- zero empty runtime files under `src/`

## Constraints

- The current repository is not a thin theming task. Many core modules are zero-byte placeholders.
- UI, runtime, and slash commands must be built together so the interface reflects real system state.
- OpenAI Codex model support is current as of April 19, 2026 and the OAuth client flow details are only partially documented publicly.
- The OAuth module will therefore implement a standards-compliant PKCE flow with configurable OpenAI auth endpoints and clear fallback behavior if deployment-specific client metadata is missing.

## Product Decisions

### Branding

- Product name becomes `CAPYBARA` everywhere user-visible.
- CLI binary becomes `capybara` with `capy` retained as an alias.
- Package name becomes `capybara-harness`.
- Global home becomes `~/.capybara/` with migration from `~/.capy/`.

### Runtime Spine

Introduce a shared runtime layer that owns:

- session state
- active agents and agent statuses
- context sync events
- slash command registry and autocomplete metadata
- permission requests
- token usage and session timer state
- provider/model availability
- logger/exporter hooks
- skills enablement

The TUI reads this state instead of constructing ad hoc props inside `CapyRuntime`.

### Agent Foundations

Implement real modules for:

- `agent-registry`
- `agent-router`
- `agent-runner`
- `sub-agent`
- `context-sync`
- system prompt loading

The main agent remains the orchestrator. Sub-agents are modeled as typed workers with status, current task, enabled skills, memory hooks, and outbound event streams.

### Memory Foundations

Implement file-backed foundations for:

- markdown memory
- simple code index metadata
- a memory graph relationship store
- a LanceDB adapter boundary with graceful fallback when vector storage is unavailable

The first pass favors correctness and integration safety over a full vector database implementation.

### MCP Foundations

Implement:

- local MCP server registry loading
- connection metadata/state
- a tool bridge surface for exposing connected MCP tools to the harness

The first pass will provide an internal registry contract and status surfacing in the TUI even if no external MCP servers are configured.

### Logging

Implement:

- session event logger
- exportable markdown session report
- file change and tool activity recording

Logs write into `~/.capybara/logs/`.

### Skills

Add:

- built-in skill discovery
- user skill directory support at `~/.capybara/skills/`
- per-skill enable/disable state
- skill injection into agent prompts and tool lists

The `@frontend` agent gets `ui-generator` plus the frontend excellence prompt by default.

### TUI

Rebuild the shell around a stable layout:

- header
- optional multi-agent strip and sync pulse
- chat viewport
- status bar
- input with right-side pet compartment

Required behavior:

- slash command autocomplete
- agent badges and skill pills
- improved tool call rendering
- streaming-safe message rendering
- permission dialog states
- session timer
- rotating hotkey hints
- context meter

### Codex OAuth

Add `src/integrations/codex-oauth.ts` implementing:

- local callback server on `localhost:5173/callback`
- PKCE verifier/challenge generation
- configurable auth issuer, authorization endpoint, and token endpoint
- browser launch
- token exchange and persistence to `~/.capybara/.env`
- expiration and reconnect handling

Because public OpenAI docs do not currently expose a complete third-party CAPYBARA client registration flow, the implementation must:

- support environment-based client configuration
- use inferred OpenAI endpoint defaults only as defaults
- surface a clear message if required OAuth client metadata is missing

## Implementation Shape

### Phase 1

- rename and home migration
- runtime state model
- slash command registry
- logger
- skills registry
- prompt registry

### Phase 2

- agent registry/router/runner
- sub-agent model
- context sync
- memory foundations
- MCP registry/tool bridge

### Phase 3

- TUI overhaul
- input, pet, header, status, tool call, permission, and empty-state redesign
- autocomplete and hotkeys

### Phase 4

- Codex OAuth integration
- `/connect codex`
- model/provider status integration

### Phase 5

- eliminate remaining zero-byte `src/` files with valid implementations
- build/test verification

## Verification Targets

- `npm run build`
- `npm test`
- CAPYBARA shell launches and renders branding
- `/skills` works
- `/connect codex` enters OAuth flow state
- empty `src/` files are eliminated
