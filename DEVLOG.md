# CAPY Devlog

## 2026-04-25

### Session Goal

Build Capy as a premium desktop-style web app inspired by Codex Desktop, not a terminal harness. The requested surface includes a chat interface, toggleable sidebar, right workbench panel with text editor and browser, terminal, plugins, automations, agent tool-call visibility, message queueing, and steer controls.

### Repository Read

- Root project is documentation-heavy and contains product/architecture specs.
- `claude-code/` is a nested Git repository containing a copied TypeScript CLI source tree and README. It has no package manifest in this workspace and is not a runnable web app.
- Root folder has no package manifest, so the implementation target is a new root-level React/Vite web app.
- Existing docs describe Capy as an agentic coding harness and terminal/TUI product. This session changes the product direction toward a desktop-style AI workbench.

### Decisions

- Build a code-native React app at the root instead of editing the nested CLI source tree.
- Keep the app web-runnable while shaping it like a desktop application.
- Use an iframe-backed browser preview with URL controls. A pure web app cannot bypass `X-Frame-Options`/CSP for every URL; a future Electron/Tauri shell should replace it with a native webview for true arbitrary browsing.
- Use local simulated state for agents, tool calls, queueing, plugins, automations, and terminal so the first app surface is interactive and testable.
- Use a warm dark premium visual system: charcoal surfaces, amber/copper accents, compact desktop chrome, and a generated cozy gradient background asset.

### Files Planned

- Create `package.json`, `index.html`, `src/`, and test setup for the root web app.
- Create `docs/superpowers/plans/2026-04-25-capy-desktop-app.md`.
- Create `DESKTOP_APP_IMPLEMENTATION.md`.
- Update `01_PRODUCT_OVERVIEW.md`.
- Keep this `DEVLOG.md` updated as work progresses.

### Implementation Completed

- Added a root Vite/React desktop-style web app.
- Added a premium Codex Desktop-inspired shell with:
  - left toggleable project sidebar
  - central chat composer
  - queue controls
  - steer controls
  - visible agent tool-call timeline
  - right workbench panel
  - Summary, Editor, Browser, Terminal, Plugins, Automations, and Activity tabs
  - plugin toggles
  - automation toggles
  - simulated terminal command execution
  - iframe browser preview with URL opening
- Generated and copied a clean warm dark cozy gradient image to `public/capy-cozy-gradient.png`.
- Updated `01_PRODUCT_OVERVIEW.md` so the product direction is now a desktop AI workbench.
- Added `DESKTOP_APP_IMPLEMENTATION.md` with the web implementation details and native desktop path.

### TDD Notes

- First test run failed because the app was an empty placeholder.
- Fixed one test harness import issue, then confirmed all feature tests failed for missing UI.
- Implemented the app until all tests passed.

### Verification

- `npm test -- --run`: passed, 4 tests.
- `npm run build`: passed, Vite production build completed.
- Browser verification:
  - Loaded `http://127.0.0.1:5173/`.
  - Checked desktop viewport `1366x768`.
  - Checked mobile viewport `390x844`.
  - Fixed initial asset mismatch where the generated image contained UI behind the UI.
  - Fixed mobile horizontal overflow and clipped controls.
  - Console has only the React DevTools informational message in dev mode.

### Continuation: Native Desktop Build

- Migrated the active app surface from the earlier web-style prototype into a strict TypeScript Electron architecture.
- Added `electron/main.ts`, `electron/preload.ts`, IPC modules, and `electron/windows/mainWindow.ts`.
- Implemented a frameless Electron `BrowserWindow` with custom titlebar controls, hidden frame, dark preload background, and secure `contextBridge` APIs.
- Replaced the iframe browser surface with a native `WebContentsView` IPC host. The renderer now reserves a placeholder div and sends exact bounds through `ResizeObserver`.
- Replaced simulated terminal behavior with `node-pty` IPC and an xterm.js renderer mount.
- Added file IPC with read/list/open/write APIs and a permission request/response dialog for writes.
- Added AI model IPC and a provider registry for Anthropic, OpenAI, Google, Mistral, Ollama, and OpenRouter model IDs.
- Added an AI SDK streaming agent runner in the Electron main process with Better-SQLite session/message persistence, tool-call events, file-open events, cancellation, and sub-agent status events.
- Rebuilt the renderer as `src/App.tsx` with inline style objects, four workbench tabs, mountain/grain background, sidebar/right-panel toggles, slash commands, mentions, queued message indicator, steer controls, inline tool-call rows, and sub-agent worker panels.
- Added `src/types/capy.ts`, `src/styles.ts`, `tsconfig.json`, `tsconfig.electron.json`, `vite.config.ts`, and `scripts/dev-electron.mjs`.
- Updated the test contract so it covers native browser IPC, terminal IPC, streaming agent updates, slash commands, mentions, and the locked four-tab workbench.
- Removed stale web-prototype renderer entry files so the active app path is TypeScript/Electron-only.

### Native Verification

- `npm test -- --run`: passed, 6 tests.
- `npm run typecheck`: passed for renderer and Electron.
- `npm run build`: passed, Vite production build completed.
- `npm run electron:build`: passed, Electron TypeScript compiled to `dist-electron`.
- `npm install --package-lock-only --ignore-scripts`: refreshed the lockfile for the new Electron dependencies.
- Electron smoke launch: production Electron app started and was stopped cleanly after startup verification.

### Current Runtime Notes

- Real AI responses require the relevant provider key in the environment, for example `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `MISTRAL_API_KEY`, or `OPENROUTER_API_KEY`.
- Ollama support targets an OpenAI-compatible local endpoint at `http://localhost:11434/v1` by default.
- The browser panel now uses Electron `WebContentsView`, not an iframe.
- The terminal panel now uses a real PTY via `node-pty`, not simulated command history.
