# english-course

Interactive material to practice English, made for Spanish-speaking adults.

**Live at https://english.jonattan.dev**: open to everyone, no sign-up.

## What you can do

Short activities you play in the browser, on a phone or a computer, with instant
feedback on every answer. Each activity states its CEFR level, its learning objectives
and who it is for.

Available now, an art unit at level A2:

| Activity | What you practice |
|---|---|
| Museum or Murals? | Reading comprehension and art vocabulary, with a short original text |
| Comparing art | Comparatives and superlatives (*brighter*, *more colorful*, *the most famous*) |

Coming next: teaching material before practice (vocabulary, worked examples and guided
writing), a story-driven game and an asynchronous leaderboard.

## How it is built

- **Reviewed before publishing.** A team of AI agents (Claude Code) designs each
  activity, and two independent reviewers check it before it ships: one for language
  and pedagogy, one for functionality and accessibility. The author never approves
  its own work, and the project owner approves the scope and the final result.
- **No AI at runtime.** Content is generated and reviewed during development. The
  live app serves static, pre-reviewed pages and makes no AI calls
  ([ADR-0001](docs/adr/0001-contenido-pregenerado.md)).
- **Original content.** Third-party source material is used only as a reference and
  never committed; texts and exercises are written from scratch.
- **Accessible.** Usable with a keyboard and at 360 px, WCAG AA contrast, meaning
  never conveyed by color alone, reduced motion respected, and fonts served by the
  site itself, with no third-party scripts, fonts or trackers.
- **Stack.** Next.js 16 (App Router), React 19, TypeScript, Zod and Vitest, deployed on
  Vercel: every merge to `main` publishes.

## Run it locally

Requires Node 26.x and npm.

```bash
npm ci
npm run dev    # http://localhost:3000
npm run gate   # dependency allowlist, no-AI guardrail, content schema, lint, typecheck, tests and build
```

CI runs the same `npm run gate` on every pull request.

## Project documents

The project documentation is written in Spanish.

| Document | Purpose |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Entry point: summary, hard limits and links |
| [`PRODUCT.md`](PRODUCT.md) | Why it exists, who it is for, what it is not |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Stack, boundaries and verification |
| [`EXECUTION-PLAN.md`](EXECUTION-PLAN.md) | Feature status with evidence, open decisions and roadmap |
| [`AGENTS.md`](AGENTS.md) | The agent team (makers and checkers) and the per-feature flow |
| [`docs/adr/`](docs/adr/) | Architecture decision records |
