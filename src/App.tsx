import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Clock3,
  Code2,
  Columns2,
  FileCode2,
  Folder,
  FolderPlus,
  Globe2,
  Menu,
  Mic,
  PanelLeft,
  PanelRight,
  Pencil,
  Plug,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Square,
  TerminalSquare,
  Zap,
} from 'lucide-react';
import { globalCss, font, iconButton, panelButton, token } from './styles';
import type {
  CapyAgentUpdate,
  CapyPermissionRequest,
  CapySubAgent,
  CapyToolCall,
} from './types/capy';

type WorkbenchTab = 'Summary' | 'Editor' | 'Browser' | 'Terminal';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls: CapyToolCall[];
  subAgents: CapySubAgent[];
};

type ActivityRow = {
  id: string;
  time: string;
  toolName: string;
  status: 'queued' | 'running' | 'complete' | 'failed';
};

const tabs: WorkbenchTab[] = ['Summary', 'Editor', 'Browser', 'Terminal'];

const suggestions = ['Build a REST API with auth', 'Create a React dashboard', 'Fix failing tests', 'Review my PR'];

const slashCommands = [
  { cmd: '/cyber', icon: 'Shield', desc: 'Run security audit on codebase' },
  { cmd: '/build', icon: 'Build', desc: 'Build the project' },
  { cmd: '/test', icon: 'Test', desc: 'Run test suite' },
  { cmd: '/commit', icon: 'Commit', desc: 'Stage and commit changes' },
  { cmd: '/review', icon: 'Review', desc: 'Review recent changes' },
  { cmd: '/explain', icon: 'Explain', desc: 'Explain selected code' },
  { cmd: '/fix', icon: 'Fix', desc: 'Fix errors in current file' },
  { cmd: '/docs', icon: 'Docs', desc: 'Generate documentation' },
  { cmd: '/research', icon: 'Research', desc: 'Research a topic on the web' },
  { cmd: '/deploy', icon: 'Deploy', desc: 'Deploy the application' },
];

const mentions = ['@frontend', '@backend', '@testing', '@devops', '@research', '@docs', '@security'];

const modelOptions = [
  { provider: 'anthropic', id: 'claude-sonnet-4-5', label: 'Claude Sonnet 4.5' },
  { provider: 'anthropic', id: 'claude-opus-4-5', label: 'Claude Opus 4.5' },
  { provider: 'anthropic', id: 'claude-haiku-4-5', label: 'Claude Haiku 4.5' },
  { provider: 'openai', id: 'gpt-4o', label: 'GPT-4o' },
  { provider: 'openai', id: 'gpt-4o-mini', label: 'GPT-4o mini' },
  { provider: 'openai', id: 'o3', label: 'o3' },
  { provider: 'openai', id: 'o3-mini', label: 'o3 mini' },
  { provider: 'openai', id: 'o4-mini', label: 'o4 mini' },
  { provider: 'google', id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
  { provider: 'google', id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { provider: 'google', id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
  { provider: 'mistral', id: 'mistral-large-latest', label: 'Mistral Large' },
  { provider: 'mistral', id: 'codestral-latest', label: 'Codestral' },
  { provider: 'ollama', id: 'llama3', label: 'Ollama local' },
  { provider: 'openrouter', id: 'openrouter/auto', label: 'OpenRouter' },
];

const fallbackCapy = {
  terminal: {
    create: async () => ({ id: 'fallback-terminal', success: true }),
    write: () => undefined,
    resize: async () => ({ success: true }),
    onData: () => () => undefined,
    kill: async () => ({ success: true }),
  },
  browser: {
    loadURL: async (url: string) => ({ success: true, url }),
    goBack: async () => ({ success: true }),
    goForward: async () => ({ success: true }),
    reload: async () => ({ success: true }),
    setBounds: async () => ({ success: true }),
    show: async () => ({ success: true }),
    hide: async () => ({ success: true }),
    onNavigate: () => () => undefined,
  },
  agents: {
    run: async () => ({ runId: 'fallback-run', success: true }),
    cancel: async () => ({ success: true }),
    onUpdate: () => () => undefined,
  },
  files: {
    readFile: async () => ({ path: 'DEVLOG.md', content: '# DEVLOG\n\nOpen a file to preview it.', language: 'markdown' }),
    writeFile: async () => ({ success: true }),
    listDir: async () => ({ entries: [] }),
    openDialog: async () => ({ canceled: true, filePaths: [] }),
  },
  permissions: {
    onRequest: () => () => undefined,
    respond: () => undefined,
  },
  window: {
    minimize: () => undefined,
    maximize: () => undefined,
    close: () => undefined,
    isMaximized: async () => false,
  },
};

function capy() {
  return window.capy ?? fallbackCapy;
}

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return 'about:blank';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function nowLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MountainBackdrop() {
  return (
    <>
      <svg
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '45%', pointerEvents: 'none', zIndex: 0 }}
      >
        <path fill="rgba(255,255,255,0.025)" d="M0,400 L0,280 L60,250 L120,270 L200,210 L280,240 L360,190 L440,220 L520,170 L600,200 L680,155 L760,185 L840,140 L920,165 L1000,120 L1080,150 L1160,110 L1240,140 L1320,100 L1380,125 L1440,105 L1440,400 Z" />
        <path fill="rgba(0,0,0,0.45)" d="M0,400 L0,320 L80,290 L160,310 L240,260 L320,285 L400,235 L480,265 L560,215 L640,245 L720,200 L800,228 L880,185 L960,210 L1040,170 L1120,195 L1200,155 L1280,180 L1360,148 L1440,165 L1440,400 Z" />
        <path fill="rgba(0,0,0,0.82)" d="M0,400 L0,360 L100,330 L200,350 L300,305 L400,328 L500,285 L600,310 L700,270 L800,295 L900,258 L1000,278 L1100,245 L1200,265 L1300,238 L1440,255 L1440,400 Z" />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          overflow: 'hidden',
          opacity: 0.022,
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")',
          animation: 'grain 0.5s steps(2) infinite',
        }}
      />
    </>
  );
}

