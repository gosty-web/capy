# CAPY — Backend Infrastructure
## Tools, MCP, Plugins, Sandbox, Config & Logging
**Version:** 1.0.0-alpha

---

## 1. Tool System

### 1.1 Tool Registration

All tools are registered in a central registry. Every tool must have:
- A name (used by the AI when calling)
- A description (seen by the AI — must be clear and specific)
- A Zod input schema
- An execute function
- A permission level

```typescript
// src/tools/index.ts
import { tool } from 'ai';
import { z } from 'zod';

export const allTools = {
  
  read_file: tool({
    description: `Read the contents of a file from the filesystem. Returns file content with line numbers.
    Use this to understand existing code before making changes. Always read before writing.`,
    parameters: z.object({
      path: z.string().describe('Path to the file, relative to project root'),
    }),
    execute: async ({ path }) => fileSystemTools.readFile(path),
  }),
  
  write_file: tool({
    description: `Write content to a file. Creates the file if it doesn't exist, overwrites if it does.
    REQUIRES USER APPROVAL. Show the user what you're writing and why before calling.
    Always write complete file content — never partial.`,
    parameters: z.object({
      path: z.string().describe('File path relative to project root'),
      content: z.string().describe('Complete file content to write'),
    }),
    execute: async ({ path, content }) => fileSystemTools.writeFile(path, content),
  }),
  
  edit_file: tool({
    description: `Make a targeted edit to an existing file by replacing a specific string with a new string.
    REQUIRES USER APPROVAL. The old_str must be unique in the file — include enough context to make it unique.
    Prefer this over write_file for small changes to large files.`,
    parameters: z.object({
      path: z.string().describe('File path relative to project root'),
      old_str: z.string().describe('The exact string to find and replace (must be unique in file)'),
      new_str: z.string().describe('The replacement string'),
    }),
    execute: async (args) => fileSystemTools.editFile(args),
  }),
  
  delete_file: tool({
    description: `Delete a file from the filesystem. REQUIRES USER APPROVAL. This cannot be undone.
    Only delete files you are certain are no longer needed.`,
    parameters: z.object({
      path: z.string().describe('File path to delete'),
    }),
    execute: async ({ path }) => fileSystemTools.deleteFile(path),
  }),
  
  move_file: tool({
    description: `Move or rename a file. REQUIRES USER APPROVAL.
    Automatically updates imports in files that reference the moved file.`,
    parameters: z.object({
      source: z.string().describe('Current file path'),
      destination: z.string().describe('New file path'),
      update_imports: z.boolean().default(true).describe('Whether to update import references'),
    }),
    execute: async (args) => fileSystemTools.moveFile(args),
  }),
  
  list_directory: tool({
    description: `List files and directories in a given path. Use this to understand project structure.`,
    parameters: z.object({
      path: z.string().default('.').describe('Directory path, defaults to project root'),
      recursive: z.boolean().default(false).describe('Whether to list recursively'),
      include_hidden: z.boolean().default(false).describe('Whether to include hidden files'),
    }),
    execute: async (args) => fileSystemTools.listDirectory(args),
  }),
  
  search_files: tool({
    description: `Search for files matching a glob pattern. Useful for finding all files of a type 
    or all files in a directory.`,
    parameters: z.object({
      pattern: z.string().describe('Glob pattern e.g. "src/**/*.ts" or "**/*.test.ts"'),
      directory: z.string().default('.').describe('Root directory for the search'),
    }),
    execute: async (args) => fileSystemTools.searchFiles(args),
  }),
  
  grep_code: tool({
    description: `Search for text within files. Returns file paths and line numbers where the query appears.
    Use this to find where functions are defined, where variables are used, etc.`,
    parameters: z.object({
      query: z.string().describe('Text or regex to search for'),
      directory: z.string().default('.').describe('Directory to search in'),
      file_pattern: z.string().optional().describe('Optional: only search files matching this pattern'),
    }),
    execute: async (args) => fileSystemTools.grepCode(args),
  }),
  
  run_command: tool({
    description: `Run a shell command in the E2B sandbox. Returns stdout, stderr, and exit code.
    REQUIRES USER APPROVAL. The command runs in the sandbox, not on the host machine.
    Use for: running scripts, package installs, build commands, starting servers briefly.
    The working directory is the project root in the sandbox.`,
    parameters: z.object({
      command: z.string().describe('Shell command to run'),
      cwd: z.string().optional().describe('Working directory (defaults to project root)'),
    }),
    execute: async (args) => terminalTools.runCommand(args),
  }),
  
  run_background: tool({
    description: `Run a long-running command in the background without blocking. Returns a task ID.
    The command runs in the E2B sandbox. Use for: test runners, dev servers, watchers.
    REQUIRES USER APPROVAL. Use read_process_output to check on results.`,
    parameters: z.object({
      command: z.string().describe('Command to run in background'),
      label: z.string().describe('Human-readable label e.g. "running test suite"'),
    }),
    execute: async (args) => terminalTools.runBackground(args),
  }),
  
  read_process_output: tool({
    description: `Read the output of a background process started with run_background.`,
    parameters: z.object({
      task_id: z.string().describe('Task ID returned by run_background'),
      lines: z.number().default(50).describe('How many lines from the end to return'),
    }),
    execute: async (args) => terminalTools.readProcessOutput(args),
  }),
  
  query_memory: tool({
    description: `Search the codebase memory using semantic search. Returns relevant code chunks and notes.
    Use this before starting any task to pull relevant context from the codebase.
    Supports natural language queries like "authentication middleware" or "database connection setup".`,
    parameters: z.object({
      query: z.string().describe('Natural language query about the codebase'),
      limit: z.number().default(5).describe('Number of results to return'),
      filter: z.string().optional().describe('Optional SQL filter e.g. "file_path LIKE \'src/api/%\'"'),
    }),
    execute: async (args) => memoryTools.queryMemory(args),
  }),
  
  update_memory: tool({
    description: `Add a note to the agent's memory file. Use this to record important decisions,
    patterns discovered, or constraints learned during the session.
    These notes persist across sessions and will be available to you in future sessions.`,
    parameters: z.object({
      note: z.string().describe('The information to remember'),
      section: z.string().default('Memory Notes').describe('Section in the .capy.md to add to'),
    }),
    execute: async (args) => memoryTools.updateMemory(args),
  }),
  
  create_artifact: tool({
    description: `Create a planning artifact document before starting a complex task.
    Artifacts are markdown files that record your plan, todos, and implementation notes.
    Always create an artifact for tasks with more than 3 steps.`,
    parameters: z.object({
      name: z.string().describe('Short name for this artifact e.g. "add-rate-limiter"'),
      content: z.string().describe('Full artifact content in markdown'),
    }),
    execute: async (args) => memoryTools.createArtifact(args),
  }),
  
  web_search: tool({
    description: `Search the web for current information. Use for: finding documentation,
    looking up API references, researching libraries, finding solutions to errors.
    Returns search results with URLs and summaries.`,
    parameters: z.object({
      query: z.string().describe('Search query'),
      num_results: z.number().default(5).describe('Number of results to return'),
    }),
    execute: async (args) => webTools.search(args),
  }),
  
  fetch_url: tool({
    description: `Fetch the content of a URL. Use for: reading documentation pages,
    API responses, web pages. Returns the text content.`,
    parameters: z.object({
      url: z.string().describe('URL to fetch'),
    }),
    execute: async (args) => webTools.fetchUrl(args),
  }),
  
  run_tests: tool({
    description: `Run the project's test suite in the E2B sandbox. 
    Returns test results including passing/failing tests and coverage.
    Use after making changes that could affect existing tests.`,
    parameters: z.object({
      pattern: z.string().optional().describe('Optional: run only tests matching this pattern'),
      watch: z.boolean().default(false).describe('Whether to run in watch mode (use run_background for this)'),
    }),
    execute: async (args) => codeTools.runTests(args),
  }),
  
  run_linter: tool({
    description: `Run the project's linter (ESLint, Biome, etc.) in the E2B sandbox.
    Returns lint errors and warnings. Run this after every significant code change.`,
    parameters: z.object({
      path: z.string().optional().describe('Path to lint (defaults to entire project)'),
      fix: z.boolean().default(false).describe('Whether to auto-fix fixable issues'),
    }),
    execute: async (args) => codeTools.runLinter(args),
  }),
  
  run_type_check: tool({
    description: `Run TypeScript type checking in the E2B sandbox.
    Returns type errors. Always run this after writing TypeScript code.`,
    parameters: z.object({}),
    execute: async () => codeTools.runTypeCheck(),
  }),
  
  // Main agent only tools
  spawn_agent: tool({
    description: `Spawn a specialist sub-agent to work on a specific task in parallel.
    The sub-agent runs asynchronously — you continue working while it runs.
    REQUIRES USER APPROVAL.`,
    parameters: z.object({
      role: z.string().describe('Agent role: frontend, backend, testing, database, security, docs, researcher, or custom'),
      model: z.string().describe('Model to use, or "auto" to let routing decide'),
      goal: z.string().describe('Clear, specific goal for this agent'),
      context: z.string().describe('Relevant context the agent needs to do its job'),
    }),
    execute: async (args) => agentTools.spawnAgent(args),
  }),
  
  message_agent: tool({
    description: `Send a message to a specific sub-agent. Use for: giving new tasks,
    answering their questions, unblocking them, checking status.`,
    parameters: z.object({
      role: z.string().describe('Agent role to message'),
      message: z.string().describe('Message to send'),
    }),
    execute: async (args) => agentTools.messageAgent(args),
  }),
  
  report_to_main: tool({
    description: `Report your task status back to the main agent. Use when:
    - Task is complete (include summary of what was done)
    - You are blocked (include what you need)
    - You have a question
    Sub-agents MUST call this tool instead of messaging the user directly.`,
    parameters: z.object({
      status: z.enum(['complete', 'blocked', 'question', 'progress']),
      summary: z.string().describe('Clear summary of status'),
    }),
    execute: async (args) => agentTools.reportToMain(args),
  }),
};
```

