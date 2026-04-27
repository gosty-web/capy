# CAPY — Core Architecture & Logic
## Technical Specification for Builders
**Version:** 1.0.0-alpha

---

## 1. Directory Structure

```
capy/                                    ← repository root
├── package.json
├── tsconfig.json
├── .env.example
├── README.md
├── LICENSE
│
├── src/
│   ├── index.ts                         ← entry point: parses CLI args, renders TUI
│   │
│   ├── cli/
│   │   ├── entry.ts                     ← Commander.js config, capy --yolo etc.
│   │   └── onboarding.ts                ← first-run trust prompt + API key setup
│   │
│   ├── ui/                              ← All Ink/React TUI components
│   │   ├── App.tsx                      ← root component, layout orchestrator
│   │   ├── panels/
│   │   │   ├── ChatPanel.tsx            ← main conversation feed
│   │   │   ├── AgentChatterPanel.tsx    ← inter-agent communication feed
│   │   │   ├── StatusBar.tsx            ← bottom bar: model, tokens, pet
│   │   │   ├── HeaderBar.tsx            ← top bar: project name, active agents
│   │   │   └── PermissionDialog.tsx     ← approval modal for tool calls
│   │   ├── components/
│   │   │   ├── Message.tsx              ← renders a single message (user/agent)
│   │   │   ├── ToolCall.tsx             ← renders a tool call with args + result
│   │   │   ├── AgentBadge.tsx           ← colored badge for agent role
│   │   │   ├── Spinner.tsx              ← animated thinking/working indicator
│   │   │   ├── Verb.tsx                 ← action verb shown during tool calls
│   │   │   ├── ThoughtBubble.tsx        ← pet comment bubble
│   │   │   ├── PetDisplay.tsx           ← renders the pet ASCII art
│   │   │   └── InputArea.tsx            ← user input + slash command autocomplete
│   │   └── themes/
│   │       ├── theme.types.ts           ← CapyTheme interface
│   │       ├── presets/
│   │       │   ├── capy-gold.ts         ← default theme
│   │       │   ├── midnight.ts
│   │       │   ├── hacker-green.ts
│   │       │   ├── snow.ts
│   │       │   ├── obsidian.ts
│   │       │   └── ember.ts
│   │       └── theme-manager.ts         ← loads, applies, hot-reloads themes
│   │
│   ├── agents/
│   │   ├── main-agent.ts                ← orchestrator agent logic
│   │   ├── sub-agent.ts                 ← worker agent base class
│   │   ├── agent-registry.ts            ← tracks all active agents
│   │   ├── agent-router.ts              ← model routing + failover logic
│   │   ├── context-sync.ts              ← change bus: broadcasts diffs to agents
│   │   ├── agent-runner.ts              ← runs a single agent loop (tool call cycle)
│   │   └── specializations/
│   │       ├── frontend.ts
│   │       ├── backend.ts
│   │       ├── testing.ts
│   │       ├── security.ts
│   │       ├── docs.ts
│   │       └── researcher.ts
│   │
│   ├── tools/
│   │   ├── index.ts                     ← exports all tools + registry
│   │   ├── filesystem.ts                ← read_file, write_file, edit_file, etc.
│   │   ├── terminal.ts                  ← run_command, run_background via E2B
│   │   ├── memory.ts                    ← query_memory, update_memory
│   │   ├── web.ts                       ← web_search, fetch_url
│   │   ├── code.ts                      ← run_tests, run_linter, run_type_check
│   │   └── agent-tools.ts               ← spawn_agent, message_agent, etc.
│   │
│   ├── memory/
│   │   ├── lancedb.ts                   ← LanceDB connection + query helpers
│   │   ├── indexer.ts                   ← indexes codebase files into LanceDB
│   │   ├── embedder.ts                  ← generates embeddings (local or API)
│   │   ├── memory-graph.ts              ← file/function dependency graph
│   │   └── markdown-memory.ts           ← reads/writes .md memory files
│   │
│   ├── providers/
│   │   ├── index.ts                     ← resolves model string to AI SDK provider
│   │   ├── anthropic.ts
│   │   ├── openai.ts
│   │   ├── google.ts
│   │   ├── kimi.ts
│   │   ├── ollama.ts
│   │   ├── lmstudio.ts
│   │   └── openrouter.ts
│   │
│   ├── sandbox/
│   │   ├── e2b.ts                       ← E2B sandbox lifecycle manager
│   │   └── command-runner.ts            ← queues and runs commands in sandbox
│   │
│   ├── mcp/
│   │   ├── client.ts                    ← MCP client, connects to servers
│   │   ├── registry.ts                  ← lazy-loads MCP servers as needed
│   │   └── tool-bridge.ts               ← converts MCP tools to Capy tool format
│   │
│   ├── plugins/
│   │   ├── loader.ts                    ← lazy-loads plugins from ~/.capybara/plugins/
│   │   └── registry.ts                  ← tracks loaded plugins
│   │
│   ├── commands/
│   │   ├── index.ts                     ← slash command registry
│   │   ├── plan.ts
│   │   ├── debug.ts
│   │   ├── codereview.ts
│   │   ├── cyber.ts
│   │   ├── pet.ts
│   │   ├── theme.ts
│   │   └── ... (one file per command)
│   │
│   ├── config/
│   │   ├── config.ts                    ← loads + validates capy config
│   │   ├── env.ts                       ← loads ~/.capybara/.env
│   │   └── schema.ts                    ← Zod schema for config validation
│   │
│   ├── pets/
│   │   ├── pet-engine.ts                ← manages active pet, comment triggers
│   │   ├── hatching.ts                  ← /pet command hatching flow
│   │   └── definitions/                 ← one file per pet (ASCII art + personality)
│   │       ├── capybara.ts
│   │       ├── axolotl.ts
│   │       └── ... (20 pets total)
│   │
│   ├── logger/
│   │   ├── session-logger.ts            ← writes session-[ts].json
│   │   └── exporter.ts                  ← generates markdown report from session
│   │
│   └── types/
│       ├── agent.types.ts
│       ├── tool.types.ts
│       ├── config.types.ts
│       ├── pet.types.ts
│       └── message.types.ts
│
├── scripts/
│   ├── install.sh                       ← macOS/Linux install script
│   └── install.ps1                      ← Windows install script
│
└── dist/                                ← compiled output (gitignored)
```