function MenuBar({ sidebarOpen, setSidebarOpen, rightOpen, setRightOpen }: {
  sidebarOpen: boolean;
  setSidebarOpen: (value: boolean) => void;
  rightOpen: boolean;
  setRightOpen: (value: boolean) => void;
}) {
  const menuItems = ['File', 'Edit', 'View', 'Window', 'Help'];
  return (
    <header
      style={{
        height: 38,
        background: token.bgApp,
        borderBottom: `1px solid ${token.borderSubtle}`,
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        WebkitAppRegion: 'drag',
        flexShrink: 0,
      } as CSSProperties}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 14, WebkitAppRegion: 'no-drag' } as CSSProperties}>
        {[
          { color: '#ff5f57', title: 'Close window', action: capy().window.close },
          { color: '#ffbd2e', title: 'Minimize window', action: capy().window.minimize },
          { color: '#28c840', title: 'Maximize window', action: capy().window.maximize },
        ].map((light) => (
          <button
            key={light.title}
            aria-label={light.title}
            title={light.title}
            onClick={light.action}
            style={{ width: 12, height: 12, borderRadius: 99, border: 'none', background: light.color, cursor: 'pointer', padding: 0 }}
            type="button"
          />
        ))}
      </div>
      <button aria-label="Toggle left sidebar" title="Toggle left sidebar" onClick={() => setSidebarOpen(!sidebarOpen)} style={{ ...iconButton(sidebarOpen), marginLeft: 16 }} type="button">
        <Menu size={16} />
      </button>
      <nav aria-label="Application menu" style={{ display: 'flex', gap: 18, marginLeft: 18, WebkitAppRegion: 'no-drag' } as CSSProperties}>
        {menuItems.map((item) => (
          <button key={item} type="button" title={item} style={{ border: 'none', background: 'transparent', color: token.textMuted, fontSize: 12, padding: '2px 6px', borderRadius: 4, cursor: 'pointer' }}>
            {item}
          </button>
        ))}
      </nav>
      <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', color: '#888', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 7 }}>
        <span aria-hidden="true">C</span>
        <span>Capy</span>
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, marginRight: 14, WebkitAppRegion: 'no-drag' } as CSSProperties}>
        <button type="button" title="Agent mode" style={{ border: `1px solid ${token.borderDefault}`, background: 'rgba(255,255,255,0.05)', color: '#aaa', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}>
          Ctrl Agent ▾
        </button>
        <button aria-label="Toggle right panel" title="Toggle right panel" onClick={() => setRightOpen(!rightOpen)} style={iconButton(rightOpen)} type="button">
          <Columns2 size={16} />
        </button>
      </div>
    </header>
  );
}

