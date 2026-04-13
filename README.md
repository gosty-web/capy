# Capy

Capy is a next-generation multi-agent AI coding harness focused on autonomous, long-running software execution.

## Bootstrap progress

This iteration delivers a functional Rust baseline with:

- CLI entrypoint with `--autonomy`, `--task`, `--steps`, `--init-config`, `--input`, and permission modes (`ask`, `smart`, `yolo`).
- Engine report pipeline that summarizes models, tools, commands, agents, and repository context.
- Autonomy run logging to `.capy/autonomy-log.md`.
- Config load/save support via `~/.capy/config.toml`.
- Engine prompt path now uses model client generation (mock fallback or OpenAI-compatible API).
- Model abstraction seed with multi-provider support metadata.
- Typed tool registry containing 50+ tools plus permission-aware safe execution for selected tools.
- Slash-command registry containing 30+ commands plus input parsing.
- Initial persistent-agent topology and repository indexing.

## Build and run

```bash
cargo build
cargo test
cargo run -- --permission-mode smart
cargo run -- --autonomy --task "implement CI hardening" --steps 5
cargo run -- --init-config
cargo run -- --input "/run-safe file.search Capy README.md"
cargo run -- --input "/resume"
cargo run -- --input "/notify release ready"
```

## Docs

- `CLAUDE_CODE_ANALYSIS.md` — source mirror analysis baseline
- `AGENT_HARNESS_RESEARCH.md` — harness design best practices
- `CAPY_ARCHITECTURE.md` — architecture blueprint
- `AGENT.md` — contributor/agent workflow guide
- `USAGE.md` — current usage options
- `BUILD_LOG.md` — chronological execution log

## License

This project is licensed under the MIT License.
