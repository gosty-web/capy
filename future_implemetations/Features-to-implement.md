This are features i would love to be implemented in capy to make it more like and better than openclaw. Dont start implmenting until i say so

Features Capy should copy from OpenClaw

These are the parts worth inheriting directly.

Core control plane
Single Capy Gateway
Typed RPC/WebSocket protocol
Session router
Unified event bus
Background task registry
Automation runtime
Health and heartbeat channels
Session model
main session
dm/channel sessions
group sessions
subagent sessions
scheduled sessions
webhook sessions

Each of these should have:

separate state
separate memory scope
separate sandbox policy
separate tool policy
separate cost/accounting metadata
Workspace file contract

OpenClaw’s file injection model is good. Capy should adopt a stricter version:

GOAL.md — current mission, success criteria, stop conditions
AGENT.md — operational rules
IDENTITY.md — role/persona
TOOLS.md — local tool conventions
USER.md — user preferences and profile
MEMORY.md — durable facts
HEARTBEAT.md — standing review cadence
PLAN.md — active execution plan
STATUS.md — current state snapshot
DECISIONS.md — important architectural decisions
RISKS.md — current blockers and failure risks

Your idea for GOAL.md is correct. It should become a first-class runtime primitive, not just a note file.

How GOAL.md should work in Capy

Do not make it passive text.

Make it executable state.

GOAL.md should contain:
mission statement
success definition
constraints
non-goals
current phase
acceptance tests
deadline or cadence
owner
escalation rules
kill conditions
done criteria
Capy runtime behavior around GOAL.md
load it at session start
summarize it into a structured internal goal object
keep a hash/version of it
detect drift between current actions and goal
warn when agent action is not goal-aligned
require goal update when task scope changes materially
checkpoint progress back against goal sections
auto-generate “goal completion evidence”

This matters because long-running agents fail mainly through goal drift, not raw intelligence failure.

Features Capy needs for long-running and technical tasks without breaking

This is the part that matters most.

1. Durable task state machine

Every substantial action should be a task with explicit states:

queued
planning
running
waiting
blocked
retrying
succeeded
failed
abandoned
cancelled

Without this, the harness only “looks” agentic.

2. Process supervision

Capy needs:

process registry
stdout/stderr streaming
restart policy
heartbeat/liveness detection
orphan cleanup
timeout classes
log retention
resumable process handles 3. Checkpointed execution

For long tasks, checkpoint:

current objective
files touched
commands run
outputs produced
partial artifacts
failures
next step

Then Capy can resume after crash, restart, model swap, or context compaction.

4. Plan/execute/review loop

Do not let the agent stay in one undifferentiated loop.

Use explicit phases:

scope
plan
execute
verify
reflect
commit/report
schedule next action if needed 5. Context pressure management

OpenClaw already exposes context inspection and compaction. Capy should go further:

token budget accounting per run
auto-summarize stale branches
preserve raw execution logs outside prompt
rehydrate only relevant slices
maintain “working set” vs “archive set” 6. Verification-first technical mode

For coding and infrastructure tasks:

run tests before claiming success
run linters/formatters
require evidence objects for success claims
compare expected vs actual outputs
mark unverifiable claims explicitly 7. Failure classification

Not just “tool failed.”

Use categories:

transient infra
permission/policy
dependency missing
bad assumption
invalid plan
model reasoning failure
external API failure
user constraint conflict

Then recovery can be targeted.

8. Retry policy with backoff and strategy shifts

Retries should not be blind.

same-step retry for transient issues
alternate tool/provider retry
narrower plan retry
escalate to subagent
switch to human-review-needed 9. Parallel subagents with strict contracts

Spawn subagents only when:

work is divisible
outputs are schema-bound
deadlines are isolated
sandbox/tool scopes differ

Each subagent should return:

result
evidence
files changed
unresolved issues
confidence
next recommended action 10. Evidence ledger

This is a big differentiator.

Every major step should write an internal evidence record:

source
timestamp
command
output hash
files changed
assertion supported

This sharply reduces hallucinated progress.

Features Capy should add to stay ahead of OpenClaw

This is where you should not merely copy.

1. Goal-aware runtime

OpenClaw has strong session and workspace structure. Capy should add goal-state as a control object.
That means:

goal drift detection
goal decomposition
progress scoring
automatic rollback when activity stops serving the goal 2. Execution graph, not just chat history

Store work as a DAG:

task nodes
file nodes
process nodes
decision nodes
artifact nodes
dependency edges

Then Capy can reason over work structurally, not just conversationally.

3. Workspace mission control

OpenClaw has operational surfaces. Capy should expose a cleaner engineering-first dashboard:

Goal
Current plan
Active processes
Tasks
Blockers
Memory
Evidence
Artifacts
Costs
Timeline
Delegations 4. Built-in recovery manager

When something breaks, Capy should:

detect the break
classify it
snapshot current state
propose recovery plans
auto-attempt the safest repair
reopen suspended tasks 5. Guarded autonomy levels

Give each workspace a policy mode:

Manual
Assisted
Semi-autonomous
Autonomous
Autonomous with spending/tool caps