function Sidebar({ open }: { open: boolean }) {
  const projects = ['Openclaw', 'GRAVITY-CLAW', 'clawmart-packs', 'ai-company', 'GravityClaw', 'crypto', 'capy-core'];
  const conversations = [
    ['read all the REVIEW.md files in t...', '6d'],
    ['Capy AI Codebase You are a seni...', '6d'],
    ['You are a senior TypeScript engi...', '6d'],
    ['Bootstrap Capy agent skills', '1w'],
    ['Follow build and TUI docs', '1w'],
  ];
  return (
    <aside
      aria-label="Project navigation"
      style={{
        width: open ? 260 : 0,
        opacity: open ? 1 : 0,
        overflow: 'hidden',
        transition: 'width 220ms cubic-bezier(0.4,0,0.2,1), opacity 200ms ease',
        background: token.bgSidebar,
        borderRight: `1px solid ${token.borderSubtle}`,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ padding: 12, display: 'grid', gap: 3 }}>
        {[
          { label: 'New Chat', icon: Pencil },
          { label: 'Search', icon: Search },
          { label: 'Plugins', icon: Plug },
          { label: 'Automations', icon: Clock3 },
        ].map(({ label, icon: Icon }) => (
          <button key={label} type="button" title={label} style={{ height: 32, border: 'none', background: 'transparent', color: '#bbb', borderRadius: 6, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', textAlign: 'left' }}>
            <Icon size={14} color={token.textMuted} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div style={{ height: 1, background: token.borderSubtle, margin: '2px 14px 10px' }} />
      <section style={{ padding: '0 14px', minWidth: 260, overflowY: 'auto', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 9 }}>
          <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: 0.8, color: '#444' }}>PROJECTS</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, color: '#444' }}>
            <PanelLeft size={12} />
            <Search size={12} />
            <FolderPlus size={12} />
          </div>
        </div>
        {projects.map((project) => (
          <button key={project} type="button" title={project} style={{ width: '100%', height: 32, border: 'none', background: 'transparent', color: '#bbb', borderRadius: 6, padding: '0 4px', display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, cursor: 'pointer', textAlign: 'left' }}>
            <span style={{ color: '#555', fontSize: 10 }}>▶</span>
            <Folder size={14} color={token.textMuted} />
            <span>{project}</span>
          </button>
        ))}
        <div style={{ marginTop: 4 }}>
          <button type="button" title="capy project" style={{ width: '100%', height: 32, border: 'none', background: 'rgba(255,255,255,0.07)', color: token.textPrimary, borderRadius: 6, padding: '0 4px', display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, cursor: 'pointer', textAlign: 'left' }}>
            <span style={{ color: '#777', fontSize: 10 }}>▼</span>
            <Folder size={14} color={token.textMuted} />
            <span>capy</span>
          </button>
          <div style={{ paddingLeft: 25, paddingTop: 5, display: 'grid', gap: 2 }}>
            {conversations.map(([title, age]) => (
              <button key={title} title={title} type="button" style={{ height: 29, display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', color: '#bbb', fontSize: 12, cursor: 'pointer', padding: 0, textAlign: 'left' }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{title}</span>
                <span style={{ fontSize: 11, color: '#666' }}>{age}</span>
              </button>
            ))}
            <button type="button" title="Show more conversations" style={{ background: 'transparent', border: 'none', color: token.accent, fontSize: 11, textAlign: 'left', cursor: 'pointer', padding: '6px 0' }}>Show more →</button>
          </div>
        </div>
      </section>
      <div style={{ padding: 12 }}>
        <button type="button" title="Settings" style={{ height: 32, width: '100%', border: 'none', background: 'transparent', color: '#bbb', borderRadius: 6, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
          <Settings size={14} color={token.textMuted} />
          Settings
        </button>
      </div>
    </aside>
  );
}

function ToolCallRow({ toolCall }: { toolCall: CapyToolCall }) {
  const statusConfig = {
    running: { icon: '⟳', color: token.statusAmber, animate: true, label: 'Running' },
    completed: { icon: '✓', color: token.statusGreen, animate: false, label: 'Complete' },
    queued: { icon: '◌', color: token.textMuted, animate: false, label: 'Queued' },
    failed: { icon: '✕', color: token.statusRed, animate: false, label: 'Failed' },
  }[toolCall.status];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.03)', border: `1px solid ${toolCall.status === 'running' ? 'rgba(201,168,76,0.2)' : 'rgba(255,255,255,0.06)'}`, borderRadius: 6, padding: '5px 10px', marginTop: 6, fontSize: 12, color: '#888' }}>
      <span style={{ color: statusConfig.color, animation: statusConfig.animate ? 'pulse 1.8s ease-in-out infinite' : 'none' }}>{statusConfig.icon}</span>
      <span style={{ color: '#aaa' }}>{toolCall.name}</span>
      {toolCall.input ? <span style={{ color: '#555', fontFamily: font.code, fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{JSON.stringify(toolCall.input).slice(0, 60)}...</span> : null}
      <span style={{ marginLeft: 'auto', fontSize: 10, color: '#444' }}>{toolCall.duration ? `${toolCall.duration}ms` : statusConfig.label}</span>
    </div>
  );
}

function SubAgentPanel({ subAgents }: { subAgents: CapySubAgent[] }) {
  if (subAgents.length === 0) return null;
  const activeCount = subAgents.filter((agent) => agent.status === 'working').length;
  return (
    <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '10px 12px', marginTop: 8 }}>
      <div style={{ fontSize: 11, color: '#555', marginBottom: 8, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>
        {activeCount > 0 ? `${activeCount} workers active` : 'Workers done'}
      </div>
      {subAgents.map((agent) => (
        <div key={agent.id} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 26 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: agent.status === 'working' ? token.statusAmber : agent.status === 'done' ? token.statusGreen : '#444', animation: agent.status === 'working' ? 'pulse 1.5s ease-in-out infinite' : 'none', flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: token.accent, background: 'rgba(201,168,76,0.1)', padding: '1px 6px', borderRadius: 4 }}>@{agent.role}</span>
          <span style={{ fontSize: 12, color: agent.status === 'done' ? '#555' : '#aaa', flex: 1 }}>{agent.currentTask || (agent.status === 'done' ? 'Done' : 'Initializing...')}</span>
          {agent.status === 'done' ? <span style={{ fontSize: 11, color: token.statusGreen }}>✓</span> : null}
          {agent.status === 'working' ? <span style={{ fontSize: 10, color: '#555' }}>{agent.elapsed ?? 0}s</span> : null}
        </div>
      ))}
    </div>
  );
}

function MessageList({ messages }: { messages: ChatMessage[] }) {
  if (messages.length === 0) return null;
  return (
    <div style={{ position: 'relative', zIndex: 2, flex: 1, overflowY: 'auto', padding: '34px min(8vw, 92px) 14px' }}>
      {messages.map((message) =>
        message.role === 'user' ? (
          <div key={message.id} style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <div style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: '12px 12px 2px 12px', padding: '10px 14px', maxWidth: '72%', fontSize: 13, color: token.textPrimary, lineHeight: 1.6 }}>{message.content}</div>
          </div>
        ) : (
          <div key={message.id} style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'flex-start' }}>
            <div style={{ width: 22, height: 22, borderRadius: 4, background: token.accentDim, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0, marginTop: 2, color: token.accent }}>C</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: token.textPrimary, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{message.content}</div>
              {message.toolCalls.map((tc) => <ToolCallRow key={tc.id} toolCall={tc} />)}
              <SubAgentPanel subAgents={message.subAgents} />
            </div>
          </div>
        ),
      )}
    </div>
  );
}