---

## 2. The Config System

### 2.1 File Locations

```
~/.capybara/                                 ← Capy home dir (created on first run)
├── .env                                 ← all API keys live here ONLY
├── config.ts                            ← user preferences, exported as default
├── db/                                  ← LanceDB global memory
├── logs/                                ← session logs
├── pets/                                ← pet soul files + state
│   ├── my-pet.md                        ← active pet's soul file
│   └── pets-state.json                  ← unlocked pets, active pet, etc.
├── plugins/                             ← installed plugins
│   └── [plugin-name]/
├── mcps.json                            ← MCP server configurations
├── agents/                              ← custom agent specialization overrides
│   └── [role].md
└── themes/                              ← custom user-created themes
    └── [theme-name].ts
```

For project-level config (optional, only when user chooses):
```
[project-root]/
└── .capybara/
    ├── config.ts                        ← project-level overrides
    ├── memory/                          ← project memory
    │   ├── codebase.md
    │   ├── decisions.md
    │   └── agents/
    ├── artifacts/                       ← planning artifacts
    │   └── [task-name]-[ts].md
    └── db/                              ← project-level LanceDB (if not global)
```

**Config Resolution Order (highest to lowest priority):**
1. CLI flags (`--yolo`, `--safe`, `--model`)
2. Project `.capybara/config.ts` (if exists)
3. Global `~/.capybara/config.ts`
4. Built-in defaults

### 2.2 Config Schema

