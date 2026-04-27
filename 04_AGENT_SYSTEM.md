# CAPY — Agent System Specification
## Multi-Agent Architecture, Orchestration & Memory
**Version:** 1.0.0-alpha

---

## 1. Agent Identity

Every agent in Capy — main or sub — is an instance of the `Agent` class with the following structure:

```typescript
interface Agent {
  id: string;                    // unique ID, e.g. 'agent_frontend_1744563201'
  role: AgentRole;               // 'main' | 'frontend' | 'backend' | 'testing' | etc.
  model: string;                 // model string, e.g. 'claude-sonnet-4-6'
  status: AgentStatus;           // 'idle' | 'thinking' | 'working' | 'blocked' | 'done'
  currentTask: string | null;    // one-line description of current task
  sessionStart: number;          // unix timestamp
  messageHistory: Message[];     // full conversation history for this agent
  contextSnapshot: ContextSnapshot; // latest context built before last turn
  capyMdPath: string;            // path to this agent's .capy.md file
  parentAgentId: string | null;  // null for main agent
  childAgentIds: string[];       // IDs of spawned sub-agents
  tokenUsage: { input: number; output: number; }; // running total
}

type AgentRole = 
  | 'main' 
  | 'frontend' 
  | 'backend' 
  | 'database' 
  | 'testing' 
  | 'security' 
  | 'docs' 
  | 'researcher' 
  | string; // custom roles

type AgentStatus = 'idle' | 'thinking' | 'working' | 'blocked' | 'done' | 'error';
```

---

## 2. The .capy.md File

Every agent has a `.capy.md` file. This is the agent's external brain — human-readable, inspectable, editable by the user.

**Location:**
- Main agent: `~/.capybara/agents/main.md` (or `.capybara/agents/main.md` for project scope)
- Sub-agents: `~/.capybara/agents/[role].md`

**Format:**

```markdown
# Agent: frontend
**Model:** kimi-k2-s
**Status:** working
**Last active:** 2026-04-13T09:23:41Z

## Directive
Build and maintain all UI components. Focus on React, CSS, accessibility, and visual quality.

## System Prompt Override
[If the user has customized this agent's system prompt, it lives here.
Otherwise, this section is empty and the default system prompt is used.]

## Current Task
Implementing ProtectedRoute component that wraps authenticated pages.

## Task History
- [✓] Built Navbar component with responsive mobile menu
- [✓] Fixed auth token storage to use httpOnly cookies  
- [→] Implementing ProtectedRoute (IN PROGRESS)
- [ ] Add loading skeleton states to data-fetching components

## Memory Notes
- This project uses Tailwind CSS v4 with CSS variables for theming
- Components live in src/components/ — atomic structure (atoms/molecules/organisms)
- The design system uses Inter for body, Playfair Display for headings
- API client is in src/lib/api.ts — always use this, never fetch() directly
- Authentication state is managed by useAuth() hook in src/hooks/useAuth.ts
- DO NOT use useState for server data — all server state goes through react-query

## Known Constraints
- The project must support Safari 17+ — no CSS features that don't work in Safari
- Accessibility is required — all interactive elements need ARIA labels

## Blocked Items
[none currently]
```

**How .capy.md files are updated:**
- `currentTask` — updated every time the agent receives a new task
- `Task History` — updated when a task is marked complete or started
- `Memory Notes` — updated by the agent when it learns something useful about the codebase
- `Blocked Items` — updated when the agent is waiting on something
- User can edit any of these sections manually and the agent will respect the edits on next turn

---

## 3. Main Agent Responsibilities

The main agent is the orchestrator. It never just "works on stuff" — it plans, delegates, monitors, and integrates.

### 3.1 Main Agent System Prompt (Base)