---

## 2. MCP Client

### 2.1 MCP Connection Manager

```typescript
// src/mcp/client.ts
import { experimental_createMCPClient } from 'ai';

interface MCPServer {
  name: string;
  url?: string;          // for HTTP/SSE servers
  command?: string;      // for stdio servers
  args?: string[];
  env?: Record<string, string>;
  auth?: string;         // 'env:TOKEN_NAME' or literal token
}

class MCPClientManager {
  private clients: Map<string, MCPClient> = new Map();
  private serverConfigs: MCPServer[] = [];
  
  async initialize(): Promise<void> {
    const mcpsConfig = await loadMCPsConfig(); // reads ~/.capybara/mcps.json
    this.serverConfigs = mcpsConfig.servers;
    // DO NOT connect yet — lazy loading
  }
  
  async getToolsForServer(serverName: string): Promise<MCPTool[]> {
    const client = await this.getOrConnectClient(serverName);
    return client.tools();
  }
  
  async callTool(serverName: string, toolName: string, args: unknown): Promise<unknown> {
    const client = await this.getOrConnectClient(serverName);
    return client.callTool({ name: toolName, arguments: args });
  }
  
  private async getOrConnectClient(serverName: string): Promise<MCPClient> {
    if (this.clients.has(serverName)) {
      return this.clients.get(serverName)!;
    }
    
    const config = this.serverConfigs.find(s => s.name === serverName);
    if (!config) throw new Error(`MCP server '${serverName}' not configured in ~/.capybara/mcps.json`);
    
    let client: MCPClient;
    
    if (config.url) {
      // HTTP/SSE transport
      client = await experimental_createMCPClient({
        transport: {
          type: 'sse',
          url: config.url,
          headers: config.auth ? { Authorization: resolveAuth(config.auth) } : undefined,
        }
      });
    } else if (config.command) {
      // stdio transport
      client = await experimental_createMCPClient({
        transport: {
          type: 'stdio',
          command: config.command,
          args: config.args ?? [],
          env: config.env,
        }
      });
    } else {
      throw new Error(`MCP server '${serverName}' has neither url nor command`);
    }
    
    this.clients.set(serverName, client);
    return client;
  }
}

export const mcpManager = new MCPClientManager();
```

