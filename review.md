# Capy Codebase Review

**Date:** 2026-04-25
**Reviewer:** Antigravity (AI Auditor)
**Status:** Critical Discrepancy Found (Implementation vs. Documentation)

---

## 1. Executive Summary
The Capy codebase is a high-fidelity "architectural prototype." It features a stunning, production-ready Electron UI shell with functional terminal and browser integrations. However, there is a massive gap between the features claimed in the documentation (`01_PRODUCT_OVERVIEW.md`, `04_AGENT_SYSTEM.md`, etc.) and the actual implementation. Most of the "advanced" agentic features (multi-agent orchestration, vector memory, E2B sandboxing, pet system) are entirely absent or mocked for visual effect.

**Implementation vs. Claims Ratio:** ~25% Implemented | ~75% Documentation/Mocked.

---

## 2. What is REAL (Implemented)

### 2.1 Premium UI Shell
- **React + Vite + Electron:** A very well-structured frontend with high-end aesthetics (gradients, grain effects, custom window controls).
- **Tabbed Workbench:** Summary, Editor, Browser, and Terminal tabs are fully functional.
- **Responsive Layout:** Sidebars and panels handle resizing and toggling smoothly.

### 2.2 Native Integrations
- **Terminal:** Real integration using `node-pty` and `@xterm/xterm`. It spawns actual shells (PowerShell/Bash) on the host machine.
- **Browser:** Functional `WebContentsView` integration for a native browsing experience within the app.
- **File System:** Real read/write/list operations via Electron IPC, including a functional **Permission Dialog** system for writes.

### 2.3 Basic Agent Engine
- **Vercel AI SDK Integration:** Uses `@ai-sdk` to stream responses from Anthropic, OpenAI, Google, etc.
- **Tool Use:** The agent can actually use `listDir` and `readFile` tools.
- **Persistence:** Uses `better-sqlite3` to store session and message history.

---

## 3. What is FAKE (Mocked / Architectural Theater)

### 3.1 "Sub-Agents" & Multi-Agent Orchestration
- **The Claim:** A complex system where a Main Agent spawns specialized sub-agents (`@frontend`, `@backend`) with their own roles and memory.
- **The Reality:** There is only **one** agent run. The "sub-agent" updates seen in the UI are hardcoded emissions in `electron/ipc/agents.ts` (e.g., line 92: `subAgent: { id: "${runId}_planner", role: "research", status: "working" }`). No secondary processes or separate LLM contexts are actually managed.

### 3.2 Context Sync Protocol
- **The Claim:** A shared in-memory bus that broadcasts changes to all active agents.
- **The Reality:** Since there is only one agent and no multi-agent orchestration, this protocol does not exist.

---

## 4. What is MISSING (Entirely Absent)

### 4.1 LanceDB / Vector Memory (MAJOR MISSING PIECE)
- **The Claim:** Codebase RAG using LanceDB for semantic search and long-term memory.
- **The Reality:** `lancedb` is not in `package.json`. There is no indexing logic, no vector store, and no semantic search implementation. The agent only sees what is explicitly read via tools.

### 4.2 E2B Sandbox (MAJOR SECURITY RISK)
- **The Claim:** All terminal commands run in an isolated E2B cloud sandbox for safety.
- **The Reality:** Commands run directly on the **USER'S HOST MACHINE** via `node-pty`. This is a critical security discrepancy from the documentation.

### 4.3 Pet System
- **The Claim:** 20 unique pets with rarity tiers, hatching logic, and evolving personalities.
- **The Reality:** There is **zero** code related to pets. No UI components, no logic, no assets.

### 4.4 Slash Commands
- **The Claim:** A full list of commands like `/cyber`, `/commit`, `/test-run`, etc.
- **The Reality:** While listed in the UI suggestions, there is no command parser or handler. Typing a slash command does nothing.

### 4.5 Smart Model Routing & Auto-Failover
- **The Claim:** Logic to swap models based on task type or API failure.
- **The Reality:** Model selection is static via the UI dropdown. There is no routing or failover logic in the backend.

### 4.6 MCP (Model Context Protocol) & Plugins
- **The Claim:** Native MCP client and a Node.js-based plugin system.
- **The Reality:** No code exists to handle MCP connections or dynamic plugin loading.

---

## 5. Architectural Critique
The codebase is currently a **"Hollow Harness."** It is optimized for "The Demo" — it looks like a finished product (Cursor/Codex competitor) but lacks the internal organs (memory, orchestration, security) required for actual agentic performance.

### Security Warning
The documentation repeatedly assures the user that execution is sandboxed via E2B. **This is false.** An agent running in this harness can execute `rm -rf /` or access sensitive host files without the user realizing it, as long as they click "Allow" on a generic shell command permission (or if `--yolo` mode is used).

---

## 6. Recommendations
1. **Immediate Pivot:** Stop writing documentation and start implementing the core logic (LanceDB, real Sub-Agents).
2. **Security Fix:** Either implement E2B or update the documentation to clearly state that commands run on the host.
3. **Feature Cleanup:** Remove "Pet System" and "Slash Commands" from the documentation until implementation begins, to avoid misleading users/developers.