This is cleaner than a vague “agent can do things.”

6. Typed output contracts everywhere

Any important tool or subagent response should conform to schemas.
This improves:

recoverability
orchestration
UI rendering
auditability
model switching 7. Provider failover and task-aware model routing

Capy should route by workload:

cheap planner
precise coder
long-context reviewer
fast summarizer
web research agent
verifier

Do not use one model for everything.

8. Memory tiers

Use at least four layers:

working memory
task memory
workspace durable memory
cross-workspace knowledge memory

OpenClaw has meaningful memory primitives. Capy should make them more operational and explicitly separated.

9. Self-audit mode

Before reporting completion, Capy should run:

contradiction check
missing-evidence check
policy breach check
goal satisfaction check
regression check 10. “Don’t break the repo” mode

For coding harness use, Capy needs:

branch isolation
patch previews
reversible edits
change windows
protected file rules
test gate before merge/commit
snapshot rollback

I. CORE ARCHITECTURE IMPROVEMENTS

1. Zero-Trust Mesh Gateway (vs OpenClaw's Centralized Gateway)
   Instead of OpenClaw's single WebSocket hub that creates a single point of failure and hijacking risk , implement a decentralized peer-to-peer mesh where:
   Each agent (main or sub) acts as both client and server
   Communications use Noise Protocol (QUIC-based) with perfect forward secrecy
   No persistent open ports; use NAT traversal with hole punching for remote access
   Capability tokens replace static API keys (short-lived, scoped, auto-rotating)

Holographic Memory Architecture (vs OpenClaw's Markdown Files)
OpenClaw uses static SOUL.md/MEMORY.md files that can grow unbounded . Implement:
Three-tier memory:
L1: Hot context (vector DB, last 10 turns)
L2: Working memory (structured JSON, current task state)
L3: Cold storage (compressed episodic summaries, auto-archived after 30 days)
Auto-compaction with semantic preservation: When context overflows, use a "memory distillation" sub-agent to compress conversations into facts without losing nuance
Memory Graph v2: Track not just file relationships but conceptual dependencies (e.g., "this decision depends on that ADR")

The "Conscience" Layer (Fixes "Going Rogue" & Mid-Task Forgetting)
OpenClaw agents forget goals or go off-track . Add a non-blocking validator agent:
Runs in parallel to main agent, checking every 3rd turn against original goal
Constraint Verification: Maintains a "Constitution" (hard rules that cannot be overridden by prompt injection)
Episodic Checkpoints: Every 10 turns, save state; if agent diverges >30% from goal vector, trigger "recalibration" (rewind to last checkpoint with summary)

II. SETUP & ONBOARDING FIXES (Addresses "Complex Setup" & "Don't Know What to Use For") 6. Guided Goal-Interview System (The "Capy Setup Wizard")
Instead of static config files, the agent interviews the user:
plain
Copy
Capy: "What do you want to build today? (App, automation, research, or just chat?)"
User: "I want to monitor my website and alert me if it goes down"
Capy: "Got it. I'll configure the @devops agent with HTTP monitoring skills.
Which channel for alerts? [Slack/Email/Discord]"
[Auto-downloads skill, configures webhook, creates monitoring artifact]
Auto-discovery: Scans user's installed apps (Chrome, VS Code, Docker) and suggests integrations
Progressive Disclosure: Starts simple, unlocks advanced features as user demonstrates competence 7. Skill Marketplace with Verified Publishers (Fixes Malicious Skills)
OpenClaw's ClawHub has unvetted code risks . Implement:
Reputation-based registry: Skills signed by developers, reputation score based on usage/audits
Sandboxed skill preview: Test skills in E2B environment before installing to host
Skill composition analyzer: Detects if a skill requests permissions beyond its stated purpose (e.g., "Markdown formatter" requesting shell access = red flag)

Semantic Prompt Injection Shield
OpenClaw is vulnerable to prompt injection . Implement:
Input canonicalization: All user/skills input is parsed into an intermediate representation (AST) before reaching the LLM
Markup delimiters: Use cryptographic separators (randomized tokens) between system/user/tool contexts; validate integrity before each turn
Adversarial testing sub-agent: Before executing suspicious commands, spawn a "red team" agent to attempt injection on the current context

IV. MULTI-AGENT & COORDINATION IMPROVEMENTS 14. Structured Agent Communication Protocol (SACP) (vs Session Tools)
OpenClaw's session tools are too free-form . Implement:
Message typing: Agents communicate via strongly-typed protobuf messages (Request, Response, Error, Handoff)
Dead letter queue: If sub-agent fails, message persists for retry or human inspection
Conversation visualization: Real-time graph of agent communication (like a sequence diagram) in TUI

Concrete Capy workspace contract

I would standardize each workspace like this:

/workspace
GOAL.md
AGENT.md
IDENTITY.md
USER.md
TOOLS.md
PLAN.md
STATUS.md
MEMORY.md
DECISIONS.md
RISKS.md
/memory/
daily/
durable/
task/
/tasks/
/artifacts/
/logs/
/evidence/
/checkpoints/
/skills/