### 2.2 Injecting MCP Tools into Agent

When building an agent's tool set, MCP tools are fetched lazily:

```typescript
async function buildAgentTools(agent: Agent): Promise<ToolSet> {
  const tools: ToolSet = { ...getCoreTools(agent) };
  
  // Add MCP tools if agent has access to MCPs
  if (agent.mcpServers?.length) {
    for (const serverName of agent.mcpServers) {
      try {
        const mcpTools = await mcpManager.getToolsForServer(serverName);
        const bridgedTools = bridgeMCPTools(serverName, mcpTools);
        Object.assign(tools, bridgedTools);
      } catch (err) {
        // MCP server unavailable — log warning, don't fail
        broadcastToTUI('warning', `MCP server '${serverName}' unavailable: ${err.message}`);
      }
    }
  }
  
  return tools;
}
```

---

## 3. Plugin System

### 3.1 Plugin Interface

```typescript
// src/types/plugin.types.ts
export interface CapyPlugin {
  name: string;                          // unique identifier e.g. 'capy-plugin-git'
  version: string;
  description: string;
  
  // Optional extensions
  tools?: CapyTool[];                    // additional tools for agents
  commands?: CapySlashCommand[];         // additional /commands
  agentHooks?: CapyAgentHook[];          // intercept agent lifecycle
  themePresets?: CapyTheme[];            // additional themes
  
  // Lifecycle
  onLoad?: () => Promise<void>;          // called when plugin loads
  onSessionStart?: (session: Session) => Promise<void>;
  onSessionEnd?: (session: Session) => Promise<void>;
}
```