```typescript
// ~/.capybara/config.ts
import type { CapyConfig } from 'capy-harness';

const config: CapyConfig = {
  // Model configuration
  models: {
    primary: 'claude-sonnet-4-6',           // default main agent model
    routing: 'auto',                         // 'auto' | 'manual'
    fallback: ['gemini-3.1-flash', 'gpt-4o'] // failover order
  },

  // Permission configuration
  permissions: {
    mode: 'ask-always',                      // 'ask-always' | 'ask-destructive' | 'auto'
    autoApprove: [],                         // specific tools to always auto-approve
  },

  // Memory configuration
  memory: {
    location: 'global',                      // 'global' | 'project' | 'both'
    embedder: 'openai',                      // 'openai' | 'ollama' | 'local'
    chunkSize: 1000,                         // tokens per chunk
    autoIndex: true,                         // index on startup
  },

  // UI configuration
  ui: {
    theme: 'capy-gold',
    density: 'normal',                       // 'compact' | 'normal' | 'spacious'
    showAgentChatter: false,                 // toggle with Tab
    showTokenCount: true,
    showTimestamps: false,
    animationsEnabled: true,
  },

  // Sandbox
  sandbox: {
    provider: 'e2b',                         // 'e2b' | 'local' (local = risky)
  },

  // Pet
  pet: {
    enabled: true,
    commentFrequency: 'medium',              // 'low' | 'medium' | 'high' | 'off'
  }
};

export default config;
```

### 2.3 Environment Variables

All API keys live exclusively in `~/.capybara/.env`. Never committed to git.

```env
# ~/.capybara/.env

# AI Providers
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GOOGLE_GENERATIVE_AI_API_KEY=AIza...
KIMI_API_KEY=...
OPENROUTER_API_KEY=sk-or-...

# Sandbox
E2B_API_KEY=e2b_...

# MCP Authentication
GITHUB_TOKEN=ghp_...

# Optional: Embedding provider (if using OpenAI for embeddings)
EMBEDDING_PROVIDER=openai
```

---

## 3. The Agent Loop

This is the core execution cycle. Every agent — main and sub — runs this loop.

```typescript
async function agentLoop(agent: Agent): Promise<void> {
  // 1. Build context
  const context = await buildContext(agent);
  
  // 2. Stream response with tools
  const stream = streamText({
    model: resolveModel(agent.model),
    system: buildSystemPrompt(agent, context),
    messages: agent.messageHistory,
    tools: resolveTools(agent),
    stopWhen: stepCountIs(50),  // max 50 tool call steps per turn
    onStepStart: (step) => {
      broadcastThinking(agent.role, step);
    },
    onChunk: (chunk) => {
      if (chunk.type === 'text-delta') broadcastText(agent.role, chunk.textDelta);
      if (chunk.type === 'tool-call') broadcastToolCall(agent.role, chunk);
    },
  });

  // 3. Wait for all steps to complete
  const result = await stream.finalize();
  
  // 4. Handle tool results
  for (const toolCall of result.toolCalls) {
    const approved = await requestPermission(toolCall);
    if (!approved) {
      pushMessage(agent, 'user', `Tool call declined: ${toolCall.toolName}`);
      continue;
    }
    const toolResult = await executeTool(toolCall);
    
    // If a file was changed → broadcast to other agents
    if (isFileChangeToolCall(toolCall)) {
      contextSyncBus.emit('file-changed', {
        agent: agent.role,
        tool: toolCall.toolName,
        path: toolCall.args.path,
        summary: await summarizeChange(toolCall, toolResult)
      });
    }
    
    pushToolResult(agent, toolCall.toolCallId, toolResult);
  }
  
  // 5. Update memory
  await updateAgentMemory(agent, result);
  
  // 6. Report to main agent if sub-agent
  if (agent.role !== 'main' && isTaskComplete(result)) {
    await reportToMainAgent(agent, result);
  }
}
```

### 3.1 Context Building

Before every agent turn, context is built from:

