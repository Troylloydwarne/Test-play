# CLAUDE.md

This file provides guidance for AI assistants working with this codebase.

## Project Overview

**Partner Decision Tree** — an AI-powered opportunity analysis dashboard built with React, TypeScript, and Supabase. It evaluates and routes partner opportunities using weighted scoring across five dimensions (ARR, Technical Complexity, Use Case Clarity, Growth Potential, Strategy Alignment) and generates AI-powered strategic summaries via Anthropic's Claude API.

## Tech Stack

- **Language:** TypeScript (strict mode)
- **Framework:** React 18 with Vite 6
- **Styling:** Tailwind CSS 3.4 with CSS custom properties for theming
- **UI Components:** Radix UI primitives with shadcn/ui pattern (CVA + clsx + tailwind-merge)
- **Database:** Supabase (PostgreSQL with Row-Level Security)
- **AI Integration:** Anthropic Claude API via Supabase Edge Functions (Deno)
- **Icons:** lucide-react

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (localhost:5173) |
| `npm run build` | Type-check (`tsc -b`) then production build (`vite build`) |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build locally |

There is no test framework configured. No unit or integration tests exist.

## Project Structure

```
src/
├── App.tsx                    # Root component
├── main.tsx                   # Entry point (React StrictMode)
├── index.css                  # Global styles and Tailwind directives
├── components/
│   ├── OpportunityForm.tsx    # Main input form for opportunity data
│   ├── AnalysisResults.tsx    # Displays scoring and recommendations
│   ├── EmptyState.tsx         # Placeholder when no analysis exists
│   ├── HistoryTab.tsx         # Past analysis history view
│   ├── LoadingSkeleton.tsx    # Loading state placeholder
│   ├── LogicTab.tsx           # Scoring logic explanation view
│   └── ui/                   # Reusable UI primitives (shadcn pattern)
├── hooks/
│   └── use-toast.ts           # Toast notification hook
├── integrations/
│   └── supabase/client.ts     # Supabase client initialization
├── lib/
│   ├── aiAnalysis.ts          # Core scoring and AI analysis logic
│   └── utils.ts               # cn() utility for Tailwind class merging
├── pages/
│   └── Index.tsx              # Main page component
└── types/
    └── opportunity.ts         # TypeScript type definitions
api/                           # API folder (reserved for future use)
supabase/
└── functions/
    └── generate-summary/
        └── index.ts           # Deno Edge Function for Claude AI summaries
```

## Architecture & Key Patterns

### Scoring System
The core logic lives in `src/lib/aiAnalysis.ts`. Five dimensions are scored independently and combined with weights that sum to 1.0:
- ARR (0.25), Technical Complexity (0.20), Use Case Clarity (0.20), Growth Potential (0.15), Strategy Alignment (0.20)

Recommendation thresholds: **70+** = Approve, **45-69** = Review, **<45** = Decline.

### Component Patterns
- Functional components with React hooks (useState, useEffect)
- Local component state only (no Redux or global state management)
- Props interfaces defined per-component
- UI primitives in `components/ui/` follow shadcn/ui conventions with CVA for variants

### Styling Conventions
- Use `cn()` from `src/lib/utils.ts` for conditional Tailwind classes
- CSS custom properties (HSL-based) defined in `index.css` for theming
- Semantic color tokens: `--background`, `--foreground`, `--primary`, `--destructive`, `--success`, `--warning`
- Dark mode supported via class selector

### Environment Variables
Required (see `.env.example`):
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anonymous key
- `ANTHROPIC_API_KEY` — Set in Supabase Edge Function secrets (not in frontend)

## Code Conventions

- **Files:** Component files use PascalCase (`OpportunityForm.tsx`); utility/hook files use kebab-case (`use-toast.ts`)
- **Components:** PascalCase (`AnalysisResults`)
- **Functions/variables:** camelCase (`analyzeOpportunity`, `scoreARR`)
- **Constants:** UPPER_SNAKE_CASE (`SCORING_WEIGHTS`, `CONTEXT_SIGNALS`)
- **Types/Interfaces:** PascalCase (`OpportunityInput`, `AnalysisResult`)
- **Union types for enums:** String literal unions (`'approve' | 'review' | 'decline'`)
- **Path aliases:** `@/*` maps to `./src/*` (configured in tsconfig.json and vite.config.ts)

## TypeScript Configuration

Strict mode is enabled with additional checks:
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `noFallthroughCasesInSwitch: true`
- Target: ES2020, Module: ESNext, JSX: react-jsx

## Git Conventions

- Commit messages use imperative mood: "Add feature", "Fix bug"
- Feature branches follow pattern: `claude/<feature-name>-<id>`
- PR-based workflow with merge commits