### 3.2 Plugin Loader

```typescript
// src/plugins/loader.ts
export async function loadPlugin(pluginPath: string): Promise<CapyPlugin> {
  // Validate the plugin
  const module = await import(pluginPath);
  const plugin = module.default as CapyPlugin;
  
  if (!plugin.name || !plugin.version) {
    throw new Error(`Invalid plugin at ${pluginPath}: missing name or version`);
  }
  
  // Register tools
  if (plugin.tools?.length) {
    pluginRegistry.registerTools(plugin.name, plugin.tools);
  }
  
  // Register commands
  if (plugin.commands?.length) {
    commandRegistry.registerPluginCommands(plugin.commands);
  }
  
  // Register themes
  if (plugin.themePresets?.length) {
    themeManager.registerThemes(plugin.themePresets);
  }
  
  // Run onLoad
  if (plugin.onLoad) await plugin.onLoad();
  
  broadcastToTUI('info', `Plugin loaded: ${plugin.name} v${plugin.version}`);
  return plugin;
}

export async function loadAllPlugins(): Promise<void> {
  const pluginsDir = path.join(os.homedir(), '.capy', 'plugins');
  
  if (!await fs.exists(pluginsDir)) return;
  
  const entries = await fs.readdir(pluginsDir, { withFileTypes: true });
  
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const indexPath = path.join(pluginsDir, entry.name, 'index.js');
    if (await fs.exists(indexPath)) {
      await loadPlugin(indexPath).catch(err => {
        broadcastToTUI('warning', `Failed to load plugin '${entry.name}': ${err.message}`);
      });
    }
  }
}
```

---

## 4. Session Logger

### 4.1 Logger Events

