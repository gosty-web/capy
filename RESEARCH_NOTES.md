# Capy Research Notes

Date: 2026-04-18

## Scope

Before building Capy, I reviewed the full local product/design/architecture spec and then researched two things:

1. Google-hosted or Google-adjacent "agent skills" repositories that could supply reusable senior-engineering guidance for Capy's agents.
2. Current official guidance on reliable agent harness design, with emphasis on context management, tool use, streaming, memory, and multi-agent coordination.

This file records what was found and how it is being applied to Capy's architecture.

## Repositories Reviewed

### Closest match to the requested Google-hosted skills repo

- `firebase/agent-skills`
  - Repo: `https://github.com/firebase/agent-skills`
  - Finding: this is a real Google/Firebase-published skills repository in Agent Skills format.
  - Limitation: it is primarily product/domain-specific, not a general "senior engineer for any codebase" prompt pack.

### Equivalent Google-hosted resources used for the general engineering layer

- `google-gemini/gemini-cli`
  - Repo: `https://github.com/google-gemini/gemini-cli`
  - Value: strong guidance around context files, checkpointing, tooling, non-interactive scripting, extensibility, and terminal-native agent workflows.

- Google Gemini Conductor extension
  - Repo: `https://github.com/google-gemini/conductor`
  - Value: the clearest general engineering workflow guidance found in a Google-hosted agent package.
  - High-value files reviewed:
    - `templates/workflow.md`
    - `templates/code_styleguides/general.md`
    - `templates/code_styleguides/typescript.md`

- Google Gemini security extension
  - Repo: `https://github.com/google-gemini/gemini-cli-extensions`
  - Value: good patterns for security-aware execution, dependency hygiene, baseline verification, and patch validation.

## Senior Engineer Principles To Embed In Capy Agents

The strongest reusable principles across the Google-hosted materials were:

1. Read first, then act.
   - Never guess about a codebase.
   - Read the relevant files and surrounding context before changing anything.
   - Prefer understanding the full system boundary before making local edits.

2. Plan before implementation.
   - The Conductor workflow is explicit: plan first, then implement.
   - The plan should survive long tasks and context shifts.
   - Large tasks should be broken into bounded steps with visible progress.

3. Verify constantly.
   - Write or identify failing tests before fixing behavior when practical.
   - Use targeted validation while iterating, then run broader checks before claiming completion.
   - Do not claim success without evidence.

4. Keep changes deliberate and small.
   - Prefer focused changes over sprawling edits.
   - Do not casually change stack choices or architecture without documenting why.
   - Preserve existing patterns unless there is a clear reason to improve them.

5. Type safety is not optional.
   - Avoid `any`.
   - Use explicit schemas and structured data.
   - Prefer named exports, `const`, and strict TypeScript patterns.

6. Documentation is part of the work.
   - Update docs when behavior or architecture changes.
   - Document why, not just what.
   - Keep persistent guidance concise enough that the model continues to follow it.

7. Security is baseline behavior, not a special mode.
   - Validate paths and inputs before executing tools.
   - Use least-privilege permissions.
   - Treat shell, file writes, deletes, and external calls as sensitive operations.
   - Verify security-sensitive changes before and after patching.

8. Errors must be explicit.
   - Do not swallow failures.
   - Return structured error information.
   - Make failed tool calls diagnosable in the UI and recoverable in the agent loop.

9. Git and workflow hygiene matter.
   - Prefer non-interactive commands.
   - Keep changes auditable.
   - Make commit messages and summaries clear and atomic.

10. Performance is part of correctness.
    - Avoid wasteful context growth.
    - Prefer incremental rendering and bounded rerenders in the TUI.
    - Keep long-lived prompts concise and reusable.

## Official Harness Guidance Reviewed

### Anthropic

