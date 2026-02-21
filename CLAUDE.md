# CLAUDE.md — Partner Decision Tree

This file provides a comprehensive guide for AI assistants working in this codebase. Read it fully before making changes.

---

## Project Overview

**Partner Decision Tree** is an AI-powered partner opportunity analysis dashboard. Users input opportunity details through a form; the app runs a weighted scoring algorithm client-side and optionally calls a Claude AI backend endpoint to produce an executive summary and actionable next steps. Results can be persisted to a Supabase PostgreSQL database.

**Stack:**
- Frontend: React 18 + TypeScript + Vite 6
- Styling: Tailwind CSS 3 + Radix UI primitives (shadcn pattern)
- Backend API: Vercel serverless function (`/api/generate-summary.ts`)
- Database: Supabase (PostgreSQL)
- AI: Claude API (`claude-3-haiku-20240307`) via direct Anthropic REST calls
- Deployment target: Vercel (frontend + API) + Supabase (database + edge functions)

---

## Repository Structure

```
/
├── api/
│   └── generate-summary.ts        # Vercel serverless function — calls Anthropic API
├── src/
│   ├── components/
│   │   ├── ui/                    # Radix-based reusable primitives (DO NOT modify casually)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── select.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── toaster.tsx
│   │   │   └── tooltip.tsx
│   │   ├── OpportunityForm.tsx    # Primary input form (591 lines)
│   │   ├── AnalysisResults.tsx    # Results display (352 lines)
│   │   ├── LoadingSkeleton.tsx    # Skeleton screen during analysis
│   │   ├── EmptyState.tsx         # Initial empty state
│   │   ├── LogicTab.tsx           # Scoring methodology documentation UI
│   │   └── HistoryTab.tsx         # Historical analyses from Supabase
│   ├── hooks/
│   │   └── use-toast.ts           # Toast state management hook
│   ├── integrations/
│   │   └── supabase/
│   │       └── client.ts          # Supabase client + Database TypeScript types
│   ├── lib/
│   │   ├── aiAnalysis.ts          # Core scoring engine + AI summary fetcher
│   │   └── utils.ts               # cn(), formatCurrency(), formatDate(), color helpers
│   ├── pages/
│   │   └── Index.tsx              # Main page: layout, tabs, history, save logic
│   ├── types/
│   │   └── opportunity.ts         # All shared TypeScript types and interfaces
│   ├── App.tsx                    # Root component
│   ├── main.tsx                   # React entry point
│   ├── index.css                  # Tailwind directives + CSS custom properties
│   └── vite-env.d.ts
├── supabase/
│   └── functions/
│       └── generate-summary/
│           └── index.ts           # Deno-based Supabase Edge Function (alternative to Vercel)
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── .env.example
└── README.md
```

---

## Development Commands

```bash
npm run dev       # Start Vite dev server on http://localhost:5173
npm run build     # Type-check (tsc -b) then bundle with Vite → dist/
npm run lint      # ESLint with typescript-eslint rules
npm run preview   # Preview production build locally
```

**No test framework is configured.** There are no `.spec.ts` or `.test.ts` files and no testing dependencies. Quality is enforced via TypeScript strict mode and ESLint.

---

## Environment Variables

Copy `.env.example` to `.env` and populate:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

The Vercel serverless function requires a server-side secret (set in Vercel dashboard, **not** prefixed with `VITE_`):

```env
ANTHROPIC_API_KEY=sk-ant-...
```

`VITE_`-prefixed variables are bundled into the client build by Vite. Never expose `ANTHROPIC_API_KEY` to the client.

---

## Architecture and Data Flow

### Analysis Pipeline

1. User fills `OpportunityForm` and submits.
2. `Index.tsx` calls `analyzeOpportunity(input)` from `src/lib/aiAnalysis.ts`.
3. `aiAnalysis.ts` runs the scoring engine synchronously:
   - Scores 5 weighted dimensions (see Scoring section below).
   - Analyzes optional `strategicContext` text for keyword signals.
   - Identifies data gaps; calculates confidence.
   - Determines recommendation: `approve | review | decline`.
4. `aiAnalysis.ts` then calls `fetchAISummary()` which POSTs to `/api/generate-summary`.
5. The Vercel function builds a structured prompt and calls the Anthropic REST API (`claude-3-haiku-20240307`).
6. Parsed `summary` and `nextSteps[]` are merged into the result.
7. `Index.tsx` renders `AnalysisResults` with the complete result.
8. User can save the result; `Index.tsx` inserts a row into Supabase `opportunity_analyses`.

### Scoring Engine (`src/lib/aiAnalysis.ts`)

| Dimension | Weight | Key Logic |
|---|---|---|
| ARR Value | 25% | Tier bands: ≥$500k=100, ≥$100k=80, ≥$50k=60, ≥$10k=40, else=20 |
| Technical Complexity | 15% | low=90, medium=70, high=50, very_high=30 |
| Use Case Clarity | 20% | very_clear=100, clear=80, partial=50, unclear=20 |
| Growth Potential | 20% | exceptional=100, high=80, moderate=55, limited=25 |
| Strategy Alignment | 20% | Matrix lookup: `opportunityType` × `strategyType` → 20–100 |

The weighted base score is then adjusted by a `scoreModifier` (range roughly −20 to +20) derived from keyword analysis of the free-text `strategicContext` field.

**Recommendation thresholds:**
- `approve`: totalScore ≥ 70
- `review`: 45 ≤ totalScore < 70
- `decline`: totalScore < 45

**Confidence** starts at 100 and is decremented 8 points per data gap, with additional penalties for unclear use cases and missing strategic context (floor: 30).

### Vercel API Function (`api/generate-summary.ts`)