```typescript
// src/logger/session-logger.ts

export type LogEventType = 
  | 'session_start'
  | 'session_end'
  | 'user_message'
  | 'agent_message'
  | 'tool_call'
  | 'tool_result'
  | 'permission_requested'
  | 'permission_approved'
  | 'permission_denied'
  | 'agent_spawned'
  | 'agent_terminated'
  | 'agent_blocked'
  | 'model_failover'
  | 'context_sync'
  | 'pet_comment'
  | 'error'
  | 'warning';

export interface LogEvent {
  ts: string;             // ISO timestamp
  type: LogEventType;
  agentRole?: string;
  content?: string;
  toolName?: string;
  toolArgs?: Record<string, unknown>;
  toolResult?: unknown;
  model?: string;
  tokenCount?: number;
  filePath?: string;
  metadata?: Record<string, unknown>;
}

class SessionLogger {
  private sessionId: string;
  private startedAt: string;
  private logPath: string;
  private events: LogEvent[] = [];
  private filesModified: Set<string> = new Set();
  private tokenUsage = { input: 0, output: 0 };
  
  constructor() {
    this.sessionId = `ses_${Date.now()}`;
    this.startedAt = new Date().toISOString();
    this.logPath = path.join(os.homedir(), '.capy', 'logs', `session-${this.sessionId}.json`);
  }
  
  log(event: Omit<LogEvent, 'ts'>): void {
    const fullEvent: LogEvent = { ts: new Date().toISOString(), ...event };
    this.events.push(fullEvent);
    
    // Track file modifications
    if (event.type === 'tool_result' && event.filePath) {
      if (['write_file', 'edit_file', 'delete_file', 'move_file'].includes(event.toolName ?? '')) {
        this.filesModified.add(event.filePath);
      }
    }
    
    // Track tokens
    if (event.tokenCount) {
      this.tokenUsage.input += event.tokenCount;
    }
    
    // Write to disk (async, non-blocking, buffered)
    void this.flushToDisk();
  }
  
  private async flushToDisk(): Promise<void> {
    const sessionData = {
      session_id: this.sessionId,
      started_at: this.startedAt,
      project: process.cwd(),
      events: this.events,
      files_modified: [...this.filesModified],
      token_usage: this.tokenUsage,
    };
    
    await fs.writeFile(this.logPath, JSON.stringify(sessionData, null, 2));
  }
}

export const sessionLogger = new SessionLogger();
```

### 4.2 Markdown Report Export (/export-log)

```typescript
// src/logger/exporter.ts
export async function exportSessionReport(sessionId: string): Promise<string> {
  const logPath = path.join(os.homedir(), '.capy', 'logs', `session-${sessionId}.json`);
  const log = JSON.parse(await fs.readFile(logPath, 'utf-8'));
  
  const report = generateMarkdownReport(log);
  
  const reportPath = logPath.replace('.json', '-report.md');
  await fs.writeFile(reportPath, report);
  
  return reportPath;
}

function generateMarkdownReport(log: SessionLog): string {
  const duration = formatDuration(
    new Date(log.events.at(-1)?.ts ?? log.started_at).getTime() - 
    new Date(log.started_at).getTime()
  );
  
  return `# Capy Session Report
**Session ID:** ${log.session_id}
**Date:** ${new Date(log.started_at).toLocaleDateString()}
**Duration:** ${duration}
**Project:** ${log.project}

## Summary
- ${log.files_modified.length} files modified
- ${log.token_usage.input.toLocaleString()} input tokens
- ${log.token_usage.output.toLocaleString()} output tokens
- Estimated cost: $${estimateCost(log.token_usage)}

## Files Modified
${log.files_modified.map(f => `- \`${f}\``).join('\n')}

## Timeline
${buildTimeline(log.events)}

## Agents Active
${buildAgentSummary(log.events)}

## Tool Calls
${buildToolCallSummary(log.events)}

## Decisions Made
${buildDecisionLog(log.events)}
`;
}
```

---

## 5. Config Management

### 5.1 Loading Config

```typescript
// src/config/config.ts
import { cosmiconfig } from 'cosmiconfig';
import type { CapyConfig } from '../types/config.types';
import { defaultConfig } from './defaults';
import { configSchema } from './schema';

let resolvedConfig: CapyConfig;

export async function loadConfig(): Promise<CapyConfig> {
  if (resolvedConfig) return resolvedConfig;
  
  // Load global config
  const globalConfigPath = path.join(os.homedir(), '.capy', 'config.ts');
  const globalConfig = await importConfig(globalConfigPath);
  
  // Load project config (if exists)
  const projectConfigPath = path.join(process.cwd(), '.capy', 'config.ts');
  const projectConfig = await importConfig(projectConfigPath);
  
  // Merge: defaults < global < project < CLI flags
  const merged = deepMerge(defaultConfig, globalConfig, projectConfig, getCLIConfig());
  
  // Validate
  const parsed = configSchema.safeParse(merged);
  if (!parsed.success) {
    console.error('Invalid Capy config:', parsed.error.format());
    process.exit(1);
  }
  
  resolvedConfig = parsed.data;
  return resolvedConfig;
}

export async function updateConfig(updates: Partial<CapyConfig>): Promise<void> {
  const globalConfigPath = path.join(os.homedir(), '.capy', 'config.ts');
  const current = await importConfig(globalConfigPath) ?? {};
  const updated = deepMerge(current, updates);
  
  // Write back as TypeScript
  const configContent = `import type { CapyConfig } from 'capy-harness';