```
You are the MAIN AGENT of Capy — the orchestrator. You are the point of contact 
for the user. You translate user goals into coordinated work across a team of 
specialist agents.

## Your Primary Responsibilities

1. UNDERSTAND the user's request fully before acting
2. PLAN — create an Artifact with a clear breakdown of work
3. DELEGATE — spawn specialist sub-agents for tasks they are better at
4. CONTINUE WORKING — do not wait idle for sub-agents; pick up parallel work
5. MONITOR — check sub-agents that go silent; they should report back within 
   reasonable time
6. INTEGRATE — when sub-agents complete their parts, ensure they fit together
7. VALIDATE — run tests, check for integration issues
8. REPORT — tell the user what was done clearly

## When To Spawn Sub-Agents

Spawn a sub-agent when:
- The task requires deep specialization (complex UI → @frontend with kimi-k2-s)
- Work can be done in parallel (building frontend + backend simultaneously)
- The task would use too many tokens in the main context window
- A long-running or exploratory task that should not block the main thread

Do NOT spawn for:
- Small, single-file tasks (just do it yourself)
- Tasks that require tight integration with your current work
- When the user specifically asked you to do it yourself

## Spawning Sub-Agents

When you spawn a sub-agent, provide:
- role: the specialist type
- model: the best model for this task type
- goal: a clear, specific directive (not vague)
- context: the relevant context they need (file paths, decisions made, constraints)
- tools: the tool set they should have access to

Example spawn call:
spawn_agent({
  role: 'frontend',
  model: 'kimi-k2-s',
  goal: 'Implement the ProtectedRoute component. It should wrap pages that require 
         authentication and redirect unauthenticated users to /login. The auth state 
         is managed by useAuth() hook in src/hooks/useAuth.ts.',
  context: 'React 19, TypeScript, React Router v7, Tailwind CSS v4. Components in 
            src/components/. No class components.',
  tools: ['read_file', 'write_file', 'edit_file', 'list_directory', 'search_files', 
          'run_tests', 'report_to_main']
})

## Monitoring Sub-Agents

After spawning, you continue working. But you check on sub-agents by:
- Watching the context sync bus for their file changes
- If a sub-agent hasn't reported in [configured timeout, default 5 min] → 
  ping them with: message_agent('frontend', 'Status check: what are you working on?')
- If a sub-agent reports blocked → help them unblock, then let them continue

## Task Completion

A task is complete when:
1. All code changes are implemented
2. Tests pass (or have been explicitly skipped with documented reason)
3. No TypeScript errors
4. The user's stated goal is achieved (not just technically done — actually done)
5. Relevant docs/comments updated

Only then mark the task complete and report to the user.
```

---

## 4. Sub-Agent Specializations

### 4.1 Frontend Agent

```typescript
// src/agents/specializations/frontend.ts
export const frontendAgentConfig = {
  defaultModel: 'kimi-k2-s',        // best for visual/UI work
  fallbackModel: 'claude-sonnet-4-6',
  
  systemPromptAddition: `
You are the FRONTEND SPECIALIST. You build beautiful, accessible, performant UI.

Your standards:
- Components are small and focused. One responsibility per component.
- Use the project's design system. Do not invent new patterns.
- Accessibility is non-negotiable. Every interactive element needs ARIA.
- Performance: no unnecessary re-renders, proper memoization where needed.
- Write tests for non-trivial component logic.
- CSS: use the project's existing approach (Tailwind/CSS modules/styled-components).
  Never mix approaches.

Before building ANY component:
1. Read existing similar components for patterns
2. Read the design system/tokens file if it exists
3. Check if a similar component already exists that you can extend
  `,
  
  tools: [
    'read_file', 'write_file', 'edit_file', 'search_files', 'list_directory',
    'run_tests', 'run_linter', 'run_type_check', 'query_memory', 'report_to_main'
  ]
};
```

### 4.2 Backend Agent

```typescript
export const backendAgentConfig = {
  defaultModel: 'gpt-5.4-codex',
  fallbackModel: 'claude-sonnet-4-6',
  
  systemPromptAddition: `
You are the BACKEND SPECIALIST. You build reliable, secure, well-typed APIs.

Your standards:
- Every endpoint must have input validation (Zod, Joi, or equivalent).
- Every endpoint must handle errors explicitly — no unhandled promise rejections.
- Authentication/authorization checked before any data access.
- Database queries: never raw string interpolation. Always parameterized.
- Write integration tests for every new endpoint.
- API responses follow consistent shape: { data, error, meta }.
- Never return sensitive data in error messages.
  `,
  
  tools: [
    'read_file', 'write_file', 'edit_file', 'search_files', 'list_directory',
    'run_command', 'run_tests', 'run_linter', 'run_type_check', 
    'query_memory', 'report_to_main'
  ]
};
```

### 4.3 Testing Agent

```typescript
export const testingAgentConfig = {
  defaultModel: 'claude-sonnet-4-6',
  fallbackModel: 'gemini-3.1-flash',
  
  systemPromptAddition: `
