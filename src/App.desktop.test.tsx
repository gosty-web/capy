import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import App from './App';

function installCapyMock() {
  const listeners: Record<string, Array<(value: any) => void>> = {};
  const api = {
    terminal: {
      create: vi.fn(async () => ({ id: 'term-test', success: true })),
      write: vi.fn(),
      resize: vi.fn(async () => ({ success: true })),
      onData: vi.fn((cb: (value: unknown) => void) => {
        listeners['terminal:data'] = [...(listeners['terminal:data'] ?? []), cb];
        return () => {
          listeners['terminal:data'] = (listeners['terminal:data'] ?? []).filter((listener) => listener !== cb);
        };
      }),
      kill: vi.fn(async () => ({ success: true })),
    },
    browser: {
      loadURL: vi.fn(async (url: string) => ({ success: true, url })),
      goBack: vi.fn(async () => ({ success: true })),
      goForward: vi.fn(async () => ({ success: true })),
      reload: vi.fn(async () => ({ success: true })),
      show: vi.fn(async () => ({ success: true })),
      hide: vi.fn(async () => ({ success: true })),
      setBounds: vi.fn(async () => ({ success: true })),
      onNavigate: vi.fn((cb: (url: string) => void) => {
        listeners['browser:navigated'] = [...(listeners['browser:navigated'] ?? []), cb];
        return () => {
          listeners['browser:navigated'] = (listeners['browser:navigated'] ?? []).filter((listener) => listener !== cb);
        };
      }),
    },
    agents: {
      run: vi.fn(async () => ({ runId: 'run-test', success: true })),
      cancel: vi.fn(async () => ({ success: true })),
      onUpdate: vi.fn((cb: (value: unknown) => void) => {
        listeners['agents:update'] = [...(listeners['agents:update'] ?? []), cb];
        return () => {
          listeners['agents:update'] = (listeners['agents:update'] ?? []).filter((listener) => listener !== cb);
        };
      }),
    },
    files: {
      readFile: vi.fn(async () => ({ path: 'DEVLOG.md', content: '# CAPY Devlog\n\nSession notes.', language: 'markdown' })),
      writeFile: vi.fn(async () => ({ success: true })),
      listDir: vi.fn(async () => ({ entries: [] })),
      openDialog: vi.fn(async () => ({ canceled: true, filePaths: [] })),
    },
    window: {
      minimize: vi.fn(),
      maximize: vi.fn(),
      close: vi.fn(),
      isMaximized: vi.fn(async () => false),
    },
    __emit(channel: string, value: unknown) {
      for (const listener of listeners[channel] ?? []) listener(value);
    },
  };

  Object.defineProperty(window, 'capy', {
    configurable: true,
    value: api,
  });

  return api;
}

beforeEach(() => {
  installCapyMock();
});

test('desktop workbench exposes exactly Summary, Editor, Browser, and Terminal tabs', () => {
  render(<App />);

  const tablist = screen.getByRole('tablist', { name: /Workbench tabs/i });
  expect(within(tablist).getAllByRole('tab').map((tab) => tab.textContent?.trim())).toEqual(['Summary', 'Editor', 'Browser', 'Terminal']);
});

test('browser tab uses native IPC placeholder instead of iframe and sends bounds and URL to main process', async () => {
  const user = userEvent.setup();
  const capy = installCapyMock();
  render(<App />);

  await user.click(screen.getByRole('tab', { name: /Browser/i }));

  expect(screen.queryByTitle(/Capy browser preview/i)).not.toBeInTheDocument();
  expect(screen.getByTestId('native-browser-host')).toBeInTheDocument();

  await user.clear(screen.getByLabelText(/Browser URL/i));
  await user.type(screen.getByLabelText(/Browser URL/i), 'example.com{Enter}');

  await waitFor(() => expect(capy.browser.loadURL).toHaveBeenCalledWith('https://example.com'));
  expect(capy.browser.show).toHaveBeenCalled();
  expect(capy.browser.setBounds).toHaveBeenCalled();
});

test('terminal tab creates a real PTY-backed xterm session and writes user input', async () => {
  const user = userEvent.setup();
  const capy = installCapyMock();
  render(<App />);

  await user.click(screen.getByRole('tab', { name: /Terminal/i }));

  await waitFor(() => expect(capy.terminal.create).toHaveBeenCalled());
  expect(screen.getByTestId('xterm-host')).toBeInTheDocument();

  await user.type(screen.getByTestId('terminal-command-input'), 'pwd{Enter}');
  expect(capy.terminal.write).toHaveBeenCalledWith('term-test', 'pwd\r');
});

test('composer supports suggestions, slash commands, mentions, and real agent streaming updates', async () => {
  const user = userEvent.setup();
  const capy = installCapyMock();
  render(<App />);

  await user.click(screen.getByRole('button', { name: /Build a REST API with auth/i }));
  expect(screen.getByLabelText(/Message Capy/i)).toHaveValue('Build a REST API with auth');

  await user.clear(screen.getByLabelText(/Message Capy/i));
  await user.type(screen.getByLabelText(/Message Capy/i), '/');
  expect(screen.getByRole('listbox', { name: /Slash commands/i })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: /\/test/i })).toBeInTheDocument();

  await user.clear(screen.getByLabelText(/Message Capy/i));
  await user.type(screen.getByLabelText(/Message Capy/i), '@');
  expect(screen.getByRole('listbox', { name: /Mentions/i })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: /@frontend/i })).toBeInTheDocument();

  await user.clear(screen.getByLabelText(/Message Capy/i));
  await user.type(screen.getByLabelText(/Message Capy/i), 'Explain the repo');
  await user.click(screen.getByRole('button', { name: /Send message/i }));

  expect(capy.agents.run).toHaveBeenCalled();
  act(() => {
    capy.__emit('agents:update', { runId: 'run-test', type: 'text_delta', delta: 'Reading the repository.' });
    capy.__emit('agents:update', {
      runId: 'run-test',
      type: 'tool_call_start',
      toolCall: { id: 'tool-1', name: 'Read file', status: 'running', input: { path: 'DEVLOG.md' } },
    });
    capy.__emit('agents:update', { runId: 'run-test', type: 'tool_call_complete', toolCallId: 'tool-1' });
    capy.__emit('agents:update', {
      runId: 'run-test',
      type: 'subagent_spawned',
      subAgent: { id: 'agent-1', role: 'frontend', status: 'working', currentTask: 'Inspect interface polish', elapsed: 1 },
    });
  });

  expect(await screen.findByText(/Reading the repository/i)).toBeInTheDocument();
  expect(screen.getByText(/Read file/i)).toBeInTheDocument();
  expect(screen.getByText(/1 workers active/i)).toBeInTheDocument();
});