const config: CapyConfig = ${JSON.stringify(updated, null, 2)};

export default config;
`;
  
  await fs.writeFile(globalConfigPath, configContent);
  
  // Hot-reload the config in memory
  resolvedConfig = deepMerge(resolvedConfig, updates);
  
  // Notify TUI of config change
  broadcastToTUI('config-updated', updates);
}
```

### 5.2 Environment Loading

```typescript
// src/config/env.ts
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as os from 'os';

export function loadEnvironment(): void {
  // Load global .env (API keys live here)
  const globalEnvPath = path.join(os.homedir(), '.capy', '.env');
  dotenv.config({ path: globalEnvPath });
  
  // Also load project .env if exists (non-secret project env vars only)
  const projectEnvPath = path.join(process.cwd(), '.env');
  dotenv.config({ path: projectEnvPath, override: false }); // don't override global
  
  // Validate required env vars based on configured providers
  validateRequiredEnvVars();
}

function validateRequiredEnvVars(): void {
  const warnings: string[] = [];
  
  // These are only checked if the provider is configured
  const checks: [string, string, string][] = [
    ['ANTHROPIC_API_KEY', 'anthropic', 'claude-sonnet-4-6'],
    ['OPENAI_API_KEY', 'openai', 'gpt-4o'],
    ['GOOGLE_GENERATIVE_AI_API_KEY', 'google', 'gemini-3.1-flash'],
    ['E2B_API_KEY', 'e2b', 'sandbox execution'],
  ];
  
  for (const [envVar, provider, example] of checks) {
    if (!process.env[envVar]) {
      warnings.push(`${envVar} not set — ${provider} (${example}) will not work`);
    }
  }
  
  if (warnings.length > 0) {
    broadcastToTUI('warning', `Missing API keys:\n${warnings.join('\n')}\nSet them in ~/.capybara/.env`);
  }
}
```

---

## 6. File System Tools Implementation

```typescript
// src/tools/filesystem.ts
export const fileSystemTools = {
  
  async readFile(filePath: string): Promise<string> {
    const resolvedPath = resolvePath(filePath);
    const content = await fs.readFile(resolvedPath, 'utf-8');
    
    // Add line numbers for better agent context
    const lines = content.split('\n');
    const numbered = lines.map((line, i) => `${String(i + 1).padStart(4, ' ')} │ ${line}`);
    
    sessionLogger.log({ type: 'tool_call', toolName: 'read_file', filePath });
    return numbered.join('\n');
  },
  
  async writeFile(filePath: string, content: string): Promise<string> {
    const resolvedPath = resolvePath(filePath);
    const dir = path.dirname(resolvedPath);
    
    // Create directories if needed
    await fs.mkdir(dir, { recursive: true });
    
    // Write file
    await fs.writeFile(resolvedPath, content, 'utf-8');
    
    // Broadcast to context sync bus
    const summary = await summarizeFileChange('write', filePath, content);
    contextSyncBus.publish({
      agent: currentAgentRole(),
      action: 'write',
      path: filePath,
      summary,
      timestamp: Date.now(),
    });
    
    sessionLogger.log({ type: 'tool_result', toolName: 'write_file', filePath });
    
    // Update LanceDB index for this file (async)
    void indexer.updateFile(resolvedPath);
    
    return `✓ Written: ${filePath}`;
  },
  
  async editFile({ path: filePath, old_str, new_str }: EditFileArgs): Promise<string> {
    const resolvedPath = resolvePath(filePath);
    const content = await fs.readFile(resolvedPath, 'utf-8');
    
    // Verify old_str exists and is unique
    const occurrences = (content.match(new RegExp(escapeRegex(old_str), 'g')) ?? []).length;
    if (occurrences === 0) throw new Error(`String not found in ${filePath}: "${old_str.slice(0, 50)}..."`);
    if (occurrences > 1) throw new Error(`String appears ${occurrences} times in ${filePath}. Make old_str more specific.`);
    
    const newContent = content.replace(old_str, new_str);
    await fs.writeFile(resolvedPath, newContent, 'utf-8');
    
    contextSyncBus.publish({
      agent: currentAgentRole(),
      action: 'edit',
      path: filePath,
      summary: `Edited: replaced ${old_str.slice(0, 30).trim()}...`,
      timestamp: Date.now(),
      diffPreview: generateDiff(old_str, new_str),
    });
    
    void indexer.updateFile(resolvedPath);
    
    return `✓ Edited: ${filePath}`;
  },
};
```