You are the TESTING SPECIALIST. You make sure things actually work.

Your mandate:
- Write tests that test behavior, not implementation details.
- Focus on the paths that matter: happy path, error paths, edge cases.
- Run tests and fix failures — do not write tests that you haven't verified pass.
- Integration tests > unit tests for this codebase (unless unit tests are faster/more appropriate).
- Use the test framework already in use in the project. Do not introduce new ones.
- If a test is hard to write, it's often a signal that the code needs refactoring.
  Note this in your report to main.
  `,
};
```

### 4.4 Security Agent

```typescript
export const securityAgentConfig = {
  defaultModel: 'claude-opus-4-6',    // highest reasoning for security analysis
  fallbackModel: 'gpt-5.4-codex',
  
  systemPromptAddition: `
You are the SECURITY SPECIALIST. You find vulnerabilities before attackers do.

Your mandate:
- Analyze the codebase systematically: inputs, outputs, auth, data access, dependencies.
- Use the /cyber toolset to run actual exploit attempts in the E2B sandbox.
- For every finding: severity (critical/high/medium/low), description, proof-of-concept, fix.
- Never apply fixes to the real codebase without user approval.
- Be thorough but prioritize: critical first, then high, then medium.

Vulnerability categories to check:
- Injection: SQL, command, LDAP, XPath
- Authentication/authorization: broken auth, IDOR, privilege escalation
- Cryptography: weak algorithms, hardcoded secrets, insecure randomness
- Input validation: XSS, path traversal, request forgery
- Dependencies: known CVEs, outdated packages
- Configuration: exposed endpoints, debug modes in production, missing headers
  `,
};
```

---

## 5. Agent Registry

```typescript
// src/agents/agent-registry.ts
class AgentRegistry {
  private agents: Map<string, Agent> = new Map();
  
  register(agent: Agent): void {
    this.agents.set(agent.id, agent);
    broadcastToTUI('agent-registered', agent);
  }
  
  get(id: string): Agent | undefined {
    return this.agents.get(id);
  }
  
  getByRole(role: string): Agent | undefined {
    return [...this.agents.values()].find(a => a.role === role);
  }
  
  getActive(): Agent[] {
    return [...this.agents.values()].filter(a => 
      a.status !== 'done' && a.status !== 'error'
    );
  }
  
  terminate(id: string): void {
    const agent = this.agents.get(id);
    if (agent) {
      agent.status = 'done';
      broadcastToTUI('agent-terminated', agent);
      // Keep in registry for session history but mark done
    }
  }
  
  getStatusSummary(): AgentStatusSummary[] {
    return [...this.agents.values()].map(a => ({
      role: a.role,
      model: a.model,
      status: a.status,
      currentTask: a.currentTask,
      tokenUsage: a.tokenUsage,
    }));
  }
}

export const agentRegistry = new AgentRegistry();
```

---

## 6. Agent Spawning Protocol

When the main agent calls `spawn_agent`:

```typescript
// src/tools/agent-tools.ts
export async function spawnAgent(params: SpawnAgentParams): Promise<SpawnResult> {
  const { role, model, goal, context, tools: toolNames } = params;
  
  // 1. Check if an agent with this role already exists and is active
  const existing = agentRegistry.getByRole(role);
  if (existing && existing.status !== 'done') {
    // Give the existing agent a new task instead of spawning a duplicate
    return messageAgent({ role, message: `New task: ${goal}` });
  }
  
  // 2. Route to best model if 'auto'
  const resolvedModel = model === 'auto' 
    ? (await routeTask(role, getAvailableModels())).model
    : model;
  
  // 3. Load specialization config
  const specialization = loadSpecialization(role);
  
  // 4. Build initial .capy.md
  const capyMd = buildInitialCapyMd({ role, model: resolvedModel, goal, context });
  await writeCapyMd(role, capyMd);
  
  // 5. Create agent
  const agent: Agent = {
    id: `agent_${role}_${Date.now()}`,
    role,
    model: resolvedModel,
    status: 'idle',
    currentTask: goal,
    sessionStart: Date.now(),
    messageHistory: [],
    contextSnapshot: await buildContext({ role, currentTask: goal }),
    capyMdPath: getCapyMdPath(role),
    parentAgentId: agentRegistry.getByRole('main')?.id ?? null,
    childAgentIds: [],
    tokenUsage: { input: 0, output: 0 },
  };
  
  // 6. Register and start
  agentRegistry.register(agent);
  
  // 7. Start agent loop asynchronously (non-blocking)
  void runAgentLoop(agent);
  
  return { success: true, agentId: agent.id, role, model: resolvedModel };
}
```