```typescript
async function buildContext(agent: Agent): Promise<string> {
  const parts: string[] = [];
  
  // 1. Project architecture overview
  const codebaseMd = await readMemoryFile('codebase.md');
  if (codebaseMd) parts.push(`## Codebase Overview\n${codebaseMd}`);
  
  // 2. Agent-specific memory
  const agentMd = await readMemoryFile(`agents/${agent.role}.md`);
  if (agentMd) parts.push(`## Your Memory\n${agentMd}`);
  
  // 3. Recent changes from other agents (last 10)
  const recentChanges = contextSyncBus.getRecent(10);
  if (recentChanges.length) {
    parts.push(`## Recent Changes by Other Agents\n${formatChanges(recentChanges)}`);
  }
  
  // 4. Relevant code from LanceDB (top 5 chunks by semantic similarity to current task)
  if (agent.currentTask) {
    const relevant = await queryLanceDB(agent.currentTask, { limit: 5 });
    if (relevant.length) parts.push(`## Relevant Code\n${formatCodeChunks(relevant)}`);
  }
  
  return parts.join('\n\n');
}
```

### 3.2 System Prompt Construction

The system prompt is built dynamically per agent per turn:

```typescript
function buildSystemPrompt(agent: Agent, context: string): string {
  return `
# CAPY AGENT — ${agent.role.toUpperCase()}
You are ${agent.role === 'main' ? 'the main orchestrator agent' : `the ${agent.role} specialist agent`} in the Capy agentic harness.

## Your Identity
- Role: ${agent.role}
- Model: ${agent.model}
- Session started: ${agent.sessionStart}
- Current task: ${agent.currentTask ?? 'Awaiting direction'}

## Your Capabilities
You have access to the following tools: ${listTools(agent)}
[Full tool descriptions injected here — see tool spec]

## How You Work
1. THINK before acting. State your reasoning.
2. Read before writing. Always understand before changing.
3. Create an Artifact for any task longer than 3 steps.
4. Complete each step fully before moving to the next.
5. Verify your work. Run tests or check output.
6. Document what you did and why.
7. Report clearly when blocked.

## Context
${context}

## Standards
- Never write commented-out code. Delete what you don't need.
- Never use 'any' in TypeScript.
- Always handle errors explicitly.
- Use the project's existing patterns. Do not introduce new patterns without reason.
- Small, focused commits of work. One thing at a time.

${agent.role !== 'main' ? `## Reporting
When your task is complete, call \`report_to_main\` with a clear summary.
If you are blocked, call \`report_to_main\` with what you need.
Do not go silent.` : ''}
`.trim();
}
```

---

## 4. Context Sync Bus

The context sync bus is the nervous system connecting all agents.

```typescript
// src/agents/context-sync.ts
import { EventEmitter } from 'events';

export interface ChangeEvent {
  agent: string;
  action: 'write' | 'edit' | 'delete' | 'move' | 'create';
  path: string;
  summary: string;           // AI-generated one-line summary
  timestamp: number;
  diffPreview?: string;      // first 200 chars of diff
}

class ContextSyncBus extends EventEmitter {
  private history: ChangeEvent[] = [];
  private maxHistory = 100;

  publish(event: ChangeEvent): void {
    this.history.unshift(event);
    if (this.history.length > this.maxHistory) this.history.pop();
    this.emit('change', event);       // broadcast to all listeners
  }

  getRecent(n: number): ChangeEvent[] {
    return this.history.slice(0, n);
  }

  getChangesFor(path: string): ChangeEvent[] {
    return this.history.filter(e => e.path === path);
  }
}

export const contextSyncBus = new ContextSyncBus();
```

Every agent subscribes to `contextSyncBus` on creation:
```typescript
contextSyncBus.on('change', async (event: ChangeEvent) => {
  if (event.agent === this.role) return; // ignore own changes
  
  // Non-disruptive: just update the agent's context snapshot
  this.contextSnapshot.recentChanges.push(event);
  
  // Update LanceDB for changed file (async, non-blocking)
  void updateVectorStore(event.path);
  
  // Notify TUI
  broadcastToTUI('sync-notification', event);
});
```

