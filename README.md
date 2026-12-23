# Tutorial-Hub

Tutorial-Hub is an interactive engineering-learning platform focused on helping learners understand concepts, reason through problems, visualize system behavior, practice independently and build durable engineering skills.

The repository contains learning experiences for data structures and algorithms, interview preparation, programming languages, object-oriented design, databases, system design, full-stack architecture, DevOps/cloud and AI engineering. It also includes visual labs, a problem-solving studio, learner progress, interview sprints and community/collaboration features.

> **Learning principle:** Teach understanding, not memorization. Measure demonstrated capability, not content consumption.

## Start here

Select **New version** in the header to open the [Version 2 learning library](docs/VERSION_2_LIBRARY.md) in a fresh tab at `?version=2`. Browse six subjects, search the original collections, or open one of the 26 interactive studios. For a first programming lesson, choose **Guided study**. The original tab stays open. **Current app** loads the original home screen. You can also open **Start here** in the sidebar and choose a goal or follow the 24 lessons in order. Each lesson explains its prerequisites and includes a worked example, practice and a reading prompt. Try the five interactive labs and build a small checkout with Python and SQLite.

Each of the 26 existing studios has a **First exercise** with an explanation, a worked answer, a variation and a guided source. Open **First exercises** on the study page to try any of them.

Open **Pattern workshops** to study 28 patterns. Step through three examples per topic, compare approaches, switch between Python, Java and JavaScript, then test boundary cases and debug a mistake. In **Master**, choose **Start scored practice** for a result prediction and a reasoning check. Each topic has six input variants. Scores and review dates stay separate from formal exam credit.

Open **Python practice** on the guided study page to select an interview topic, trace a worked solution and download the example. All 293 questions have practice versions across 22 topics. Enter a predicted Python result and press **Check output** to compare locally.

See the [beginner study guide](docs/BEGINNER_STUDY.md) for the six learning paths, project checks, correction log and remaining review work.

## Learning areas

| Area | Examples |
|---|---|
| DSA and problem solving | Algorithm roadmaps, pattern tracks, interview problem banks, recursion and DP labs |
| Programming languages | Java/Python tutorials, collections, OOP, concurrency and runtime learning |
| Software design | SOLID, object-oriented design, design patterns and system design |
| Databases | SQL practice, query pipeline, indexes, transactions, deadlocks, recovery and vector search |
| Full stack | Framework/runtime internals, storage, architecture and polyglot code labs |
| DevOps and cloud | Cloud tutorials, CI/CD, Docker/Kubernetes and infrastructure learning |
| AI engineering | ML foundations, deep learning, LLMs, RAG, agents and MCP |
| Learning support | Visualizers, guided problem solving, revision, mastery review and interview sprints |

The exact completeness and verification state of each topic is tracked separately. A roadmap, question inventory or lesson blueprint must not be interpreted as a fully authored and technically verified lesson.

## Technology

- React 19, TypeScript and Vite.
- Express and TypeScript application server.
- Supabase Auth integration.
- MongoDB and Mongoose persistence.
- Zustand state management.
- Mermaid and React Flow-based diagrams/visual learning.
- Vitest is not assumed; the repository's current tests use Node's test runner with `tsx`.

## Repository layout

```text
src/
  App.tsx                 Application shell and view navigation
  auth/                   Authentication context and gates
  components/             Studios, labs, visualizers and shared UI
  core/                   Core learning, intelligence and problem-solving logic
  data/                   Canonical curriculum and problem data
  engine/                 Deterministic execution and analysis engines
  features/               Feature-oriented academies, library and games
  hooks/                  Reusable application hooks
  lib/                    API and client utilities
  shared/                 Shared frontend UI primitives
  shell/                  Shell layout, navigation and micro-frontends
  store/                  Zustand state stores
  types/                  Shared TypeScript domain types
  utils/                  Algorithm, search, SQL and diagram helpers
server/
  data/                   Server-side seed/check fixtures
  middleware/             Auth and request middleware
  models/                 Mongoose models
  modules/                Domain modules such as content authoring
  routes/                 Express API route modules
  seed/ and db/           Canonical seed and bootstrap logic
  services/               Server-side services
  ws/                     Pair-programming WebSocket server
shared/                   Cross-client/server contracts and helpers
content/verified/         245 Python + Java verified problem directories
scripts/                  Audit, export, ledger and verifier scripts
public/                   Static assets and reference archives
infra/                    Deployment and container scaffolding
tests/
  content-authoring/      Content, learning runtime and security tests
  deployment/             Deployment scaffold checks
  dsa/                    Verified DSA batch and inventory tests
  game-coach/             Browser game-coach test fixture
  learning-engine/        Learning engine contract tests
  pattern-forge/          Pattern Forge store tests
  ai-academy-*.test.mjs   AI Academy lab and curriculum tests
docs/                     Architecture, curriculum, audits and standards
server.ts                 Express + Vite server entry point
render.yaml               Render deployment blueprint
```

