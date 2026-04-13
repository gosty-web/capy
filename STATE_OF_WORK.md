# STATE_OF_WORK

## Done

- Rust project initialized with modular architecture and CI.
- CLI implemented with autonomy mode, permission mode, config init, direct input execution, and command dispatch path.
- Model registry, tool registry (50+), slash command registry (30+), agent pool, memory helpers, and repository indexing implemented.
- Config file support added (`~/.capy/config.toml`).
- Autonomy log output added (`.capy/autonomy-log.md`).
- Safe tool execution path implemented for `file.read`, `file.search`, `git.status`, and guarded `file.write`.
- Permission-enforced tool execution wrapper implemented.
- Model client vertical slice added: `ModelClient` trait, `MockModelClient`, and OpenAI-compatible HTTP adapter with env-based fallback.
- Engine prompt path now calls model generation flow.
- Checkpoint persistence implemented in `.capy/memory/checkpoints.json` and `/resume` command now reads latest checkpoint.
- Telegram notification vertical slice added: `/notify` dry-run path and `/notify-live` live path with env-token gating.
- Engine tests cover `/run-safe file.write`, `/resume`, and `/notify` dry-run command path.

## Currently working

- Implementing streaming model output and multi-agent worker queue runtime.

## Broken / incomplete

- OpenAI-compatible client currently uses non-streaming sync request path only.
- No real Anthropic/Gemini/xAI provider adapters yet.
- No persistent worker lifecycle loop beyond static agent pool.
- No true real-time file watch/incremental dependency graph yet.
- `/notify-live` requires external token/chat env to function in this environment.
- Autonomy loop still logs placeholder steps instead of model-planned execution steps.

## Remaining highest-impact work

1. Add streaming support path for OpenAI-compatible adapter and provider capability checks.
2. Implement worker loop + task queue for sub-agent execution.
3. Add richer autonomy planner loop using model outputs + tool calls.
4. Add interactive permission prompt callbacks for dangerous operations.
5. Add integration retry/backoff + delivery logging for Telegram notifications.
