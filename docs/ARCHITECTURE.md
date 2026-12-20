# PatternForge Architecture

PatternForge is structured as a **monorepo-ready micro-frontend (MFE) shell** running inside a single Vite + Express runtime (`tsx server.ts` on port `3000`). Workspace path aliases let modules move cleanly into separate packages later without rewriting imports.

## Workspace Aliases & Boundaries

| Alias | Directory | Responsibility |
| --- | --- | --- |
| `@shell/*` | `src/shell/*` | App shell, navigation manifests, lazy MFE registry, responsive chrome, mobile bottom nav, DB state sync hook, overlay host. |
| `@design-system/*` | `src/components/ui/*` | Reusable primitive UI controls and visual tokens. |
| `@hoc/*` | `src/components/hoc/*` | Higher-order components (`withLazyStudio` with promise-cached `.preload()` hover/focus prefetching, error boundaries). |
| `@core/*` | `src/core/*` | Pure domain engines (zero-LLM intelligence engine, algorithmic utilities) decoupled from React. |
| `@mfe/*` | `src/features/*` | Self-contained feature studios (DSA Games, System Design, etc.) loaded on demand as separate chunks. |
| `@shared/*` | `src/components/shared/*` | Cross-studio widgets (`GlobalFixedSearch`, study bridges, modals). |

## Micro-Frontend Registry & Code Splitting

- `src/shell/microFrontends.ts` declares all lazy micro-frontends via `withLazyStudio`, a `PRIMARY_NAV_MANIFEST`, and `prefetchMicroFrontend(view)` triggered on sidebar hover/focus.
- `src/shell/WorkspaceOverlays.tsx` mounts modals and drawers strictly when open so they stay out of the initial boot path.
- `src/auth/AuthGate.tsx` lazy-loads `App`, `DsaGamesStudio`, and `IntelligentEngineStudio` behind `StandaloneShell` so unauthenticated and arcade entry routes download minimal JS.
- `vite.config.ts` splits vendor libraries (`vendor-react`, `vendor-icons`, `vendor-state`, `vendor-dnd`, `vendor-flow`, `vendor-motion`, `vendor-auth`) and large curriculum data bundles (`data-registry`, `data-dsa-lessons`, `data-algorithms`, `data-system-design`).
- `src/data/canonicalDataRegistry.ts` retains all exports required by server seeding/bootstrap routes and content-authoring tests.

## Algorithm Upgrades

- `levenshteinDistance(a, b, maxDist?)` in `src/utils/ngramEngine.ts` uses a rolling `Uint16Array` buffer (`O(min(m, n))` space), shorter-string swap, common prefix/suffix trimming, and optional `maxDist` early-exit pruning.
- `HybridGlobalSearchIndex` in `src/utils/globalSearchEngine.ts` precomputes token/stem `Set` indexes (`O(1)` lookup) and forwards edit-distance budgets into `levenshteinDistance`.

## Mobile & Native App Readiness

- `public/manifest.webmanifest` and `index.html` meta tags (`viewport-fit=cover`, `theme-color`, Apple web app tags) enable standalone PWA installation.
- `src/index.css` provides `.pt-safe`, `.pb-safe`, and `.touch-target` (`44px × 44px`).
- `src/shell/MobileBottomNav.tsx` renders a thumb-zone bottom tab bar on `< lg`, while `GlobalFixedSearch` hides its desktop floating pill on `< lg` to prevent overlap.
- Because client code communicates only through `/api/*` and has zero Node-only browser imports, the built `dist/` bundle can be wrapped directly with Capacitor (iOS/Android) using the existing manifest and safe-area layout.
