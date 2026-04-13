# AGENT.md

## Project structure

- `src/main.rs`: CLI entry point.
- `src/lib.rs`: module exports.
- `src/{engine,models,tools,agents,context,memory,permissions,integrations,ui}`: subsystem modules.
- `research/`: external source clones and analysis artifacts.

## Build & test

```bash
cargo build
cargo test
cargo fmt
cargo clippy --all-targets --all-features
```

## Conventions

- Favor explicit types and `Result`-based error handling.
- Keep modules cohesive with small public APIs.
- Avoid hardcoding secrets; use env/config.
- Add tests for policy and orchestration logic.

## Architectural notes

- Clean-room implementation inspired by public architecture patterns.
- Tool execution must be policy-gated by default.
- Memory should be local-first and resumable.
