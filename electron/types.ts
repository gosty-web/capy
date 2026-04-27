export type AgentMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

export type AgentConfig = {
  provider: string;
  model: string;
  messages: AgentMessage[];
  responseStyle: string;
  tone: string;
  mentions: string[];
};

export type ToolCallState = {
  id: string;
  name: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  input?: unknown;
  duration?: number;
};

export type PermissionRequest = {
  id: string;
  type: 'file-write' | 'shell-command';
  title: string;
  detail: string;
};
