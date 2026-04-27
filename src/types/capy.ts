export type CapyBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CapyToolStatus = 'queued' | 'running' | 'completed' | 'failed';

export type CapyToolCall = {
  id: string;
  name: string;
  status: CapyToolStatus;
  input?: unknown;
  duration?: number;
};

export type CapySubAgent = {
  id: string;
  role: string;
  status: 'queued' | 'working' | 'done' | 'failed';
  currentTask?: string;
  elapsed?: number;
};

export type CapyChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

export type CapyAgentRunConfig = {
  model: string;
  provider: string;
  messages: CapyChatMessage[];
  responseStyle: string;
  tone: string;
  mentions: string[];
};

export type CapyAgentUpdate =
  | { runId: string; type: 'text_delta'; delta: string }
  | { runId: string; type: 'tool_call_start'; toolCall: CapyToolCall }
  | { runId: string; type: 'tool_call_complete'; toolCallId: string; duration?: number }
  | { runId: string; type: 'tool_call_failed'; toolCallId: string; error: string }
  | { runId: string; type: 'subagent_spawned'; subAgent: CapySubAgent }
  | { runId: string; type: 'subagent_update'; subAgent: CapySubAgent }
  | { runId: string; type: 'file_opened'; path: string }
  | { runId: string; type: 'complete'; result: string }
  | { runId: string; type: 'failed'; error: string };

export type CapyFileEntry = {
  name: string;
  path: string;
  isDirectory: boolean;
};

export type CapyReadFileResult = {
  path: string;
  content: string;
  language: string;
};

export type CapyPermissionRequest = {
  id: string;
  type: 'file-write' | 'shell-command';
  title: string;
  detail: string;
};

export type CapyApi = {
  terminal: {
    create: (cols: number, rows: number) => Promise<{ id: string; success: boolean }>;
    write: (id: string, data: string) => void;
    resize: (id: string, cols: number, rows: number) => Promise<{ success: boolean }>;
    onData: (cb: (payload: { id: string; data: string }) => void) => () => void;
    kill: (id: string) => Promise<{ success: boolean }>;
  };
  browser: {
    loadURL: (url: string) => Promise<{ success: boolean; url: string }>;
    goBack: () => Promise<{ success: boolean }>;
    goForward: () => Promise<{ success: boolean }>;
    reload: () => Promise<{ success: boolean }>;
    setBounds: (bounds: CapyBounds) => Promise<{ success: boolean }>;
    show: (bounds: CapyBounds) => Promise<{ success: boolean }>;
    hide: () => Promise<{ success: boolean }>;
    onNavigate: (cb: (url: string) => void) => () => void;
  };
  agents: {
    run: (config: CapyAgentRunConfig) => Promise<{ runId: string; success: boolean }>;
    cancel: (id: string) => Promise<{ success: boolean }>;
    onUpdate: (cb: (update: CapyAgentUpdate) => void) => () => void;
  };
  files: {
    readFile: (path: string) => Promise<CapyReadFileResult>;
    writeFile: (path: string, content: string) => Promise<{ success: boolean }>;
    listDir: (path: string) => Promise<{ entries: CapyFileEntry[] }>;
    openDialog: () => Promise<{ canceled: boolean; filePaths: string[] }>;
  };
  models?: {
    list: () => Promise<{ models: Array<{ provider: string; id: string; label: string }> }>;
  };
  permissions?: {
    onRequest: (cb: (request: CapyPermissionRequest) => void) => () => void;
    respond: (id: string, allowed: boolean) => void;
  };
  window: {
    minimize: () => void;
    maximize: () => void;
    close: () => void;
    isMaximized: () => Promise<boolean>;
  };
};

declare global {
  interface Window {
    capy?: CapyApi;
  }
}