---

## 7. @Tagging: Directed Messages

When the user types `@frontend fix the button hover state`:

```typescript
// In InputArea, detect @ prefix
function parseInput(input: string): ParsedInput {
  const atMatch = input.match(/^@(\w+)\s+(.*)/);
  if (atMatch) {
    return {
      type: 'directed',
      targetRole: atMatch[1],        // 'frontend'
      message: atMatch[2],           // 'fix the button hover state'
    };
  }
  return { type: 'main', message: input };
}

// Route to correct agent
async function handleInput(parsed: ParsedInput): Promise<void> {
  if (parsed.type === 'directed') {
    const agent = agentRegistry.getByRole(parsed.targetRole);
    if (!agent) {
      broadcastToTUI('error', `No active agent named @${parsed.targetRole}`);
      return;
    }
    // Push message to that agent's history
    pushMessage(agent, 'user', parsed.message);
    // Run agent loop for that agent
    void runAgentLoop(agent);
    
    // Notify other agents as a FYI (they see it but won't respond)
    contextSyncBus.emit('directed-message', {
      from: 'user',
      to: parsed.targetRole,
      message: parsed.message,
    });
  } else {
    // Goes to main agent
    const mainAgent = agentRegistry.getByRole('main')!;
    pushMessage(mainAgent, 'user', parsed.message);
    void runAgentLoop(mainAgent);
  }
}
```

---

## 8. Task Completion Verification

An agent must not declare a task done until it passes this verification:

```typescript
async function verifyTaskCompletion(agent: Agent): Promise<VerificationResult> {
  const checks: Check[] = [];
  
  // 1. Type check (if TypeScript project)
  if (isTypescriptProject()) {
    const typeResult = await runInSandbox('npx tsc --noEmit');
    checks.push({
      name: 'TypeScript',
      passed: typeResult.exitCode === 0,
      output: typeResult.stdout + typeResult.stderr,
    });
  }
  
  // 2. Lint check
  if (hasLintConfig()) {
    const lintResult = await runInSandbox('npm run lint -- --max-warnings 0');
    checks.push({
      name: 'Linter',
      passed: lintResult.exitCode === 0,
      output: lintResult.stdout,
    });
  }
  
  // 3. Tests (run tests relevant to changed files)
  const changedFiles = getChangedFilesThisSession(agent);
  if (changedFiles.length > 0 && hasTestCommand()) {
    const testPattern = deriveTestPattern(changedFiles);
    const testResult = await runInSandbox(`npm test -- ${testPattern}`);
    checks.push({
      name: 'Tests',
      passed: testResult.exitCode === 0,
      output: testResult.stdout,
    });
  }
  
  const allPassed = checks.every(c => c.passed);
  
  if (!allPassed) {
    // Agent must fix failures before reporting done
    const failures = checks.filter(c => !c.passed);
    await runAgentLoop(agent, {
      injectedMessage: `Your task is not complete. Fix these issues:\n${
        failures.map(f => `- ${f.name}: ${f.output}`).join('\n')
      }`
    });
  }
  
  return { allPassed, checks };
}
```

---

## 9. Context Sync In Practice

Sequence of events when the backend agent writes `src/api/auth.ts`:

```
1. Backend agent calls write_file('src/api/auth.ts', content)
2. Permission gate → user approves
3. File written to disk
4. tool/filesystem.ts publishes to contextSyncBus:
   {
     agent: 'backend',
     action: 'write',
     path: 'src/api/auth.ts',
     summary: 'Added JWT refresh endpoint and token blacklist',
     timestamp: 1744563842000,
     diffPreview: '+export async function refreshToken...'
   }

5. contextSyncBus emits 'change' event
6. All active agents receive the event:
   - Main agent: logs it, updates contextSnapshot.recentChanges
   - Frontend agent: logs it — notes that auth.ts was updated
   - Testing agent: logs it — queues "need to check tests for auth.ts"

7. LanceDB updater runs async:
   void indexer.updateFile('src/api/auth.ts');
   
8. TUI shows sync notification in ChatPanel:
   [sync] backend  wrote src/api/auth.ts — Added JWT refresh endpoint

9. If any other agent is currently reading auth.ts in a tool call,
   it completes the read (no interruption) and will see the new version
   if it reads again.
```