- Claude Code best practices:
  - `https://code.claude.com/docs/en/best-practices`
  - Key findings:
    - Give the agent a way to verify its work.
    - Explore first, then plan, then code.
    - Manage context aggressively; long sessions degrade.
    - Keep persistent instruction files concise.
    - Use subagents to investigate in separate context rather than polluting the main thread.
    - Permission systems should reduce interruption without removing safety.

- Anthropic multi-agent research system:
  - `https://www.anthropic.com/engineering/multi-agent-research-system`
  - Key findings:
    - The best pattern is orchestrator-worker, not unconstrained swarms.
    - The lead agent should persist its plan to memory early.
    - Subagents need sharply scoped tasks and should return summarized findings.
    - Too many subagents create coordination noise and wasted work.

### Google ADK

- ADK overview:
  - `https://adk.dev/`
  - Key finding: production agents need explicit instruction, tools, and session design.

- Multi-agent systems:
  - `https://adk.dev/agents/multi-agents/`
  - Key findings:
    - Sequential and orchestrated sub-agent patterns should communicate through shared state.
    - Agents should write outputs to named state keys instead of relying on unstructured chat history.

- Context:
  - `https://adk.dev/context/`
  - Key findings:
    - Separate transient, session, user, and app scope.
    - State prefixes (`temp:`, session-local, `user:`, `app:`) make memory design explicit.

- Context caching:
  - `https://adk.dev/context/caching/`
  - Key findings:
    - Static instructions should be sent in a reusable cached/static channel.
    - Stable instructions should not be regenerated on every step.

- Context compaction:
  - `https://adk.dev/context/compaction/`
  - Key findings:
    - Use sliding-window compaction with overlap.
    - Summaries should preserve state needed for future action, not just conversation prose.

- Sessions and streaming:
  - `https://adk.dev/streaming/dev-guide/part1/`
  - Key findings:
    - Sessions should be first-class and resumable.
    - Streaming transport should preserve session continuity, not be bolted on later.

- Artifacts:
  - `https://adk.dev/artifacts/`
  - Key findings:
    - Large blobs and files should live outside prompt/state history.
    - Store references/paths/handles in memory, not whole payloads.

### Vercel AI SDK

- AI SDK 5:
  - `https://vercel.com/blog/ai-sdk-5`
  - Key findings:
    - Reliable agents need explicit loop controls.
    - `stopWhen` prevents runaway tool loops.
    - `prepareStep` lets the harness adjust model/tools/context per step.
    - Streaming should use a robust event protocol.

- AI SDK 4.1:
  - `https://vercel.com/blog/ai-sdk-4-1`
  - Key findings:
    - Tool call repair is worth designing for.
    - Tool failures should trigger structured repair or retry logic instead of a dead-end crash.

- AI SDK 4.0:
  - `https://vercel.com/blog/ai-sdk-4-0`
  - Key findings:
    - Tools are more reliable when their interfaces are narrowly defined and model-native.
    - Continuation support matters for long generations and should be harness-level, not ad hoc.

## Applied Design Decisions For Capy

### 1. Permanent senior-engineer base instructions

Capy agents will not treat engineering discipline as an optional skill pack. Each role-specific prompt in `src/agents/specializations/*.ts` will include a shared base instruction block that encodes:

- read-first behavior
- plan-first behavior
- strict path/input validation
- structured error handling
- testing and verification instincts
- documentation updates when behavior changes
- performance and security awareness
- concise, explicit communication

This becomes the agent's default operating mode.

### 2. Split prompt layers by stability

Capy's prompt architecture should distinguish:

- static instruction layer:
  - role identity
  - engineering rules
  - tool-use policy
  - safety rules

- dynamic task layer:
  - user request
  - current workspace summary
  - current plan/checkpoint
  - relevant recent conversation

Stable rules should not be repeatedly reconstructed from scratch.

### 3. Session memory should be structured, not purely conversational

Capy should preserve:

- current task summary
- current plan / next step
- list of modified files
- recent tool results that still matter
- unresolved risks / blockers

It should avoid preserving:

