# Build Log

## 2026-04-10 (phase continuation)

- Performed backup-repo discovery for Claude Code mirrors and validated remote refs for the required source repos.
- Cloned and inspected primary mirrors and additional backup mirrors under local `research/` workspace (ignored from git).
- Implemented core Rust bootstrap architecture with working modules and typed data structures.
- Added model catalog, tool registry (50+), slash command registry (30+), agent pool, permissions policy, context indexer, and memory file helpers.
- Upgraded CLI with autonomy switch and permission mode argument.
- Added config management (`~/.capy/config.toml`) and autonomy logging (`.capy/autonomy-log.md`).
- Added safe tool execution for read/search/status operations as a controlled first execution slice.
- Added tests for policy behavior, provider coverage, registry counts, repository indexing, autonomy logging, and command parsing.
- Added `USAGE.md` and refreshed README to reflect current runnable capabilities.

## 2026-04-10 (continued execution loop)

- Created durable progress files: `STATE_OF_WORK.md` and `TODO_NOW.md`.
- Implemented engine command dispatcher for vertical-slice command handling (`/status`, `/models`, `/tools`, `/permissions`, `/run-safe`).
- Added direct input execution from CLI via `--input` to validate end-to-end command paths without interactive TUI.
- Added permission-enforced tool execution wrapper (`execute_with_policy`) and tool lookup helper.
- Added engine tests for command execution path and safe tool invocation path.

## 2026-04-11 (production-critical path)

- Implemented `ModelClient` abstraction in `src/models/mod.rs` with:
  - `MockModelClient` (always available, deterministic local fallback)
  - `OpenAiCompatibleClient` (HTTP call to `/v1/chat/completions` using `OPENAI_API_KEY` and optional `OPENAI_BASE_URL`)
- Wired engine prompt handling to call `generate_text` so prompt input now exercises model client flow.
- Implemented checkpoint persistence (`append_checkpoint`/`load_checkpoints`) and `/resume` command path.
- Expanded safe tool execution with guarded `file.write` behavior and command coverage.
- Added Telegram notify vertical slice:
  - `/notify` (dry-run, always local-safe)
  - `/notify-live` (live send path, gated on `TELEGRAM_BOT_TOKEN` env)
- Added and passed tests for model fallback, checkpoint roundtrip, `/resume`, `/run-safe file.write`, and `/notify` dry-run path.