function EmptyState({ onSuggestion }: { onSuggestion: (value: string) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '16%', position: 'relative', zIndex: 2, flex: 1 }}>
      <span style={{ fontSize: 44, color: token.accent }}>C</span>
      <h1 style={{ fontSize: 28, fontWeight: 600, color: token.textPrimary, margin: '16px 0 0', letterSpacing: 0, textAlign: 'center' }}>
        What should we work on in Capy?
      </h1>
      <p style={{ fontSize: 13, color: token.textMuted, margin: '8px 0 0' }}>Plan, build, debug, and ship with your AI engineering partner.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 28, maxWidth: 480, width: 'min(100%, 480px)', padding: '0 18px' }}>
        {suggestions.map((chip) => (
          <button
            key={chip}
            aria-label={chip}
            onClick={() => onSuggestion(chip)}
            type="button"
            style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${token.borderDefault}`, borderRadius: 8, padding: '10px 16px', fontSize: 13, color: '#aaa', cursor: 'pointer', textAlign: 'left', transition: 'all 150ms ease' }}
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}

function ActivityStrip({ isRunning, rows, queuedMessages, responseStyle, setResponseStyle, tone, setTone }: {
  isRunning: boolean;
  rows: ActivityRow[];
  queuedMessages: number;
  responseStyle: string;
  setResponseStyle: (value: string) => void;
  tone: string;
  setTone: (value: string) => void;
}) {
  if (!isRunning && rows.length === 0) return null;
  return (
    <div style={{ position: 'relative', zIndex: 2, borderTop: '1px solid rgba(255,255,255,0.06)', padding: '10px 14px', background: 'rgba(10,10,12,0.55)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#aaa' }}>Agent Activity</span>
            {queuedMessages > 0 ? <span style={{ fontSize: 10, background: token.accentDim, color: token.accent, padding: '1px 8px', borderRadius: 99 }}>Queue {queuedMessages}</span> : null}
          </div>
          {rows.map((row) => (
            <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 24 }}>
              <span style={{ fontSize: 11, color: '#444', fontFamily: font.code, width: 54 }}>{row.time}</span>
              <span style={{ fontSize: 12, color: '#ccc', flex: 1 }}>{row.toolName.replaceAll(' ', '-')}</span>
              <span style={{ fontSize: 10, fontWeight: 500, color: row.status === 'complete' ? token.statusGreen : row.status === 'running' ? token.statusAmber : row.status === 'queued' ? '#444' : token.statusRed, animation: row.status === 'running' ? 'pulse 1.8s infinite' : 'none' }}>{row.status}</span>
            </div>
          ))}
        </div>
        <div style={{ opacity: isRunning ? 1 : 0.4, pointerEvents: isRunning ? 'auto' : 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#aaa' }}>Steer current run</span>
            <button type="button" title="Reset steer controls" style={{ marginLeft: 'auto', fontSize: 12, color: '#555', background: 'none', border: 'none', cursor: 'pointer' }}>↻</button>
          </div>
          <label style={{ fontSize: 11, color: '#555', display: 'block', marginBottom: 4 }} htmlFor="response-style">Response style</label>
          <select id="response-style" value={responseStyle} onChange={(event) => setResponseStyle(event.target.value)} style={{ width: '100%', background: token.bgSurface, border: `1px solid ${token.borderDefault}`, borderRadius: 6, color: '#ccc', fontSize: 12, padding: '4px 8px', marginBottom: 8 }}>
            <option>Concise</option>
            <option>Balanced</option>
            <option>Detailed</option>
          </select>
          <label style={{ fontSize: 11, color: '#555', display: 'block', marginBottom: 4 }} htmlFor="response-tone">Tone</label>
          <select id="response-tone" value={tone} onChange={(event) => setTone(event.target.value)} style={{ width: '100%', background: token.bgSurface, border: `1px solid ${token.borderDefault}`, borderRadius: 6, color: '#ccc', fontSize: 12, padding: '4px 8px' }}>
            <option>Professional</option>
            <option>Casual</option>
            <option>Technical</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function Composer({ value, setValue, onSend, isRunning, onStop, queuedMessages, responseStyle, setResponseStyle, tone, setTone, activityRows }: {
  value: string;
  setValue: (value: string) => void;
  onSend: () => void;
  isRunning: boolean;
  onStop: () => void;
  queuedMessages: number;
  responseStyle: string;
  setResponseStyle: (value: string) => void;
  tone: string;
  setTone: (value: string) => void;
  activityRows: ActivityRow[];
}) {
  const [focused, setFocused] = useState(false);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const hasText = value.trim().length > 0;
  const slashOpen = value.startsWith('/');
  const mentionOpen = value.startsWith('@');

  useEffect(() => {
    const target = textAreaRef.current;
    if (!target) return;
    target.style.height = 'auto';
    target.style.height = `${Math.min(target.scrollHeight, 140)}px`;
  }, [value]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (isRunning) onStop();
      else if (hasText) onSend();
    }
  };

  return (
    <div style={{ padding: '0 14px 12px', position: 'relative', zIndex: 3 }}>
      <ActivityStrip isRunning={isRunning} rows={activityRows} queuedMessages={queuedMessages} responseStyle={responseStyle} setResponseStyle={setResponseStyle} tone={tone} setTone={setTone} />
      {slashOpen ? (
        <div role="listbox" aria-label="Slash commands" style={{ position: 'absolute', left: 18, right: 18, bottom: 122, maxHeight: 280, overflowY: 'auto', background: token.bgElevated, border: `1px solid ${token.borderDefault}`, borderRadius: 10, padding: 6, boxShadow: '0 18px 45px rgba(0,0,0,0.4)', animation: 'slideUp 150ms ease' }}>
          {slashCommands.filter((item) => item.cmd.startsWith(value)).map((item) => (
            <button key={item.cmd} role="option" aria-label={item.cmd} onClick={() => setValue(item.cmd)} type="button" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 7, border: 'none', background: 'transparent', color: token.textPrimary, cursor: 'pointer', textAlign: 'left' }}>
              <span style={{ width: 18, color: token.accent, fontSize: 11 }}>{item.icon}</span>
              <span style={{ fontSize: 13, minWidth: 72 }}>{item.cmd}</span>
              <span style={{ fontSize: 12, color: token.textMuted }}>{item.desc}</span>
            </button>
          ))}
        </div>
      ) : null}
      {mentionOpen ? (
        <div role="listbox" aria-label="Mentions" style={{ position: 'absolute', left: 18, bottom: 122, width: 260, maxHeight: 250, overflowY: 'auto', background: token.bgElevated, border: `1px solid ${token.borderDefault}`, borderRadius: 10, padding: 6, boxShadow: '0 18px 45px rgba(0,0,0,0.4)', animation: 'slideUp 150ms ease' }}>
          {mentions.filter((item) => item.startsWith(value)).map((item) => (
            <button key={item} role="option" aria-label={item} onClick={() => setValue(`${item} `)} type="button" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 7, border: 'none', background: 'transparent', color: token.textPrimary, cursor: 'pointer', textAlign: 'left' }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: token.accent }} />
              <span style={{ fontSize: 13 }}>{item}</span>
            </button>
          ))}
        </div>
      ) : null}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${focused ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.09)'}`, boxShadow: focused ? '0 0 0 1px rgba(201,168,76,0.12)' : 'none', borderRadius: 12, padding: '12px 14px', transition: 'border-color 150ms, box-shadow 150ms' }}>
        <textarea
          ref={textAreaRef}
          aria-label="Message Capy"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Capy anything. @ to mention files or agents. / for commands."
          rows={1}
          style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: token.textPrimary, fontSize: 14, lineHeight: 1.6, resize: 'none', fontFamily: 'inherit', minHeight: 22, maxHeight: 140, overflowY: 'auto', caretColor: token.accent }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <button aria-label="Attach context" title="Attach context" type="button" style={{ fontSize: 16, color: '#555', background: 'none', border: 'none', cursor: 'pointer', padding: '0 4px' }}><Plus size={16} /></button>
          <button title="Access mode" type="button" style={{ fontSize: 11, color: token.statusRed, background: 'rgba(255,100,100,0.08)', border: '1px solid rgba(255,100,100,0.18)', borderRadius: 99, padding: '2px 8px', cursor: 'pointer', display: 'flex', gap: 5, alignItems: 'center' }}><Shield size={12} />Full access ▾</button>
          <select aria-label="Model" title="Model" defaultValue="claude-sonnet-4-5" style={{ background: 'transparent', color: '#aaa', border: 'none', fontSize: 12, outline: 'none' }}>
            {modelOptions.map((model) => <option key={`${model.provider}:${model.id}`} value={model.id}>{model.label}</option>)}
          </select>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <button aria-label="Voice input" title="Voice input" type="button" style={{ color: '#555', background: 'none', border: 'none', cursor: 'pointer' }}><Mic size={16} /></button>
            <button
              aria-label={isRunning ? 'Stop agent' : 'Send message'}
              title={isRunning ? 'Stop agent' : 'Send message'}
              disabled={!hasText && !isRunning}
              onClick={isRunning ? onStop : onSend}
              type="button"
              style={{ width: 30, height: 30, borderRadius: '50%', border: 'none', cursor: hasText || isRunning ? 'pointer' : 'default', background: isRunning ? token.statusRed : hasText ? token.accent : '#2a2a2d', color: token.bgApp, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, transition: 'all 150ms ease', boxShadow: hasText && !isRunning ? '0 4px 12px rgba(201,168,76,0.3)' : 'none' }}
            >
              {isRunning ? <Square size={12} fill={token.bgApp} /> : '↑'}
            </button>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 6, fontSize: 11, color: 'rgba(201,168,76,0.5)', paddingLeft: 4 }}>Folder capy ▾</div>
    </div>
  );
}

