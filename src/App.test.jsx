import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import App from './App.jsx';

function installCapyMock() {
  Object.defineProperty(window, 'capy', {
    configurable: true,
    value: {
      terminal: {
        create: vi.fn(async () => ({ id: 'term-test', success: true })),
        write: vi.fn(),
        resize: vi.fn(async () => ({ success: true })),
        onData: vi.fn(() => () => undefined),
        kill: vi.fn(async () => ({ success: true })),
      },
      browser: {
        loadURL: vi.fn(async (url) => ({ success: true, url })),
        goBack: vi.fn(async () => ({ success: true })),
        goForward: vi.fn(async () => ({ success: true })),
        reload: vi.fn(async () => ({ success: true })),
        show: vi.fn(async () => ({ success: true })),
        hide: vi.fn(async () => ({ success: true })),
        setBounds: vi.fn(async () => ({ success: true })),
        onNavigate: vi.fn(() => () => undefined),
      },
      agents: {
        run: vi.fn(async () => ({ runId: 'run-test', success: true })),
        cancel: vi.fn(async () => ({ success: true })),
        onUpdate: vi.fn(() => () => undefined),
      },
      files: {
        readFile: vi.fn(async () => ({ path: 'DEVLOG.md', content: '# CAPY Devlog', language: 'markdown' })),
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
    },
  });
}

test('renders the Capy desktop shell with the locked workbench tabs', () => {
  installCapyMock();
  render(<App />);

  expect(screen.getByText(/What should we work on in Capy/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Toggle left sidebar/i })).toBeInTheDocument();
  expect(within(screen.getByRole('tablist', { name: /Workbench tabs/i })).getAllByRole('tab').map((tab) => tab.textContent.trim())).toEqual(['Summary', 'Editor', 'Browser', 'Terminal']);
});

test('supports sidebar collapse, slash commands, mentions, and native browser host', async () => {
  installCapyMock();
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole('button', { name: /Toggle left sidebar/i }));
  await user.type(screen.getByLabelText(/Message Capy/i), '/');
  expect(screen.getByRole('listbox', { name: /Slash commands/i })).toBeInTheDocument();

  await user.clear(screen.getByLabelText(/Message Capy/i));
  await user.type(screen.getByLabelText(/Message Capy/i), '@');
  expect(screen.getByRole('listbox', { name: /Mentions/i })).toBeInTheDocument();

  await user.click(screen.getByRole('tab', { name: /Browser/i }));
  expect(screen.getByTestId('native-browser-host')).toBeInTheDocument();
});
