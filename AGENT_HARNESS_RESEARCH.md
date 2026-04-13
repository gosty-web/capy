# Agent Harness Research Notes (2026-04-10)

## Focus

Best practices for autonomous coding harnesses with long-running loops, multi-agent orchestration, and large-repo context handling.

## Consolidated best practices

1. **Planner/worker split**
   - One coordinator plans; workers execute isolated sub-tasks in parallel.
2. **Permission gradients**
   - Ask/smart/yolo modes reduce friction while retaining control for risky operations.
3. **Repository map + incremental index**
   - Initial full scan, then watch-based incremental updates.
4. **Persistent memory**
   - Store task history + lessons + preferences in project-local state.
5. **Tool sandboxing and policy tags**
   - Each tool action carries risk metadata and policy checks.
6. **Checkpointing for autonomy mode**
   - Save progress markers every N actions; resume after crash.
7. **Model abstraction + fallback**
   - Provider-agnostic API with per-model capability matrix.

## Capy immediate roadmap alignment

- Build minimal vertical slice first (prompt → plan → one tool → patch → test).
- Add parallel workers after observability/logging is stable.
- Keep internal protocol JSON and event-based for debugger friendliness.
