# Claude Code Source Analysis (Initial Baseline)

_Date: 2026-04-10_

## Scope

This baseline compares multiple public Claude Code source mirrors and collections to identify stable architecture patterns to port into Capy.

## Repositories cloned

Primary:
- https://github.com/yasasbanukaofficial/claude-code
- https://github.com/codeaashu/claude-code
- https://github.com/chauncygu/collection-claude-code-source-code

Backups/mirrors discovered and cloned:
- https://github.com/mininic1/collection-claude-code-source-code
- https://github.com/ErinDelacroix/claude-code-source-code
- https://github.com/AgentForge-IO/collection-claude-code-source-code

All clones are under `research/`.

## Structural findings

- `QueryEngine.ts` appears consistently in all major mirrors.
- Tool system is expansive: mirrors include dozens of files with tool-oriented naming (`*tool*.ts`).
- Command layer is broad and modular (`*command*.ts` / slash command handlers).
- Collection repos bundle two code trees (`claude-code-source-code` + `original-source-code`), enabling integrity cross-checking.

## Quantitative scan (quick heuristic)

- `yasasbanukaofficial/claude-code`: ~1903 source/docs files in heuristic scan, 1 `QueryEngine.ts`.
- `codeaashu/claude-code`: ~2140 files, 1 `QueryEngine.ts`.
- `chauncygu/collection-...`: ~3900 files, 2 `QueryEngine.ts` trees.
- `ErinDelacroix/claude-code-source-code`: ~3900 files, 2 `QueryEngine.ts` trees.
- `AgentForge-IO/collection-...`: ~3900 files, 2 `QueryEngine.ts` trees.

## Architecture motifs to replicate in Capy

1. **Single orchestrator loop**
   - A central engine coordinates model calls, tool dispatch, retries, and message streaming.
2. **Explicit tool registry**
   - Tool metadata + schema + permission gating should be centralized, not scattered.
3. **Command routing layer**
   - Slash commands map to typed handlers and internal events.
4. **Memory directory with resumable sessions**
   - Local per-project memory should be first-class and structured.
5. **Permission modes**
   - Multiple approval modes are essential for both safety and velocity.

## Risks observed in mirror ecosystem

- Mirror drift: duplicate repos diverge quickly.
- Provenance ambiguity: collections may include mixed commits.
- Dependency mismatch: stale lockfiles and package manager conflicts in copied snapshots.

## Capy implication

Use mirrored sources as pattern references, but implement clean-room modular Rust architecture and verify behavior with tests rather than line-by-line parity.
