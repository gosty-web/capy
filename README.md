# Capy

Capy is an Electron desktop AI coding workbench with a premium dark interface, native browser panel, real PTY terminal, editor, streaming agent activity, slash commands, mentions, and local session persistence.

## Requirements

- Node.js 20+
- npm
- Provider API keys as needed:
  - `ANTHROPIC_API_KEY`
  - `OPENAI_API_KEY`
  - `GOOGLE_GENERATIVE_AI_API_KEY`
  - `MISTRAL_API_KEY`
  - `OPENROUTER_API_KEY`

Ollama uses `http://localhost:11434/v1` by default and can be changed with `OLLAMA_BASE_URL`.

## Install

```bash
npm install
```

## Run Desktop App

```bash
npm run electron
```

## Development

```bash
npm run electron:dev
```

## Verification

```bash
npm test -- --run
npm run typecheck
npm run build
npm run electron:build
```