See:
- [Core Array Patterns & Boyer-Moore Reference (Java)](docs/CORE_ARRAY_PATTERNS_AND_BOYER_MOORE.md) — clue-to-pattern table, Boyer-Moore voting (`n/2`, `n/3`), string search contrast, 10 Java array templates, and 12 LeetCode practice problems.
- [Self-Learning RAG Engineering Pathway](docs/SELF_LEARNING_RAG_ENGINEERING_PATHWAY.md) — a progressive, hands-on curriculum for building and operating a local-first reflection/consolidation RAG system.
- [Repository feature inventory](docs/REPOSITORY_FEATURE_INVENTORY_AND_GAP_REGISTER.md)
- [Perfect learning platform standard](docs/PERFECT_LEARNING_PLATFORM_STANDARD.md)
- [Master learning roadmap](docs/TUTORIAL_HUB_MASTER_LEARNING_ROADMAP.md)

## Prerequisites

- Node.js 22 (matches the repository CI workflow).
- npm (CI currently uses `npm install`; `bun.lock` is present but Bun is not required by the documented CI).
- A MongoDB database for persistent learner state and catalog features.
- A Supabase project for authentication.
- Java 21 and Python 3.12 are used by the CI environment for language-specific verification.

## Local setup

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`.
4. Configure the existing Supabase and MongoDB values. Keep server secrets out of `VITE_*` variables and never commit real credentials.
5. Start the application:
   ```bash
   npm run dev
   ```
6. Open the local URL printed by Vite/Express (the server defaults to port 3000).

The application server attempts to connect to MongoDB and runs the existing catalog/content seeders during startup. For a meaningful persistent learner experience, configure the same intended Supabase project on frontend/backend and a working MongoDB connection.

## Environment configuration

Use `.env.example` as the authoritative variable list. Important groups:

- Supabase frontend configuration: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- Server-side Supabase verification: `SUPABASE_URL` and the server-only key configuration described in `.env.example`.
- MongoDB: `MONGODB_URI`.
- Optional authoring controls: `CONTENT_AUTHOR_USER_IDS`, `CONTENT_AI_PROVIDER`, `CONTENT_AI_API_KEY`, `CONTENT_AI_BASE_URL`, `CONTENT_AI_MODEL`.
- Content bootstrap flags: `ENABLE_DB_CONTENT_PUSH_ON_STARTUP`, `ENABLE_DB_CONTENT_PULL`, `VITE_ENABLE_DB_CONTENT_PULL`.
- Problem catalog administration: `PROBLEM_CATALOG_ADMIN_TOKEN`.

Do not paste secrets into issues, PRs, source files or client-side variables. Leave optional AI generation unconfigured unless the feature is explicitly needed and approved. Learner code execution is intentionally disabled on Render Free in `server/services/codeExecution.service.ts`; do not enable unsafe execution as a workaround.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the server and Vite middleware for local development |
| `npm start` | Start the production server (`NODE_ENV=production tsx server.ts`) |
| `npm run build` | Build the frontend with Vite |
| `npm run preview` | Preview the built frontend |
| `npm run lint` | TypeScript check (`tsc --noEmit`) |
| `npm run test:dsa:arrays:01` | Run verified DSA arrays batch 01 tests |
| `npm run test:content-authoring` | Run content-authoring and learning-runtime tests |
| `npm run audit:library -- --details` | List Version 2 collections and item URLs |
| `npm run audit:solutions` | Execute JS solution records in `src/data/` against their test cases |
| `npm run audit:advanced` | Verify Python algorithms in `docs/ADVANCED_ALGORITHMS_GUIDE.md` |
| `npm run audit:probabilistic` | Verify Python structures in `docs/PROBABILISTIC_DATA_STRUCTURES_GUIDE.md` |
| `npm run audit:verified` | Verify Python and Java implementations in `content/verified/` |
| `npm run export:library` | Build the offline library, workbook and source PDFs in `build/library/` |
| `npm run export:study` | Generate a script-free offline workbook at `build/Tutorial-Hub-workbook.html` |
| `npm run audit:study-links` | Check reading URLs and section anchors over HTTPS using curl |
| `npm run test:study-browser` | Run the Chromium accessibility and workflow checks with the [study test setup](docs/BEGINNER_STUDY.md#repeatable-integration-checks) |
| `npm run audit:study` | Reconcile the learning ledger and report study coverage without changing files |
| `npm run audit:learning-surfaces` | Validate all typed TopView IDs and referenced registry paths |
| `npm run test:dsa:handwritten` | Validate source-aligned handwritten-notes DSA modules |
| `npm run test:dsa:inventory` | Verify the 293-question inventory, unique topic IDs/slugs and honest blueprint evidence states |

CI (see `.github/workflows/ci.yml`) runs type-check, production build, content-authoring and security tests, DSA inventory/batch/handwritten/completeness tests, AI Academy and learning-engine suites, content/surface/study audits, Agentic RAG scaffold syntax validation, and a dedicated `study-checks` job with MongoDB 8.0 and Chromium workflow tests. Passing CI does not prove that every curriculum entry or visualizer is fully verified.

## API overview

The server exposes route groups for authentication, user state, profile, community, learning progress, AI Academy progress, code-execution boundary, cognitive practice, problems, interview problems, content authoring, cached problem lookup, content bootstrap, solver, system design and interview sprints.

The health endpoint is `GET /api/health`. It reports application/database readiness and the pair-programming WebSocket path. In production, database readiness affects the health response.

## Private profile archives

Open **Profile → My files** to upload, refresh, download or permanently delete archives. Each signed-in user has ten slots of up to 12 MiB each. Use ZIP or uncompressed TAR for any file types. Duplicate names are allowed and each upload gets its own ID.

The existing Supabase login and `MONGODB_URI` are required. The server keeps archive bytes and metadata in MongoDB's `profilearchives` collection. No temporary or public storage fallback is used. Allow 12 MiB request bodies at your reverse proxy. The server checks container markers without unpacking or virus scanning the contents.

The authenticated `/api/profile/files` endpoint lists metadata on `GET` and accepts a raw `application/octet-stream` body on `POST` with a percent-encoded `X-Archive-Name` header. Use `GET` or `DELETE` on `/api/profile/files/{id}` for a single file.

## Safety and product boundaries

- Existing authentication and authorization are required for protected learner and authoring operations.
- Generated lesson content is not automatically technically verified.
- Keep authoritative assessment answers and grading on the server.
- Do not execute learner code in an unisolated application process or browser `eval`.
- The code execution route must remain within the explicitly documented safe/disabled boundary.
- Do not introduce paid providers, workers, hosting or infrastructure without explicit approval.
- Do not deploy or merge to `main` without the repository owner's approval.

## Contributing

1. Open an issue or describe the gap with the affected canonical topic/surface ID.
2. Check the canonical registry and existing data before adding a duplicate.
3. Preserve existing lesson IDs, saved progress and published links.
4. Add or update tests for the changed behavior and content contracts.
5. Run the relevant local checks and report exactly what was run.
6. Keep inventory, blueprint, authored, verified and published states distinct.
7. Use a review branch and submit a focused pull request with evidence, risks and known limitations.

A complete topic should meet the [Perfect Learning Platform Standard](docs/PERFECT_LEARNING_PLATFORM_STANDARD.md), with per-topic sign-off evidence. See the [repository inventory and gap register](docs/REPOSITORY_FEATURE_INVENTORY_AND_GAP_REGISTER.md) before expanding a domain.

## License

No license file was present in the inspected baseline. Until the repository owner selects and adds a license, do not assume that the code or learning content is open for reuse, redistribution or commercial use.