function SummaryTab({ activityRows }: { activityRows: ActivityRow[] }) {
  return (
    <div style={{ padding: 16, display: 'grid', gap: 18 }}>
      {[
        ['Progress', activityRows.length ? `${activityRows.length} operations tracked` : 'Progress displayed for longer responses'],
        ['Artifacts', 'View and open files'],
        ['Sources', 'Track sources used'],
      ].map(([title, body]) => (
        <section key={title} style={{ borderBottom: `1px solid ${token.borderSubtle}`, paddingBottom: 16 }}>
          <h3 style={{ fontSize: 12, color: '#aaa', margin: '0 0 10px', fontWeight: 500 }}>{title}</h3>
          <p style={{ fontSize: 12, color: token.textMuted, margin: 0 }}>{body}</p>
        </section>
      ))}
    </div>
  );
}

function EditorTab({ path }: { path: string }) {
  const [file, setFile] = useState({ path, content: '', language: 'markdown' });

  useEffect(() => {
    let cancelled = false;
    capy().files.readFile(path).then((result) => {
      if (!cancelled) setFile(result);
    }).catch(() => {
      if (!cancelled) setFile({ path, content: 'Unable to read file.', language: 'text' });
    });
    return () => {
      cancelled = true;
    };
  }, [path]);

  const lines = file.content.split('\n');
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#0a0a0c' }}>
      <div style={{ height: 36, borderBottom: `1px solid ${token.borderSubtle}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', color: '#aaa', fontSize: 12 }}>
        <FileCode2 size={14} color={token.accent} />
        <span>{'{ }'}</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.path}</span>
      </div>
      <div style={{ overflow: 'auto', flex: 1, fontFamily: font.code, fontSize: 12, lineHeight: 1.7, padding: '12px 0' }}>
        {lines.map((line, index) => (
          <div key={`${index}-${line}`} style={{ display: 'grid', gridTemplateColumns: '38px 1fr', minHeight: 20 }}>
            <span style={{ color: token.textDisabled, textAlign: 'right', paddingRight: 10, userSelect: 'none' }}>{index + 1}</span>
            <code style={{ color: line.startsWith('#') ? token.accent : token.textSecondary, whiteSpace: 'pre-wrap', paddingRight: 14 }}>{line || ' '}</code>
          </div>
        ))}
      </div>
    </div>
  );
}

function BrowserTab({ active }: { active: boolean }) {
  const [url, setUrl] = useState('about:blank');
  const hostRef = useRef<HTMLDivElement>(null);

  const sendBounds = useCallback(() => {
    const rect = hostRef.current?.getBoundingClientRect();
    const bounds = {
      x: Math.round(rect?.left ?? 0),
      y: Math.round(rect?.top ?? 0),
      width: Math.round(rect?.width ?? 0),
      height: Math.round(rect?.height ?? 0),
    };
    void capy().browser.setBounds(bounds);
    if (active) void capy().browser.show(bounds);
  }, [active]);

  useEffect(() => capy().browser.onNavigate((nextUrl) => setUrl(nextUrl)), []);

  useEffect(() => {
    if (!active) {
      void capy().browser.hide();
      return;
    }
    sendBounds();
    const target = hostRef.current;
    if (!target || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(sendBounds);
    observer.observe(target);
    window.addEventListener('resize', sendBounds);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', sendBounds);
      void capy().browser.hide();
    };
  }, [active, sendBounds]);

  const load = async () => {
    const normalized = normalizeUrl(url);
    setUrl(normalized);
    await capy().browser.loadURL(normalized);
    sendBounds();
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 42, borderBottom: `1px solid ${token.borderSubtle}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px' }}>
        <button aria-label="Browser back" title="Back" type="button" onClick={() => void capy().browser.goBack()} style={iconButton()}><ArrowLeft size={14} /></button>
        <button aria-label="Browser forward" title="Forward" type="button" onClick={() => void capy().browser.goForward()} style={iconButton()}><ArrowRight size={14} /></button>
        <button aria-label="Reload browser" title="Reload" type="button" onClick={() => void capy().browser.reload()} style={iconButton()}><RefreshCw size={14} /></button>
        <input
          aria-label="Browser URL"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void load();
          }}
          style={{ flex: 1, height: 28, background: token.bgSurface, border: `1px solid ${token.borderDefault}`, borderRadius: 8, color: token.textPrimary, fontSize: 12, padding: '0 10px', outline: 'none' }}
        />
      </div>
      <div ref={hostRef} data-testid="native-browser-host" style={{ flex: 1, position: 'relative', background: '#101012' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#777', fontSize: 12, pointerEvents: 'none' }}>Native browser view</div>
      </div>
    </div>
  );
}

function TerminalTab({ active }: { active: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const termIdRef = useRef<string>('');
  const xtermRef = useRef<{ write: (data: string) => void; dispose: () => void } | null>(null);
  const [command, setCommand] = useState('');

  useEffect(() => {
    if (!active || termIdRef.current) return;
    let cancelled = false;
    capy().terminal.create(96, 28).then(async (session) => {
      if (cancelled) return;
      termIdRef.current = session.id;
      try {
        const [{ Terminal }, { FitAddon }] = await Promise.all([import('@xterm/xterm'), import('@xterm/addon-fit')]);
        if (cancelled || !hostRef.current) return;
        const terminal = new Terminal({ cursorBlink: true, fontFamily: font.code, fontSize: 12, theme: { background: '#0a0a0c', foreground: token.textPrimary, cursor: token.accent } });
        const fitAddon = new FitAddon();
        terminal.loadAddon(fitAddon);
        terminal.open(hostRef.current);
        fitAddon.fit();
        terminal.onData((data) => capy().terminal.write(session.id, data));
        xtermRef.current = terminal;
        const columns = Math.max(20, terminal.cols);
        const rows = Math.max(8, terminal.rows);
        void capy().terminal.resize(session.id, columns, rows);
      } catch {
        xtermRef.current = { write: () => undefined, dispose: () => undefined };
      }
    });
    const off = capy().terminal.onData((payload) => {
      if (payload.id === termIdRef.current) xtermRef.current?.write(payload.data);
    });
    return () => {
      cancelled = true;
      off();
    };
  }, [active]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#0a0a0c' }}>
      <div ref={hostRef} data-testid="xterm-host" style={{ flex: 1, padding: 10, overflow: 'hidden' }} />
      <input
        data-testid="terminal-command-input"
        aria-label="Terminal command input"
        value={command}
        onChange={(event) => setCommand(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && termIdRef.current) {
            capy().terminal.write(termIdRef.current, `${command}\r`);
            setCommand('');
          }
        }}
        style={{ height: 1, opacity: 0.01, border: 'none', padding: 0 }}
      />
    </div>
  );
}

function Workbench({ open, activeTab, setActiveTab, activityRows, editorPath }: {
  open: boolean;
  activeTab: WorkbenchTab;
  setActiveTab: (tab: WorkbenchTab) => void;
  activityRows: ActivityRow[];
  editorPath: string;
}) {
  return (
    <aside
      aria-label="Workbench"
      style={{
        width: open ? 380 : 0,
        opacity: open ? 1 : 0,
        overflow: 'hidden',
        transition: 'width 220ms cubic-bezier(0.4,0,0.2,1), opacity 200ms ease',
        background: token.bgPanel,
        borderLeft: `1px solid ${token.borderSubtle}`,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ height: 40, display: 'flex', alignItems: 'stretch', borderBottom: `1px solid ${token.borderSubtle}`, minWidth: 380 }}>
        <div role="tablist" aria-label="Workbench tabs" style={{ display: 'flex', alignItems: 'stretch' }}>
          {tabs.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              type="button"
              title={tab}
              style={{ border: 'none', borderBottom: activeTab === tab ? `2px solid ${token.accent}` : '2px solid transparent', background: 'transparent', color: activeTab === tab ? token.textPrimary : token.textMuted, padding: '0 10px', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              {tab === 'Summary' ? <Bot size={13} /> : tab === 'Editor' ? <Code2 size={13} /> : tab === 'Browser' ? <Globe2 size={13} /> : <TerminalSquare size={13} />}
              {tab}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, paddingRight: 8 }}>
          <button aria-label="Expand workbench" title="Expand workbench" type="button" style={iconButton()}><PanelRight size={13} /></button>
          <button aria-label="New workbench tab" title="New workbench tab" type="button" style={iconButton()}><Plus size={13} /></button>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 380, minHeight: 0 }}>
        {activeTab === 'Summary' ? <SummaryTab activityRows={activityRows} /> : null}
        {activeTab === 'Editor' ? <EditorTab path={editorPath} /> : null}
        {activeTab === 'Browser' ? <BrowserTab active={activeTab === 'Browser'} /> : null}
        {activeTab === 'Terminal' ? <TerminalTab active={activeTab === 'Terminal'} /> : null}
      </div>
    </aside>
  );
}