---

## 5. LanceDB Memory System

### 5.1 Connection & Tables

```typescript
// src/memory/lancedb.ts
import * as lancedb from '@lancedb/lancedb';

let db: lancedb.Connection;

export async function getDB(): Promise<lancedb.Connection> {
  if (!db) {
    const dbPath = config.memory.location === 'global'
      ? path.join(os.homedir(), '.capy', 'db')
      : path.join(process.cwd(), '.capy', 'db');
    db = await lancedb.connect(dbPath);
  }
  return db;
}

// Tables:
// 1. 'code_chunks'     — chunked codebase content with embeddings
// 2. 'file_metadata'  — file path, last modified, chunk count
// 3. 'memory_notes'   — agent memory entries
// 4. 'change_history' — change events from context sync bus
```

### 5.2 Indexing the Codebase

```typescript
export async function indexProject(projectRoot: string): Promise<void> {
  const db = await getDB();
  const table = await db.openTable('code_chunks').catch(() => 
    db.createTable('code_chunks', [])
  );
  
  const files = await glob('**/*.{ts,tsx,js,jsx,py,go,rs,md}', {
    cwd: projectRoot,
    ignore: ['node_modules/**', '.git/**', 'dist/**', '.capybara/**']
  });

  for (const file of files) {
    const content = await fs.readFile(path.join(projectRoot, file), 'utf-8');
    const chunks = chunkCode(content, file);  // chunk by function/class/section
    
    for (const chunk of chunks) {
      const embedding = await embed(chunk.text);
      await table.add([{
        id: `${file}:${chunk.startLine}`,
        file_path: file,
        content: chunk.text,
        start_line: chunk.startLine,
        end_line: chunk.endLine,
        chunk_type: chunk.type,  // 'function' | 'class' | 'import' | 'block'
        embedding,
        indexed_at: Date.now(),
      }]);
    }
  }
}
```

### 5.3 Querying

```typescript
export async function queryMemory(
  query: string, 
  options: { limit?: number; filter?: string } = {}
): Promise<CodeChunk[]> {
  const db = await getDB();
  const table = await db.openTable('code_chunks');
  const queryEmbedding = await embed(query);
  
  let search = table
    .vectorSearch(queryEmbedding)
    .limit(options.limit ?? 5);
    
  if (options.filter) {
    search = search.where(options.filter);  // SQL filter e.g. "file_path LIKE 'src/api/%'"
  }
  
  return search.toArray();
}
```

---

## 6. Provider Resolution

```typescript
// src/providers/index.ts
import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';  // for OpenRouter, Ollama, LMStudio
import type { LanguageModel } from 'ai';

const MODEL_MAP: Record<string, () => LanguageModel> = {
  // Anthropic
  'claude-sonnet-4-6': () => anthropic('claude-sonnet-4-6'),
  'claude-opus-4-6': () => anthropic('claude-opus-4-6'),
  'claude-haiku-4-5': () => anthropic('claude-haiku-4-5-20251001'),
  
  // OpenAI
  'gpt-5.2-codex': () => openai('gpt-5.2-codex'),
  'gpt-5.3-codex': () => openai('gpt-5.3-codex'),
  'gpt-5.4-codex': () => openai('gpt-5.4-codex'),
  'gpt-4o': () => openai('gpt-4o'),
  
  // Google
  'gemini-3-flash': () => google('gemini-3.0-flash'),
  'gemini-3.1-flash': () => google('gemini-3.1-flash'),
  'gemini-3.1-pro': () => google('gemini-3.1-pro'),
  
  // Kimi (via OpenAI-compatible API)
  'kimi-k2-s': () => createOpenAI({
    baseURL: 'https://api.moonshot.cn/v1',
    apiKey: process.env.KIMI_API_KEY!
  })('moonshot-v1-8k'),
  
  // Ollama (local)
  // format: 'ollama/[model-name]'
  
  // OpenRouter
  // format: 'openrouter/[model-name]'
};

export function resolveModel(modelString: string): LanguageModel {
  if (modelString.startsWith('ollama/')) {
    const model = modelString.replace('ollama/', '');
    return createOpenAI({ baseURL: 'http://localhost:11434/v1', apiKey: 'ollama' })(model);
  }
  
  if (modelString.startsWith('lmstudio/')) {
    const model = modelString.replace('lmstudio/', '');
    return createOpenAI({ baseURL: 'http://localhost:1234/v1', apiKey: 'lmstudio' })(model);
  }
  
  if (modelString.startsWith('openrouter/')) {
    const model = modelString.replace('openrouter/', '');
    return createOpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY!
    })(model);
  }
  
  const factory = MODEL_MAP[modelString];
  if (!factory) throw new Error(`Unknown model: ${modelString}`);
  return factory();
}
```