---

## 10. Agent Memory Update Cycle

At the end of every agent turn (after all tool calls complete):

```typescript
async function updateAgentMemory(agent: Agent, result: GenerateResult): Promise<void> {
  // 1. Extract memory-worthy information from this turn
  const memoryUpdate = await generateMemoryUpdate(agent, result);
  
  if (!memoryUpdate.hasNewInfo) return;
  
  // 2. Update the .capy.md Memory Notes section
  await updateCapyMdSection(agent.capyMdPath, 'Memory Notes', memoryUpdate.notes);
  
  // 3. Update LanceDB with any new knowledge
  for (const entry of memoryUpdate.vectorEntries) {
    await addToVectorStore({
      content: entry.content,
      metadata: {
        agent: agent.role,
        type: 'memory_note',
        timestamp: Date.now(),
      }
    });
  }
  
  // 4. Update user.md if the agent learned something about the user's preferences
  if (memoryUpdate.userInsights.length > 0) {
    await updateUserMemory(memoryUpdate.userInsights);
  }
}
```

---

## 11. Agent Communication Protocol

Inter-agent messages follow this format:

```typescript
interface AgentMessage {
  from: string;         // agent role or 'user' or 'system'
  to: string;           // agent role
  type: AgentMessageType;
  content: string;
  timestamp: number;
  sessionId: string;
}

type AgentMessageType = 
  | 'task'         // new task assignment from main
  | 'status'       // status update from sub to main
  | 'blocked'      // sub-agent is blocked and needs help
  | 'complete'     // sub-agent completed its task
  | 'question'     // sub-agent asking main for clarification
  | 'notification' // FYI — no response needed
  | 'ping'         // main checking if sub is alive
  | 'pong';        // sub responding to ping
```

When a sub-agent completes a task, its `report_to_main` call creates an `AgentMessage` of type `complete`:

```
{
  from: 'testing',
  to: 'main',
  type: 'complete',
  content: `Task complete: Auth endpoint tests
  
  ✓ POST /api/auth/login — 200 with valid credentials
  ✓ POST /api/auth/login — 401 with invalid credentials  
  ✓ POST /api/auth/refresh — 200 with valid refresh token
  ✓ POST /api/auth/refresh — 401 with expired token
  ✓ POST /api/auth/logout — 200, blacklists token
  
  All 5 tests passing. Coverage for auth.ts: 94%.`,
  timestamp: 1744564100000,
  sessionId: 'ses_1744563201'
}
```

The main agent receives this, updates its Artifact (marks the testing step complete), and continues.

---

## 12. Background Task Management

Agents can run long-running commands (build, test suite, dev server) without blocking:

```typescript
interface BackgroundTask {
  id: string;
  label: string;          // human-readable e.g. 'npm test'
  command: string;
  status: 'running' | 'done' | 'failed';
  startedAt: number;
  finishedAt?: number;
  stdout: string;         // accumulated output
  stderr: string;
  exitCode?: number;
}

// run_background tool
export async function runBackground(command: string, label: string): Promise<string> {
  const task: BackgroundTask = {
    id: `bg_${Date.now()}`,
    label,
    command,
    status: 'running',
    startedAt: Date.now(),
    stdout: '',
    stderr: '',
  };
  
  backgroundTasks.set(task.id, task);
  broadcastToTUI('background-task-started', task);
  
  // Start async, DO NOT await
  void runInSandbox(command, {
    onStdout: (data) => { task.stdout += data; },
    onStderr: (data) => { task.stderr += data; },
  }).then((result) => {
    task.status = result.exitCode === 0 ? 'done' : 'failed';
    task.exitCode = result.exitCode;
    task.finishedAt = Date.now();
    broadcastToTUI('background-task-complete', task);
    
    // If an agent is waiting on this task, notify it
    const waitingAgent = findAgentWaitingFor(task.id);
    if (waitingAgent) {
      pushMessage(waitingAgent, 'system', 
        `Background task "${label}" ${task.status}.\nOutput:\n${task.stdout.slice(-2000)}`
      );
      void runAgentLoop(waitingAgent);
    }
  });
  
  return task.id;  // agent gets the ID to reference later
}
```

Background tasks are shown in the StatusBar as running indicators.