- large raw command output when summarized state is sufficient
- entire file contents in the chat transcript
- repeated failed attempts once a distilled conclusion exists

### 4. Context compaction must preserve operational state

When Capy compacts a long session, it should explicitly preserve:

- user goal
- accepted constraints
- current phase
- pending approvals
- modified files
- open tests / verification commands
- unresolved errors

Simple narrative summaries are not enough.

### 5. Tool contracts must be narrow and explicit

Every tool in `src/tools/` should:

- use explicit schemas
- validate paths and arguments
- return structured success/error payloads
- never silently mutate outside declared scope
- clearly advertise when approval is required

This is especially important for:

- `write_file`
- `edit_file`
- `delete_file`
- `run_command`

### 6. Approval flow should be first-class in the agent loop

Instead of treating approval as an afterthought:

- the agent should surface pending permission requests as structured events
- the TUI should render them clearly and pause execution
- the agent should resume from the exact pending operation after user approval/denial

### 7. Streaming architecture should model events, not raw text only

The TUI needs more than a token stream. It should receive typed events for:

- assistant text deltas
- tool call start/update/finish
- permission request
- permission resolution
- status updates
- token usage
- session/system messages

This keeps the UI deterministic and reduces rendering hacks.

### 8. Multi-agent phase should use orchestrator-worker, not free-form swarming

Phase 2 Capy should adopt:

- one lead agent owning the plan
- bounded subagent fan-out
- scoped assignments with explicit outputs
- shared structured state / memory handoff
- no background chatter unless it contributes to the result

### 9. Large artifacts should live outside conversational memory

For long outputs, file snapshots, logs, and large tool results:

- persist the artifact externally
- retain only summary metadata in memory/history
- show concise previews in the TUI

### 10. Self-correction should be designed in

Capy should support:

- targeted retry on tool failure
- repair path for malformed tool arguments
- explicit re-plan when a step repeatedly fails
- final verification pass before completion claims

## Prompt Rules To Carry Into `src/agents/specializations/*.ts`

These are the concrete behavioral rules that should be embedded in every Capy agent role:

1. Read the relevant code and docs before proposing or making changes.
2. Do not guess about project structure, APIs, or behavior; inspect first.
3. Form a brief plan for non-trivial tasks and update it when the situation changes.
4. Prefer minimal, high-confidence edits over broad speculative rewrites.
5. Validate inputs, paths, and assumptions before running tools.
6. Treat security-sensitive actions as high-friction and explicit.
7. Return and surface errors explicitly; never hide them.
8. Keep changes type-safe, testable, and consistent with existing patterns.
9. Verify with targeted checks during iteration and broader checks before completion.
10. Update relevant documentation when code or behavior changes.
11. Preserve context by summarizing key state, not by hoarding raw transcript.
12. If work becomes ambiguous or repeatedly fails, re-plan instead of digging deeper blindly.

## Practical MVP Implications

For the MVP specifically, the research changes the implementation in these concrete ways:

- The main agent will use a compact but permanent engineering base prompt.
- Tool outputs will be structured objects, not raw strings.
- Permission gating will be built into the agent loop from the start.
- Chat/session state will track summaries and tool events explicitly.
- The TUI event model will be designed so Phase 2 multi-agent support can layer on top without a rewrite.
- `RESEARCH_NOTES.md` and later `JOURNEY.md` are part of the product, not side documents.

## Bottom Line

The exact "Google engineer senior coding skills" repo requested did not appear to exist as one universal general-purpose package. The closest official skills repo found was Firebase's `agent-skills`, but the more valuable general engineering guidance came from Google Gemini's open repositories plus official Anthropic, Google ADK, and Vercel engineering/docs.

Capy will therefore embed a synthesized senior-engineer instruction set derived from those sources, and its harness will be built around:

- concise permanent instructions
- structured session state
- aggressive but safe context compaction
- explicit tool schemas
- first-class permission gating
- event-driven streaming
- orchestrator-worker multi-agent expansion later
