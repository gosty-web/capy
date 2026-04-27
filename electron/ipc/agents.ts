import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { BrowserWindow, ipcMain } from 'electron';
import { stepCountIs, streamText, tool } from 'ai';
import { z } from 'zod';
import { resolveModel } from './models.js';
import type { AgentConfig, ToolCallState } from '../types.js';

type DatabaseFactory = new (file: string) => {
  exec: (sql: string) => void;
  prepare: (sql: string) => { run: (...params: unknown[]) => void };
};

type AgentRun = {
  id: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  abortController: AbortController;
  toolCalls: ToolCallState[];
};

const require = createRequire(import.meta.url);
const Database = require('better-sqlite3') as DatabaseFactory;
const db = new Database(path.join(process.cwd(), 'capy.sqlite'));
const activeRuns = new Map<string, AgentRun>();

db.exec(`
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  model TEXT NOT NULL,
  provider TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`);

function emit(mainWindow: BrowserWindow, payload: Record<string, unknown>) {
  mainWindow.webContents.send('agents:update', payload);
}

function createTools(mainWindow: BrowserWindow, runId: string) {
  return {
    listDir: tool({
      description: 'List files and folders in a directory.',
      inputSchema: z.object({ dirPath: z.string() }),
      execute: async ({ dirPath }) => {
        const resolved = path.resolve(dirPath);
        const entries = await fs.readdir(resolved, { withFileTypes: true });
        return entries.slice(0, 80).map((entry) => ({
          name: entry.name,
          type: entry.isDirectory() ? 'directory' : 'file',
        }));
      },
    }),
    readFile: tool({
      description: 'Read a UTF-8 text file from disk.',
      inputSchema: z.object({ filePath: z.string() }),
      execute: async ({ filePath }) => {
        const resolved = path.resolve(filePath);
        const content = await fs.readFile(resolved, 'utf8');
        emit(mainWindow, { runId, type: 'file_opened', path: resolved });
        return content.slice(0, 20_000);
      },
    }),
  };
}

export function setupAgentIPC(mainWindow: BrowserWindow) {
  ipcMain.handle('agents:run', async (_event, config: AgentConfig) => {
    const runId = `run_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const abortController = new AbortController();
    const run: AgentRun = { id: runId, status: 'running', abortController, toolCalls: [] };
    activeRuns.set(runId, run);
    const createdAt = new Date().toISOString();
    db.prepare('INSERT INTO sessions (id, status, model, provider, created_at) VALUES (?, ?, ?, ?, ?)').run(runId, run.status, config.model, config.provider, createdAt);
    for (const message of config.messages) {
      db.prepare('INSERT INTO messages (session_id, role, content, created_at) VALUES (?, ?, ?, ?)').run(runId, message.role, message.content, createdAt);
    }

    void (async () => {
      try {
        emit(mainWindow, {
          runId,
          type: 'subagent_spawned',
          subAgent: { id: `${runId}_planner`, role: 'research', status: 'working', currentTask: 'Planning codebase context', elapsed: 1 },
        });
        const result = streamText({
          model: resolveModel(config.provider, config.model),
          system: `You are Capy, a desktop AI coding workbench agent. Be ${config.responseStyle.toLowerCase()} and ${config.tone.toLowerCase()}.`,
          messages: config.messages,
          tools: createTools(mainWindow, runId),
          stopWhen: stepCountIs(8),
          abortSignal: abortController.signal,
          onChunk: ({ chunk }) => {
            if (chunk.type === 'text-delta') {
              const delta = chunk.text;
              emit(mainWindow, { runId, type: 'text_delta', delta });
            }
            if (chunk.type === 'tool-call') {
              const startedAt = Date.now();
              const toolCall: ToolCallState = {
                id: chunk.toolCallId,
                name: chunk.toolName,
                status: 'running',
                input: chunk.input,
                duration: startedAt,
              };
              run.toolCalls.push(toolCall);
              emit(mainWindow, { runId, type: 'tool_call_start', toolCall: { ...toolCall, duration: undefined } });
            }
            if (chunk.type === 'tool-result') {
              const existing = run.toolCalls.find((item) => item.id === chunk.toolCallId);
              const duration = existing?.duration ? Date.now() - existing.duration : undefined;
              emit(mainWindow, { runId, type: 'tool_call_complete', toolCallId: chunk.toolCallId, duration });
            }
          },
          onFinish: ({ text }) => {
            run.status = 'completed';
            emit(mainWindow, { runId, type: 'subagent_update', subAgent: { id: `${runId}_planner`, role: 'research', status: 'done', currentTask: 'Done' } });
            emit(mainWindow, { runId, type: 'complete', result: text });
          },
          onError: ({ error }) => {
            run.status = 'failed';
            emit(mainWindow, { runId, type: 'failed', error: error instanceof Error ? error.message : 'Agent stream failed.' });
          },
        });

        await result.consumeStream();
      } catch (error) {
        run.status = 'failed';
        emit(mainWindow, { runId, type: 'failed', error: error instanceof Error ? error.message : 'Agent run failed.' });
      } finally {
        activeRuns.delete(runId);
      }
    })();

    return { runId, success: true };
  });

  ipcMain.handle('agents:cancel', async (_event, runId: string) => {
    const run = activeRuns.get(runId);
    if (!run) return { success: true };
    run.status = 'cancelled';
    run.abortController.abort();
    activeRuns.delete(runId);
    emit(mainWindow, { runId, type: 'failed', error: 'Run cancelled.' });
    return { success: true };
  });
}
