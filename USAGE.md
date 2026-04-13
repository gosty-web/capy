# Capy Usage (Bootstrap)

## Initialize config

```bash
cargo run -- --init-config
```

This creates `~/.capy/config.toml` with default model + permission mode.

## Run modes

```bash
cargo run -- --permission-mode smart
cargo run -- --permission-mode ask
cargo run -- --permission-mode yolo --autonomy --task "plan and apply docs updates" --steps 4
```

## Permission modes

- `ask`: only low-risk actions auto-allowed.
- `smart`: safe + elevated actions auto-allowed.
- `yolo`: all actions auto-allowed.

## Current bootstrap capabilities

- 8 default model specs across 6 providers.
- 50+ default tools in a typed registry.
- safe tool executor for `file.read`, `file.search`, `git.status`, and guarded `file.write`.
- 30+ slash commands pre-registered + slash/prompt parser.
- 5 persistent default agent roles.
- repository file indexing via `walkdir`.
- autonomy run logging to `.capy/autonomy-log.md`.

## Next milestone

- streaming model adapter traits
- tool execution policy enforcement by permission mode
- session memory persistence workflow expansion
- Telegram/Discord message dispatch clients


## One-shot input mode

```bash
cargo run -- --input "/status"
cargo run -- --input "/tools"
cargo run -- --input "/run-safe file.search Capy README.md"
cargo run -- --input "/run-safe file.write /tmp/demo.txt hello from capy"
cargo run -- --input "/resume"
```

This runs the command dispatcher path directly without interactive UI.


## Model generation path

- If `OPENAI_API_KEY` is set, Capy uses the OpenAI-compatible HTTP path (`OPENAI_BASE_URL` optional).
- If not set, Capy automatically falls back to a local mock model client for deterministic offline development.


## Notification commands

```bash
cargo run -- --input "/notify release candidate ready"
cargo run -- --input "/notify-live release candidate ready"
```

- `/notify` always dry-runs and is safe for local testing.
- `/notify-live` requires `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` env vars.
