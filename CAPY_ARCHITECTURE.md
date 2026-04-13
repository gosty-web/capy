# Capy Architecture Blueprint (v0.1)

## Language decision

**Rust selected** for memory safety, predictable performance, and strong async/concurrency support.

## Core modules

- `engine`: agent loop, stream lifecycle, retry orchestration.
- `models`: provider abstraction + capabilities + cost tracking.
- `tools`: typed registry + execution policy + parallel dispatch.
- `agents`: coordinator and persistent worker runtime.
- `context`: repository map + incremental file update graph.
- `memory`: session logs, task memory, preference memory.
- `permissions`: ask/smart/yolo decision engine.
- `integrations`: Telegram/Discord adapters.
- `ui`: terminal status, streaming renderer, agent panels.

## Runtime flow

1. Input event arrives.
2. Engine requests plan from main model.
3. Coordinator decomposes plan into worker tasks.
4. Workers invoke tools with permission checks.
5. Context/memory update after every action.
6. Consolidated response streamed to user.

## Non-functional priorities

- Crash recoverability.
- Deterministic logs and replay.
- Testability with mock model/tool backends.
- Transparent policy decisions.