---

## 7. Model Routing Logic

```typescript
// src/agents/agent-router.ts
interface RoutingDecision {
  model: string;
  reason: string;
}

const TASK_MODEL_AFFINITY: Record<string, string[]> = {
  'frontend': ['kimi-k2-s', 'claude-sonnet-4-6', 'gemini-3.1-pro'],
  'backend': ['gpt-5.4-codex', 'claude-opus-4-6', 'claude-sonnet-4-6'],
  'testing': ['claude-sonnet-4-6', 'gpt-5.2-codex', 'gemini-3.1-flash'],
  'security': ['claude-opus-4-6', 'gpt-5.4-codex'],
  'docs': ['claude-sonnet-4-6', 'gemini-3.1-pro', 'gpt-4o'],
  'research': ['claude-opus-4-6', 'gemini-3.1-pro', 'gpt-5.4-codex'],
  'database': ['claude-sonnet-4-6', 'gpt-5.4-codex'],
  'general': ['claude-sonnet-4-6', 'gpt-4o', 'gemini-3.1-flash'],
};

export async function routeTask(
  taskType: string,
  availableModels: string[]
): Promise<RoutingDecision> {
  const preferred = TASK_MODEL_AFFINITY[taskType] ?? TASK_MODEL_AFFINITY['general'];
  
  for (const model of preferred) {
    if (!availableModels.includes(model)) continue;
    const isHealthy = await checkModelHealth(model);
    if (isHealthy) {
      return { model, reason: `Best match for ${taskType} tasks` };
    }
  }
  
  // Fallback: first healthy available model
  for (const model of availableModels) {
    const isHealthy = await checkModelHealth(model);
    if (isHealthy) return { model, reason: 'Fallback — preferred models unavailable' };
  }
  
  throw new Error('No healthy models available');
}

async function checkModelHealth(model: string): Promise<boolean> {
  try {
    // Minimal probe: 1-token request
    await generateText({
      model: resolveModel(model),
      prompt: 'ping',
      maxTokens: 1,
    });
    return true;
  } catch {
    return false;
  }
}
```

---

## 8. E2B Sandbox Manager

```typescript
// src/sandbox/e2b.ts
import { Sandbox } from 'e2b';

let activeSandbox: Sandbox | null = null;

export async function getSandbox(): Promise<Sandbox> {
  if (!activeSandbox) {
    activeSandbox = await Sandbox.create({
      apiKey: process.env.E2B_API_KEY,
      // Custom template with common dev tools pre-installed
    });
    
    // Copy project files into sandbox for cyber/test runs
    await syncProjectToSandbox(activeSandbox);
  }
  return activeSandbox;
}

export async function runInSandbox(
  command: string,
  options: { 
    onStdout?: (data: string) => void; 
    onStderr?: (data: string) => void;
    cwd?: string;
  } = {}
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const sandbox = await getSandbox();
  
  const result = await sandbox.commands.run(command, {
    cwd: options.cwd ?? '/home/user/project',
    onStdout: options.onStdout,
    onStderr: options.onStderr,
  });
  
  return {
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
  };
}

export async function closeSandbox(): Promise<void> {
  if (activeSandbox) {
    await activeSandbox.close();
    activeSandbox = null;
  }
}

// Called on process exit
process.on('exit', () => { void closeSandbox(); });
process.on('SIGINT', () => { void closeSandbox(); process.exit(0); });
```

