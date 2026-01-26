export type OpportunityType =
  | 'new_business'
  | 'expansion'
  | 'renewal'
  | 'migration';

export type StrategyType =
  | 'land'
  | 'expand'
  | 'retain'
  | 'win_back';

export type TechnicalComplexity =
  | 'low'
  | 'medium'
  | 'high'
  | 'very_high';

export type UseCaseClarity =
  | 'unclear'
  | 'partial'
  | 'clear'
  | 'very_clear';

export type GrowthPotential =
  | 'limited'
  | 'moderate'
  | 'high'
  | 'exceptional';

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AUD' | 'CAD';

export type Region =
  | 'north_america'
  | 'emea'
  | 'apac'
  | 'latam';

export interface OpportunityInput {
  opportunityType: OpportunityType;
  strategyType: StrategyType;
  region?: Region;
  arr: number;
  arrCurrency: Currency;
  technicalComplexity: TechnicalComplexity;
  opportunityUrl?: string;
  useCaseClarity: UseCaseClarity;
  growthPotential: GrowthPotential;
  strategicContext?: string;
  customerAccountName?: string;
  estimatedCloseDate?: string;
  competitors?: string[];
}

export interface ScoringBreakdown {
  category: string;
  score: number;
  maxScore: number;
  weight: number;
  reasoning: string;
}

export interface ContextInsights {
  urgencyLevel: 'high' | 'normal' | 'low';
  budgetStatus: 'confirmed' | 'unknown' | 'constrained';
  executiveSupport: 'strong' | 'moderate' | 'weak';
  competitivePressure: 'high' | 'moderate' | 'low';
  riskLevel: 'high' | 'moderate' | 'low';
  relationshipStrength: 'strong' | 'new' | 'unknown';
  keyInsights: string[];
  scoreModifier: number;
}

export interface AnalysisResult {
  recommendation: 'approve' | 'review' | 'decline';
  totalScore: number;
  confidenceScore: number;
  scoringBreakdown: ScoringBreakdown[];
  reasoningPoints: string[];
  assumptions: string[];
  gaps: string[];
  canProceed: boolean;
  aiSummary?: string;
  nextSteps?: string[];
  contextInsights?: ContextInsights;
}

export interface SavedAnalysis {
  id: string;
  created_at: string;
  opportunity_type: OpportunityType;
  strategy_type: StrategyType;
  region: Region | null;
  arr: number;
  arr_currency: Currency;
  technical_complexity: TechnicalComplexity;
  opportunity_url: string | null;
  use_case_clarity: UseCaseClarity;
  growth_potential: GrowthPotential;
  strategic_context: string | null;
  recommendation: 'approve' | 'review' | 'decline';
  total_score: number;
  confidence_score: number;
  scoring_breakdown: string;
  reasoning_points: string;
  assumptions: string;
  gaps: string;
  can_proceed: boolean;
  customer_account_name: string | null;
  estimated_close_date: string | null;
  competitors: string[];
}