function PermissionDialog({ request, onRespond }: { request: CapyPermissionRequest | null; onRespond: (id: string, allowed: boolean) => void }) {
  if (!request) return null;
  const btnStyle = { ...panelButton, minWidth: 78 };
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div role="dialog" aria-label={request.title} style={{ background: token.bgElevated, border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: 24, maxWidth: 420, width: 'calc(100% - 40px)' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: token.textPrimary, marginBottom: 8 }}>{request.title}</div>
        <div style={{ fontSize: 12, color: '#888', fontFamily: font.code, background: token.bgApp, padding: '8px 10px', borderRadius: 6, marginBottom: 16, whiteSpace: 'pre-wrap' }}>{request.detail}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={() => onRespond(request.id, false)} type="button" style={{ ...btnStyle, background: 'transparent', color: '#666' }}>Deny</button>
          <button onClick={() => onRespond(request.id, true)} type="button" style={{ ...btnStyle, background: token.accent, color: token.bgApp }}>Allow</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('Summary');
  const [composerText, setComposerText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activityRows, setActivityRows] = useState<ActivityRow[]>([]);
  const [queuedMessages, setQueuedMessages] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [activeRunId, setActiveRunId] = useState('');
  const [responseStyle, setResponseStyle] = useState('Balanced');
  const [tone, setTone] = useState('Professional');
  const [editorPath, setEditorPath] = useState('DEVLOG.md');
  const [permissionRequest, setPermissionRequest] = useState<CapyPermissionRequest | null>(null);

  useEffect(() => capy().agents.onUpdate((update: CapyAgentUpdate) => {
    if (update.type === 'file_opened') {
      setEditorPath(update.path);
      setActiveTab('Editor');
      return;
    }
    if (update.type === 'text_delta') {
      setMessages((current) => current.map((message, index) => index === current.length - 1 && message.role === 'assistant' ? { ...message, content: `${message.content}${update.delta}` } : message));
      return;
    }
    if (update.type === 'tool_call_start') {
      setActivityRows((current) => [...current, { id: update.toolCall.id, time: nowLabel(), toolName: update.toolCall.name, status: 'running' }]);
      setMessages((current) => current.map((message, index) => index === current.length - 1 && message.role === 'assistant' ? { ...message, toolCalls: [...message.toolCalls, update.toolCall] } : message));
      return;
    }
    if (update.type === 'tool_call_complete') {
      setActivityRows((current) => current.map((row) => row.id === update.toolCallId ? { ...row, status: 'complete' } : row));
      setMessages((current) => current.map((message) => ({ ...message, toolCalls: message.toolCalls.map((tc) => tc.id === update.toolCallId ? { ...tc, status: 'completed', duration: update.duration ?? tc.duration } : tc) })));
      return;
    }
    if (update.type === 'subagent_spawned' || update.type === 'subagent_update') {
      setMessages((current) => current.map((message, index) => {
        if (index !== current.length - 1 || message.role !== 'assistant') return message;
        const exists = message.subAgents.some((agent) => agent.id === update.subAgent.id);
        return { ...message, subAgents: exists ? message.subAgents.map((agent) => agent.id === update.subAgent.id ? update.subAgent : agent) : [...message.subAgents, update.subAgent] };
      }));
      return;
    }
    if (update.type === 'complete') {
      setIsRunning(false);
      return;
    }
    if (update.type === 'failed') {
      setIsRunning(false);
      setMessages((current) => current.map((message, index) => index === current.length - 1 && message.role === 'assistant' ? { ...message, content: `${message.content}\n${update.error}` } : message));
    }
  }), []);

  useEffect(() => {
    const off = capy().permissions?.onRequest?.((request: CapyPermissionRequest) => setPermissionRequest(request));
    return () => off?.();
  }, []);

  const selectedModel = modelOptions[0];
  const selectedMentions = useMemo(() => mentions.filter((mention) => composerText.includes(mention)), [composerText]);

  const sendMessage = async () => {
    const content = composerText.trim();
    if (!content) return;
    if (isRunning) {
      setQueuedMessages((count) => count + 1);
      return;
    }
    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', content, toolCalls: [], subAgents: [] };
    const assistantMessage: ChatMessage = { id: `assistant-${Date.now()}`, role: 'assistant', content: '', toolCalls: [], subAgents: [] };
    setMessages((current) => [...current, userMessage, assistantMessage]);
    setComposerText('');
    setIsRunning(true);
    try {
      const result = await capy().agents.run({
        model: selectedModel.id,
        provider: selectedModel.provider,
        messages: [...messages.map(({ role, content: messageContent }) => ({ role, content: messageContent })), { role: 'user', content }],
        responseStyle,
        tone,
        mentions: selectedMentions,
      });
      setActiveRunId(result.runId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Agent run failed.';
      setIsRunning(false);
      setMessages((current) => current.map((item, index) => index === current.length - 1 ? { ...item, content: message } : item));
    }
  };

  const stopRun = async () => {
    if (activeRunId) await capy().agents.cancel(activeRunId);
    setIsRunning(false);
  };

  return (
    <>
      <style>{globalCss}</style>
      <div data-testid="app-shell" style={{ width: '100vw', height: '100vh', background: token.bgApp, color: token.textPrimary, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <MenuBar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} rightOpen={rightOpen} setRightOpen={setRightOpen} />
        <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
          <Sidebar open={sidebarOpen} />
          <main
            style={{
              flex: 1,
              minWidth: 0,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              background:
                'radial-gradient(ellipse 90% 55% at 50% 105%, rgba(35,22,8,0.98) 0%, transparent 65%), radial-gradient(ellipse 65% 45% at 25% 85%, rgba(22,14,5,0.85) 0%, transparent 55%), radial-gradient(ellipse 50% 35% at 75% 90%, rgba(18,11,4,0.75) 0%, transparent 50%), radial-gradient(ellipse 30% 20% at 50% 50%, rgba(201,168,76,0.015) 0%, transparent 100%), linear-gradient(180deg, #0a0a0c 0%, #0d0b08 35%, #110e08 60%, #0a0807 100%)',
            }}
          >
            <MountainBackdrop />
            {messages.length === 0 ? <EmptyState onSuggestion={setComposerText} /> : <MessageList messages={messages} />}
            <Composer value={composerText} setValue={setComposerText} onSend={sendMessage} isRunning={isRunning} onStop={stopRun} queuedMessages={queuedMessages} responseStyle={responseStyle} setResponseStyle={setResponseStyle} tone={tone} setTone={setTone} activityRows={activityRows} />
          </main>
          <Workbench open={rightOpen} activeTab={activeTab} setActiveTab={setActiveTab} activityRows={activityRows} editorPath={editorPath} />
        </div>
        <PermissionDialog
          request={permissionRequest}
          onRespond={(id, allowed) => {
            window.capy?.permissions?.respond(id, allowed);
            setPermissionRequest(null);
          }}
        />
      </div>
    </>
  );
}