- Accepts `POST /api/generate-summary` with `{ input: OpportunityInput, analysis: AnalysisResult }`.
- Calls Anthropic REST API directly (no SDK, raw `fetch`).
- Model: `claude-3-haiku-20240307`, max_tokens: 1024.
- Parses response for `SUMMARY:` and `NEXT STEPS:` sections.
- Graceful: if the call fails, the frontend proceeds without AI text (non-blocking).

### Database (`integrations/supabase/client.ts`)

Single table: `opportunity_analyses`. See `src/types/opportunity.ts` → `SavedAnalysis` for the full schema. Array fields (`scoring_breakdown`, `reasoning_points`, `assumptions`, `gaps`) are stored as JSON strings; `competitors` is a native PostgreSQL array.

---

## TypeScript Types (`src/types/opportunity.ts`)

All domain types live here. Key interfaces:

- `OpportunityInput` — form data sent to the scoring engine and API.
- `AnalysisResult` — full output of `analyzeOpportunity()`.
- `ScoringBreakdown` — per-dimension score details.
- `ContextInsights` — structured output of NLP keyword analysis.
- `SavedAnalysis` — database row shape (snake_case, mirrors Supabase).

Union types are used for all enum-like fields (e.g., `OpportunityType`, `Region`, `Currency`). Do not use `enum` — keep the union type pattern consistent.

---

## Code Conventions

### Naming
- **Components:** PascalCase (`OpportunityForm`, `AnalysisResults`)
- **Functions/variables:** camelCase (`analyzeOpportunity`, `scoreARR`)
- **Constants:** UPPER_SNAKE_CASE (`SCORING_WEIGHTS`, `CONTEXT_SIGNALS`)
- **Types/Interfaces:** PascalCase (`OpportunityInput`, `AnalysisResult`)
- **Files:** PascalCase for components, camelCase for utilities/hooks

### Components
- Functional components only; use React hooks.
- Props must be typed inline or via a named interface in the same file.
- UI primitives in `src/components/ui/` wrap Radix UI — they are accessibility-correct and should not need modification for most changes.
- Use `cn()` from `src/lib/utils.ts` for conditional class merging (combines `clsx` + `tailwind-merge`).

### State Management
- Local state: `useState`, `useEffect`, `useCallback` — no global store.
- Database: Supabase client from `src/integrations/supabase/client.ts`.
- Toasts: `useToast` hook from `src/hooks/use-toast.ts`.

### Styling
- Tailwind utility-first. Avoid inline `style` props.
- CSS custom properties (HSL-based) are defined in `src/index.css` and referenced as Tailwind tokens (`bg-primary`, `text-destructive`, etc.).
- Dark mode is class-based. The `.bento-card` class provides the card surface style.
- Custom animations come from `tailwindcss-animate`.

### TypeScript
- Strict mode is enabled. All strict checks are on (`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`).
- Prefer `interface` for object shapes, union types for discriminated values.
- Path alias `@/` maps to `src/` — use it for all internal imports.

### Error Handling
- Async functions use `try/catch`. Failures surface via toast notifications.
- The AI summary call is fire-and-forget from the user's perspective — always code it as optional.
- Log errors to `console.error` / `console.warn` for debugging; do not swallow silently.

---

## Key Files to Understand First

When working on a feature, read these files before making changes:

1. `src/types/opportunity.ts` — start here; every data structure is defined.
2. `src/lib/aiAnalysis.ts` — the scoring engine; changes here affect all results.
3. `src/pages/Index.tsx` — orchestrates form → analysis → save; coordinates all child components.
4. `api/generate-summary.ts` — the only server-side code; handles AI call.
5. `src/components/OpportunityForm.tsx` — form structure and field definitions.
6. `src/components/AnalysisResults.tsx` — result rendering logic.

---

## Adding New Scoring Dimensions

1. Add the new field to `OpportunityInput` in `src/types/opportunity.ts`.
2. Add the field to `OpportunityForm.tsx` with appropriate Radix UI control and tooltip.
3. Write a `scoreXxx()` function in `src/lib/aiAnalysis.ts` following the existing pattern (returns `{ score, maxScore, reasoning }`).
4. Add a weight to `SCORING_WEIGHTS` (ensure weights still sum to 1.0).
5. Append an entry to `scoringBreakdown` in `analyzeOpportunity()`.
6. Update `api/generate-summary.ts` if the new field should appear in the Claude prompt.
7. Update the `SavedAnalysis` interface and Supabase table schema if persisting.
8. Update `LogicTab.tsx` to document the new scoring tier for users.

---

## Supabase Setup

The `opportunity_analyses` table must exist before saves work. Required columns match `SavedAnalysis` in `src/types/opportunity.ts`. Refer to `README.md` for the full SQL schema.

Supabase Edge Functions in `supabase/functions/generate-summary/index.ts` are a Deno alternative to the Vercel API function and must be kept in sync if used.

---

## Deployment Notes

- Frontend + API deploy together on **Vercel** via the `api/` directory convention.
- Set `ANTHROPIC_API_KEY` in Vercel environment variables (Production + Preview).
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel environment variables (they are embedded at build time).
- There is no CI/CD pipeline configured. Deployments are triggered by Vercel's git integration on push to `main`.

---

## What Not To Do

- Do not add a global state library (Redux, Zustand) without strong justification — local state is sufficient for current scope.
- Do not expose `ANTHROPIC_API_KEY` in client-side code or `VITE_`-prefixed variables.
- Do not use TypeScript `enum` — the codebase uses union string types throughout.
- Do not modify `src/components/ui/` primitives for feature work — compose them instead.
- Do not add test infrastructure silently — if tests are needed, discuss approach first.
- Do not change `SCORING_WEIGHTS` without verifying they still sum to 1.0 and updating `LogicTab.tsx`.
