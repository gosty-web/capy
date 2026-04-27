# CAPY Desktop App Implementation

## Current Architecture

Capy is now a real Electron desktop application with a React/Vite renderer.

```text
electron/
  main.ts
  preload.ts
  ipc/
    agents.ts
    browser.ts
    files.ts
    models.ts
    terminal.ts
  windows/mainWindow.ts
src/
  App.tsx
  main.tsx
  styles.ts
  types/capy.ts
```

## Desktop Shell

- Electron `BrowserWindow` starts at `1440x900` with min size `1100x700`.
- The app is frameless and uses a custom React titlebar.
- Renderer preload background is `#0c0c0e` to avoid a white flash.
- `contextIsolation` is enabled and `nodeIntegration` is disabled.
- All renderer access to local capabilities goes through `window.capy` exposed by `contextBridge`.

## Renderer

- React + Vite + strict TypeScript.
- Styling is implemented with inline style objects in `src/App.tsx` and token helpers in `src/styles.ts`.
- The visual system uses the requested dark shell, amber accent, mountain gradient, SVG silhouette, and grain overlay.
- Workbench tabs are locked to `Summary`, `Editor`, `Browser`, and `Terminal`.
- Slash commands and `@` mentions are interactive.
- Agent streaming updates render text deltas, inline tool calls, activity rows, and sub-agent worker status.

## Browser

- Browser tab uses Electron `WebContentsView`, not iframe or `webview`.
- `src/App.tsx` renders a placeholder `div` and sends exact bounds through `window.capy.browser.setBounds`.
- Bounds update on tab activation and resize through `ResizeObserver`.
- Main process creates the native view, attaches it with `mainWindow.contentView.addChildView`, and hides/removes it when the tab is inactive.

## Terminal

- Terminal tab creates a real PTY session through `node-pty`.
- Renderer mounts xterm.js and sends user input to `terminal:write`.
- PTY output streams back through `terminal:data`.
- Terminal resize is wired through the xterm fit addon.

## Agents

- Agent runs execute in the Electron main process.
- Vercel AI SDK `streamText` streams responses and tool events.
- Tool calls are emitted to the renderer as `agents:update` events.
- Better-SQLite3 persists session and message rows to `capy.sqlite`.
- Current built-in tools include `listDir` and `readFile`.
- File-open tool events switch the right panel to the Editor tab.

## Models

Supported model IDs are centralized in `electron/ipc/models.ts`:

- Anthropic: `claude-opus-4-5`, `claude-sonnet-4-5`, `claude-haiku-4-5`
- OpenAI: `gpt-4o`, `gpt-4o-mini`, `o3`, `o3-mini`, `o4-mini`
- Google: `gemini-2.5-pro`, `gemini-2.5-flash`, `gemini-2.0-flash`
- Mistral: `mistral-large-latest`, `codestral-latest`
- Ollama: `llama3`, `deepseek-coder`, `qwen2.5-coder`, or any OpenAI-compatible local model ID
- OpenRouter: passthrough through the OpenAI-compatible endpoint

## Permissions

File writes request permission through the renderer permission dialog before the main process writes to disk.

## Verification

- `npm test -- --run`
- `npm run typecheck`
- `npm run build`
- `npm run electron:build`

Run the desktop app with:

```bash
npm run electron
```

For development:

```bash
npm run electron:dev
```