---

## 9. Permission System

```typescript
// Permissions are handled via a Promise-based gate
// The gate resolves when the user approves or denies in the TUI

export async function requestPermission(toolCall: ToolCall): Promise<boolean> {
  // Auto-approved tools never go through the gate
  const AUTO_APPROVED = ['read_file', 'list_directory', 'query_memory', 'web_search'];
  if (AUTO_APPROVED.includes(toolCall.toolName)) return true;
  
  // --yolo mode: auto-approve everything
  if (process.env.CAPY_YOLO === 'true') return true;
  
  // Emit event to TUI to show permission dialog
  // Returns a Promise that resolves when user presses Y or N
  return new Promise((resolve) => {
    permissionBus.emit('request', {
      toolCall,
      onApprove: () => resolve(true),
      onDeny: () => resolve(false),
    });
  });
}
```

---

## 10. Build Commands

```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc --project tsconfig.json",
    "start": "node dist/index.js",
    "lint": "eslint src/**/*.ts",
    "type-check": "tsc --noEmit",
    "test": "vitest",
    "prepublishOnly": "npm run build"
  }
}
```

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noImplicitAny": true,
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "jsx": "react",
    "jsxImportSource": "ink"
  }
}
```

---

## 11. Key Dependencies

```json
{
  "dependencies": {
    "ai": "^6.0.0",
    "@ai-sdk/anthropic": "latest",
    "@ai-sdk/openai": "latest",
    "@ai-sdk/google": "latest",
    "ink": "^6.5.1",
    "@inkjs/ui": "latest",
    "react": "^19.0.0",
    "@lancedb/lancedb": "latest",
    "e2b": "latest",
    "@e2b/code-interpreter": "latest",
    "@modelcontextprotocol/sdk": "latest",
    "commander": "latest",
    "inquirer": "latest",
    "zod": "^3.23.0",
    "dotenv": "^16.0.0",
    "glob": "^11.0.0",
    "chokidar": "^4.0.0",
    "chalk": "^5.0.0",
    "figures": "^6.0.0",
    "ink-text-input": "^6.0.0",
    "ink-spinner": "^5.0.0",
    "ink-gradient": "^3.0.0",
    "ink-big-text": "^2.0.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "tsx": "^4.0.0",
    "vitest": "^2.0.0",
    "@types/react": "^19.0.0",
    "@types/node": "^22.0.0",
    "eslint": "^9.0.0"
  }
}
```

---

## 12. Data Flow: A Full Request

```
User types: "Add a rate limiter to the API endpoints"

1. InputArea captures input → sends to main agent
2. Main agent THINKS:
   - Queries LanceDB: "API endpoints, rate limiting, middleware"
   - Reads: src/api/routes.ts, src/middleware/index.ts
   - Creates Artifact: add-rate-limiter-[ts].md
3. Main agent PLANS in Artifact:
   - Step 1: Add rate-limiter package
   - Step 2: Create middleware/rate-limit.ts
   - Step 3: Apply to all routes in routes.ts
   - Step 4: Add tests
   - Step 5: Update docs
4. Main agent SPAWNS: @testing agent (claude-sonnet-4-6)
5. Both agents work in parallel:
   - Main: implements middleware + routes changes
   - Testing: prepares test harness + writes tests in parallel
6. Each file write → permission dialog → user approves
7. Each write → context sync bus → testing agent is notified
8. Testing agent runs tests in E2B sandbox
9. Tests pass → testing agent reports to main
10. Main agent reports to user: ✅ complete
11. Session logger records every step
12. Pet comments: "Wow, no one ever tests their rate limiters. Respect."
```
