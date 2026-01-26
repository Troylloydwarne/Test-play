# Partner Routing Engine

An intelligent opportunity analysis dashboard that uses AI-powered scoring to evaluate and route partner opportunities. Built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

- **Opportunity Analysis**: Input opportunity details and get AI-powered scoring and recommendations
- **Weighted Scoring System**: Evaluates opportunities across 5 key dimensions (ARR, Technical Complexity, Use Case Clarity, Growth Potential, Strategy Alignment)
- **Gap Detection**: Automatically identifies missing information that could affect analysis quality
- **Confidence Scoring**: Reflects data quality and completeness
- **History Tracking**: Save and review past analyses
- **Logic Documentation**: Transparent scoring methodology

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (for persistence features)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

### Supabase Setup

To enable persistence features, create the following table in your Supabase project:

```sql
CREATE TABLE opportunity_analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  opportunity_type TEXT NOT NULL,
  strategy_type TEXT NOT NULL,
  region TEXT,
  arr NUMERIC NOT NULL,
  arr_currency TEXT NOT NULL,
  technical_complexity TEXT NOT NULL,
  opportunity_url TEXT,
  use_case_clarity TEXT NOT NULL,
  growth_potential TEXT NOT NULL,
  strategic_context TEXT,
  recommendation TEXT NOT NULL,
  total_score INTEGER NOT NULL,
  confidence_score INTEGER NOT NULL,
  scoring_breakdown JSONB NOT NULL,
  reasoning_points JSONB NOT NULL,
  assumptions JSONB NOT NULL,
  gaps JSONB NOT NULL,
  can_proceed BOOLEAN NOT NULL,
  customer_account_name TEXT,
  estimated_close_date DATE,
  competitors TEXT[] DEFAULT '{}'
);

-- Enable Row Level Security
ALTER TABLE opportunity_analyses ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow all operations (adjust based on your auth needs)
CREATE POLICY "Allow all operations" ON opportunity_analyses
  FOR ALL USING (true);
```

Optionally, create an Edge Function for AI-generated summaries:

```typescript
// supabase/functions/generate-summary/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { analysisResult, opportunityInput } = await req.json()

  // Add your AI summary generation logic here
  // This could integrate with OpenAI, Anthropic, etc.

  return new Response(
    JSON.stringify({
      summary: "Your AI-generated summary",
      nextSteps: ["Step 1", "Step 2"]
    }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

## Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components (shadcn-style)
│   ├── OpportunityForm.tsx
│   ├── AnalysisResults.tsx
│   ├── LoadingSkeleton.tsx
│   ├── EmptyState.tsx
│   ├── LogicTab.tsx
│   └── HistoryTab.tsx
├── hooks/
│   └── use-toast.ts     # Toast notification hook
├── integrations/
│   └── supabase/
│       └── client.ts    # Supabase client configuration
├── lib/
│   ├── aiAnalysis.ts    # Scoring logic and analysis
│   └── utils.ts         # Utility functions
├── pages/
│   └── Index.tsx        # Main page component
├── types/
│   └── opportunity.ts   # TypeScript type definitions
├── App.tsx
├── main.tsx
└── index.css            # Tailwind styles and CSS variables
```

## Scoring Logic

The analysis engine evaluates opportunities using weighted scores:

| Category | Weight | Description |
|----------|--------|-------------|
| ARR Value | 25% | Deal size and resource allocation |
| Technical Complexity | 15% | Implementation difficulty |
| Use Case Clarity | 20% | Requirements definition quality |
| Growth Potential | 20% | Future expansion opportunity |
| Strategy Alignment | 20% | Match between opportunity and strategy |

### Recommendations

- **Approve** (70+): Meets routing criteria for partner engagement
- **Review** (45-69): Manual review recommended
- **Decline** (<45): Does not meet minimum criteria

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible UI primitives
- **Supabase** - Backend and database
- **Lucide React** - Icons

## License

MIT