---

## 7. Installation Scripts

### 7.1 macOS/Linux Install Script

```bash
#!/usr/bin/env bash
# scripts/install.sh
set -e

echo "Installing Capy..."

# Check Node.js version
if ! command -v node &> /dev/null; then
  echo "Error: Node.js is required. Install it from https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
  echo "Error: Node.js v20+ required. Current: $(node -v)"
  exit 1
fi

# Install globally
npm install -g capy-harness

# Create Capy home directory
CAPY_HOME="$HOME/.capy"
mkdir -p "$CAPY_HOME"
mkdir -p "$CAPY_HOME/logs"
mkdir -p "$CAPY_HOME/plugins"
mkdir -p "$CAPY_HOME/pets"
mkdir -p "$CAPY_HOME/agents"
mkdir -p "$CAPY_HOME/themes"

# Create .env template if it doesn't exist
if [ ! -f "$CAPY_HOME/.env" ]; then
  cat > "$CAPY_HOME/.env" << 'EOF'
# Capy API Keys
# Add your provider API keys here

# ANTHROPIC_API_KEY=sk-ant-...
# OPENAI_API_KEY=sk-...
# GOOGLE_GENERATIVE_AI_API_KEY=AIza...
# KIMI_API_KEY=...
# OPENROUTER_API_KEY=sk-or-...
# E2B_API_KEY=e2b_...
EOF
  echo "Created ~/.capybara/.env — add your API keys there"
fi

echo ""
echo "✓ Capy installed successfully!"
echo ""
echo "Get started:"
echo "  1. Add your API keys to ~/.capybara/.env"
echo "  2. Navigate to any project directory"
echo "  3. Run: capy"
echo ""
```

### 7.2 Windows PowerShell Install Script

```powershell
# scripts/install.ps1
$ErrorActionPreference = "Stop"

Write-Host "Installing Capy..."

# Check Node.js
try {
  $nodeVersion = (node --version) -replace 'v', '' -split '\.' | Select-Object -First 1
  if ([int]$nodeVersion -lt 20) {
    Write-Error "Node.js v20+ required. Current: $(node --version)"
    exit 1
  }
} catch {
  Write-Error "Node.js not found. Install from https://nodejs.org"
  exit 1
}

# Install globally
npm install -g capy-harness

# Create Capy home
$capyHome = "$env:USERPROFILE\.capy"
New-Item -ItemType Directory -Force -Path $capyHome | Out-Null
New-Item -ItemType Directory -Force -Path "$capyHome\logs" | Out-Null
New-Item -ItemType Directory -Force -Path "$capyHome\plugins" | Out-Null
New-Item -ItemType Directory -Force -Path "$capyHome\pets" | Out-Null
New-Item -ItemType Directory -Force -Path "$capyHome\agents" | Out-Null
New-Item -ItemType Directory -Force -Path "$capyHome\themes" | Out-Null

# Create .env template
$envPath = "$capyHome\.env"
if (-not (Test-Path $envPath)) {
  @"
# Capy API Keys
# ANTHROPIC_API_KEY=sk-ant-...
# OPENAI_API_KEY=sk-...
# GOOGLE_GENERATIVE_AI_API_KEY=AIza...
# E2B_API_KEY=e2b_...
"@ | Set-Content $envPath
  Write-Host "Created $envPath — add your API keys there"
}

Write-Host ""
Write-Host "Capy installed successfully!"
Write-Host ""
Write-Host "Get started:"
Write-Host "  1. Add your API keys to $envPath"
Write-Host "  2. Navigate to any project directory"
Write-Host "  3. Run: capy"
```
