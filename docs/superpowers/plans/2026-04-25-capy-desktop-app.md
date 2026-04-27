# Capy Desktop App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a premium Codex Desktop-inspired Capy web app with chat, sidebar, right workbench tabs, browser preview, editor, terminal, plugins, automations, agent tool-call timeline, queueing, and steer controls.

**Architecture:** The root app is a Vite React application with static local state and componentized UI sections. Browser preview is iframe-based for web compatibility, with the limitation documented for future Electron/Tauri webview implementation.

**Tech Stack:** React, Vite, Vitest, Testing Library, CSS, lucide-react icons.

---

### Task 1: Project Shell And Test Harness

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `src/main.jsx`
- Create: `src/App.jsx`
- Create: `src/App.test.jsx`
- Create: `src/setupTests.js`
- Create: `src/styles.css`

- [x] **Step 1: Write the failing tests**

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

test('renders the Capy desktop shell with chat and workbench panels', () => {
  render(<App />);
  expect(screen.getByText(/What should we work on in capy/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Toggle sidebar/i })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /Browser/i })).toBeInTheDocument();
});

test('queues messages and exposes steer controls', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByLabelText(/Message Capy/i), 'Build the dashboard');
  await user.click(screen.getByRole('button', { name: /Queue message/i }));
  expect(screen.getByText('Build the dashboard')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Steer/i }));
  expect(screen.getByText(/Steer current run/i)).toBeInTheDocument();
});

test('opens browser preview and editor tabs', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('tab', { name: /Editor/i }));
  expect(screen.getByLabelText(/Scratch editor/i)).toBeInTheDocument();
  await user.click(screen.getByRole('tab', { name: /Browser/i }));
  await user.clear(screen.getByLabelText(/Browser URL/i));
  await user.type(screen.getByLabelText(/Browser URL/i), 'https://example.com');
  await user.click(screen.getByRole('button', { name: /Open URL/i }));
  expect(screen.getByTitle(/Capy browser preview/i)).toHaveAttribute('src', 'https://example.com');
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npm test -- --run`

Expected: FAIL because the app and test harness do not exist yet.

- [ ] **Step 3: Write minimal implementation**

Create the Vite package, React entry, test setup, and baseline app layout.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run`

Expected: PASS.

### Task 2: Desktop Workbench UI

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Write failing assertions for visible panels**

Extend tests to assert Plugins, Automations, Terminal, tool-call activity, and sidebar collapse state.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run`

Expected: FAIL because those interactions are not implemented.

- [ ] **Step 3: Implement the workbench**

Add sidebar navigation, project list, right workbench tabs, terminal command input, plugin toggles, automation toggles, agent timeline, and status bar.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run`

Expected: PASS.

### Task 3: Visual Polish And Generated Asset

**Files:**
- Create: `public/capy-cozy-gradient.png`
- Modify: `src/styles.css`
- Modify: `src/App.jsx`

- [ ] **Step 1: Add visual verification checklist**

Check desktop and mobile render, no text overlap, generated asset loads, right panel remains usable, and controls are reachable.

- [ ] **Step 2: Implement polish**

Use the generated warm dark gradient asset as the app atmosphere layer. Add compact desktop chrome, premium borders, restrained amber accents, responsive panel behavior, and accessible focus states.

- [ ] **Step 3: Build and browser-check**

Run: `npm run build`

Run the dev server and inspect with browser tooling.

Expected: Build succeeds and browser interactions work.

### Task 4: Documentation Closeout

**Files:**
- Modify: `DEVLOG.md`
- Modify: `01_PRODUCT_OVERVIEW.md`
- Modify: `DESKTOP_APP_IMPLEMENTATION.md`

- [ ] **Step 1: Update docs**

Record implementation decisions, limitations, verification commands, and future native shell path.

- [ ] **Step 2: Final verification**

Run: `npm test -- --run`

Run: `npm run build`

Expected: Both exit with code 0.

