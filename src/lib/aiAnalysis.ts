import { OpportunityInput, AnalysisResult, ScoringBreakdown, ContextInsights } from '@/types/opportunity';

// Scoring weights for different factors
const SCORING_WEIGHTS = {
  arr: 0.25,
  technicalComplexity: 0.15,
  useCaseClarity: 0.20,
  growthPotential: 0.20,
  strategyAlignment: 0.20,
};

// Context analysis keywords and their implications
const CONTEXT_SIGNALS = {
  urgency: {
    high: ['urgent', 'asap', 'immediately', 'deadline', 'time-sensitive', 'critical timeline', 'must close', 'end of quarter', 'eoq', 'eoy', 'end of year'],
    low: ['no rush', 'exploring', 'early stages', 'next year', 'future', 'eventually', 'when ready'],
  },
  budget: {
    positive: ['budget approved', 'funded', 'allocated budget', 'money set aside', 'signed off', 'budget confirmed'],
    negative: ['no budget', 'budget constraints', 'cost concerns', 'price sensitive', 'limited funds', 'tight budget', 'unfunded'],
  },
  executive: {
    strong: ['ceo', 'cfo', 'cto', 'cio', 'vp', 'executive sponsor', 'c-level', 'board', 'leadership', 'senior management', 'decision maker'],
    weak: ['no sponsor', 'bottom-up', 'grassroots', 'individual contributor', 'no executive'],
  },
  competition: {
    active: ['competing', 'evaluation', 'bake-off', 'poc', 'proof of concept', 'shortlist', 'rfp', 'comparing', 'versus', 'vs'],
    none: ['sole source', 'preferred vendor', 'no competition', 'only option', 'exclusive'],
  },
  risk: {
    high: ['concern', 'worried', 'risk', 'issue', 'problem', 'challenge', 'blocker', 'obstacle', 'hesitant', 'skeptical'],
    low: ['confident', 'excited', 'eager', 'enthusiastic', 'committed', 'aligned'],
  },
  relationship: {
    strong: ['long-term', 'trusted', 'existing relationship', 'partner', 'advocate', 'champion', 'referral', 'recommendation'],
    new: ['first time', 'new contact', 'cold', 'inbound', 'no history'],
  },
};

function analyzeStrategicContext(context: string | undefined): ContextInsights {
  const defaultInsights: ContextInsights = {
    urgencyLevel: 'normal',
    budgetStatus: 'unknown',
    executiveSupport: 'moderate',
    competitivePressure: 'moderate',
    riskLevel: 'moderate',
    relationshipStrength: 'unknown',
    keyInsights: [],
    scoreModifier: 0,
  };

  if (!context || context.trim().length < 10) {
    return defaultInsights;
  }

  const lowerContext = context.toLowerCase();
  const insights = { ...defaultInsights };
  let modifier = 0;

  // Analyze urgency
  if (CONTEXT_SIGNALS.urgency.high.some(kw => lowerContext.includes(kw))) {
    insights.urgencyLevel = 'high';
    insights.keyInsights.push('High urgency detected - prioritize rapid engagement');
    modifier += 3;
  } else if (CONTEXT_SIGNALS.urgency.low.some(kw => lowerContext.includes(kw))) {
    insights.urgencyLevel = 'low';
    insights.keyInsights.push('Low urgency - opportunity for thorough discovery');
  }

  // Analyze budget
  if (CONTEXT_SIGNALS.budget.positive.some(kw => lowerContext.includes(kw))) {
    insights.budgetStatus = 'confirmed';
    insights.keyInsights.push('Budget appears confirmed - reduces procurement risk');
    modifier += 5;
  } else if (CONTEXT_SIGNALS.budget.negative.some(kw => lowerContext.includes(kw))) {
    insights.budgetStatus = 'constrained';
    insights.keyInsights.push('Budget constraints noted - may need ROI justification');
    modifier -= 5;
  }

  // Analyze executive support
  if (CONTEXT_SIGNALS.executive.strong.some(kw => lowerContext.includes(kw))) {
    insights.executiveSupport = 'strong';
    insights.keyInsights.push('Executive sponsorship identified - strong buying signal');
    modifier += 5;
  } else if (CONTEXT_SIGNALS.executive.weak.some(kw => lowerContext.includes(kw))) {
    insights.executiveSupport = 'weak';
    insights.keyInsights.push('Weak executive support - may face internal approval challenges');
    modifier -= 3;
  }

  // Analyze competitive pressure
  if (CONTEXT_SIGNALS.competition.active.some(kw => lowerContext.includes(kw))) {
    insights.competitivePressure = 'high';
    insights.keyInsights.push('Active competitive evaluation - differentiation critical');
    modifier -= 2;
  } else if (CONTEXT_SIGNALS.competition.none.some(kw => lowerContext.includes(kw))) {
    insights.competitivePressure = 'low';
    insights.keyInsights.push('Limited competition - favorable positioning');
    modifier += 3;
  }

  // Analyze risk signals
  if (CONTEXT_SIGNALS.risk.high.some(kw => lowerContext.includes(kw))) {
    insights.riskLevel = 'high';
    insights.keyInsights.push('Risk factors mentioned - address concerns proactively');
    modifier -= 3;
  } else if (CONTEXT_SIGNALS.risk.low.some(kw => lowerContext.includes(kw))) {
    insights.riskLevel = 'low';
    insights.keyInsights.push('Positive sentiment detected - customer appears engaged');
    modifier += 2;
  }

  // Analyze relationship
  if (CONTEXT_SIGNALS.relationship.strong.some(kw => lowerContext.includes(kw))) {
    insights.relationshipStrength = 'strong';
    insights.keyInsights.push('Existing relationship or referral - leverage trust');
    modifier += 3;
  } else if (CONTEXT_SIGNALS.relationship.new.some(kw => lowerContext.includes(kw))) {
    insights.relationshipStrength = 'new';
    insights.keyInsights.push('New relationship - invest in trust building');
  }

  // Check context length and depth
  const wordCount = context.split(/\s+/).length;
  if (wordCount > 50) {
    insights.keyInsights.push('Detailed context provided - enables informed decision');
    modifier += 2;
  }

  insights.scoreModifier = modifier;
  return insights;
}

function scoreARR(arr: number): { score: number; maxScore: number; reasoning: string } {
  let score = 0;
  let reasoning = '';

  if (arr >= 500000) {
    score = 100;
    reasoning = 'Enterprise-level ARR indicates high-value opportunity';
  } else if (arr >= 100000) {
    score = 80;
    reasoning = 'Mid-market ARR shows strong potential';
  } else if (arr >= 50000) {
    score = 60;
    reasoning = 'SMB ARR with growth opportunity';
  } else if (arr >= 10000) {
    score = 40;
    reasoning = 'Lower ARR requires efficiency focus';
  } else {
    score = 20;
    reasoning = 'ARR may not justify extensive partner resources';
  }

  return { score, maxScore: 100, reasoning };
}

function scoreTechnicalComplexity(complexity: string): { score: number; maxScore: number; reasoning: string } {
  const scores: Record<string, { score: number; reasoning: string }> = {
    low: { score: 90, reasoning: 'Low complexity enables faster time-to-value' },
    medium: { score: 70, reasoning: 'Moderate complexity is manageable with standard resources' },
    high: { score: 50, reasoning: 'High complexity requires specialized expertise' },
    very_high: { score: 30, reasoning: 'Very high complexity increases delivery risk' },
  };

  return { ...(scores[complexity] || { score: 50, reasoning: 'Unknown complexity' }), maxScore: 100 };
}

function scoreUseCaseClarity(clarity: string): { score: number; maxScore: number; reasoning: string } {
  const scores: Record<string, { score: number; reasoning: string }> = {
    very_clear: { score: 100, reasoning: 'Clear use case enables precise scoping and delivery' },
    clear: { score: 80, reasoning: 'Well-defined use case with minor gaps' },
    partial: { score: 50, reasoning: 'Partial clarity requires discovery phase' },
    unclear: { score: 20, reasoning: 'Unclear use case poses significant risk' },
  };

  return { ...(scores[clarity] || { score: 50, reasoning: 'Unknown clarity' }), maxScore: 100 };
}

function scoreGrowthPotential(potential: string): { score: number; maxScore: number; reasoning: string } {
  const scores: Record<string, { score: number; reasoning: string }> = {
    exceptional: { score: 100, reasoning: 'Exceptional growth potential for long-term partnership' },
    high: { score: 80, reasoning: 'Strong growth trajectory indicates expanding relationship' },
    moderate: { score: 55, reasoning: 'Moderate growth offers steady partnership value' },
    limited: { score: 25, reasoning: 'Limited growth may constrain future opportunities' },
  };

  return { ...(scores[potential] || { score: 50, reasoning: 'Unknown potential' }), maxScore: 100 };
}

function scoreStrategyAlignment(opportunityType: string, strategyType: string): { score: number; maxScore: number; reasoning: string } {
  const alignmentMatrix: Record<string, Record<string, number>> = {
    new_business: { land: 100, expand: 40, retain: 20, win_back: 60 },
    expansion: { land: 30, expand: 100, retain: 60, win_back: 40 },
    renewal: { land: 20, expand: 50, retain: 100, win_back: 30 },
    migration: { land: 60, expand: 70, retain: 80, win_back: 90 },
  };

  const score = alignmentMatrix[opportunityType]?.[strategyType] || 50;
  let reasoning = '';

  if (score >= 80) {
    reasoning = 'Strong alignment between opportunity type and strategy';
  } else if (score >= 60) {
    reasoning = 'Good strategic fit with some considerations';
  } else if (score >= 40) {
    reasoning = 'Moderate alignment - review strategy selection';
  } else {
    reasoning = 'Strategy may not be optimal for this opportunity type';
  }

  return { score, maxScore: 100, reasoning };
}

function identifyGaps(input: OpportunityInput): string[] {
  const gaps: string[] = [];

  if (!input.region) {
    gaps.push('Region not specified - may affect partner selection');
  }

  if (!input.opportunityUrl) {
    gaps.push('No opportunity URL provided - unable to verify details');
  }

  if (!input.strategicContext) {
    gaps.push('Strategic context missing - recommendation based on metrics only');
  }

  if (!input.customerAccountName) {
    gaps.push('Customer account name not provided');
  }

  if (!input.estimatedCloseDate) {
    gaps.push('No estimated close date - timeline unclear');
  }

  if (!input.competitors || input.competitors.length === 0) {
    gaps.push('Competitive landscape not specified');
  }

  if (input.useCaseClarity === 'unclear' || input.useCaseClarity === 'partial') {
    gaps.push('Use case requires further discovery and clarification');
  }

  return gaps;
}

function generateAssumptions(input: OpportunityInput): string[] {
  const assumptions: string[] = [];

  if (!input.region) {
    assumptions.push('Assuming global/flexible partner availability');
  }

  if (input.arr < 50000) {
    assumptions.push('Assuming standard partner engagement model for SMB segment');
  }

  if (input.technicalComplexity === 'high' || input.technicalComplexity === 'very_high') {
    assumptions.push('Assuming specialized partner resources are available');
  }

  if (!input.strategicContext) {
    assumptions.push('Assuming standard business drivers apply');
  }

  assumptions.push('Assuming customer has budget allocated for this initiative');
  assumptions.push('Assuming timeline aligns with partner capacity');

  return assumptions;
}

function generateReasoningPoints(input: OpportunityInput, breakdown: ScoringBreakdown[]): string[] {
  const points: string[] = [];

  // ARR-based reasoning
  if (input.arr >= 100000) {
    points.push('High-value opportunity warrants dedicated partner resources');
  } else if (input.arr < 25000) {
    points.push('Consider pooled partner resources for cost efficiency');
  }

  // Complexity reasoning
  if (input.technicalComplexity === 'very_high') {
    points.push('Complex implementation requires experienced delivery partner');
  }

  // Growth reasoning
  if (input.growthPotential === 'exceptional' || input.growthPotential === 'high') {
    points.push('Strong growth potential supports strategic partner investment');
  }

  // Strategy reasoning
  if (input.opportunityType === 'new_business' && input.strategyType === 'land') {
    points.push('New logo acquisition aligns with land strategy - prioritize customer success');
  }

  if (input.opportunityType === 'renewal') {
    points.push('Renewal opportunity - focus on value realization and expansion potential');
  }

  // Add breakdown-specific insights
  const lowScores = breakdown.filter(b => b.score < 50);
  lowScores.forEach(item => {
    points.push(`${item.category}: ${item.reasoning}`);
  });

  return points;
}

function determineRecommendation(totalScore: number): 'approve' | 'review' | 'decline' {
  if (totalScore >= 70) return 'approve';
  if (totalScore >= 45) return 'review';
  return 'decline';
}

function calculateConfidence(input: OpportunityInput, gaps: string[]): number {
  let confidence = 100;

  // Reduce confidence for each gap
  confidence -= gaps.length * 8;

  // Reduce confidence for unclear use cases
  if (input.useCaseClarity === 'unclear') confidence -= 15;
  if (input.useCaseClarity === 'partial') confidence -= 8;

  // Reduce confidence for missing strategic context
  if (!input.strategicContext) confidence -= 10;

  return Math.max(confidence, 30);
}

async function fetchAISummary(
  input: OpportunityInput,
  analysis: Omit<AnalysisResult, 'aiSummary' | 'nextSteps'>
): Promise<{ summary: string; nextSteps: string[] } | null> {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      console.warn('Supabase URL not configured, skipping AI summary');
      return null;
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/generate-summary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ input, analysis }),
    });

    if (!response.ok) {
      console.warn('AI summary request failed:', response.status);
      return null;
    }

    const data = await response.json();
    return {
      summary: data.summary,
      nextSteps: data.nextSteps,
    };
  } catch (error) {
    console.warn('Failed to fetch AI summary:', error);
    return null;
  }
}

export async function analyzeOpportunity(input: OpportunityInput): Promise<AnalysisResult> {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Analyze strategic context
  const contextInsights = analyzeStrategicContext(input.strategicContext);

  // Calculate individual scores
  const arrScore = scoreARR(input.arr);
  const complexityScore = scoreTechnicalComplexity(input.technicalComplexity);
  const clarityScore = scoreUseCaseClarity(input.useCaseClarity);
  const growthScore = scoreGrowthPotential(input.growthPotential);
  const strategyScore = scoreStrategyAlignment(input.opportunityType, input.strategyType);

  // Build scoring breakdown
  const scoringBreakdown: ScoringBreakdown[] = [
    { category: 'ARR Value', ...arrScore, weight: SCORING_WEIGHTS.arr },
    { category: 'Technical Complexity', ...complexityScore, weight: SCORING_WEIGHTS.technicalComplexity },
    { category: 'Use Case Clarity', ...clarityScore, weight: SCORING_WEIGHTS.useCaseClarity },
    { category: 'Growth Potential', ...growthScore, weight: SCORING_WEIGHTS.growthPotential },
    { category: 'Strategy Alignment', ...strategyScore, weight: SCORING_WEIGHTS.strategyAlignment },
  ];

  // Calculate weighted total score with context modifier
  const baseScore = scoringBreakdown.reduce((sum, item) => sum + (item.score * item.weight), 0);
  const totalScore = Math.round(Math.min(100, Math.max(0, baseScore + contextInsights.scoreModifier)));

  // Identify gaps and assumptions
  const gaps = identifyGaps(input);
  const assumptions = generateAssumptions(input);

  // Generate reasoning points - include context insights
  const reasoningPoints = [
    ...generateReasoningPoints(input, scoringBreakdown),
    ...contextInsights.keyInsights,
  ];

  // Determine recommendation (based on adjusted score)
  const recommendation = determineRecommendation(totalScore);

  // Calculate confidence - boost if context provided
  let confidenceScore = calculateConfidence(input, gaps);
  if (contextInsights.keyInsights.length > 0) {
    confidenceScore = Math.min(100, confidenceScore + 10); // Boost confidence when context is analyzed
  }

  // Determine if can proceed
  const canProceed = recommendation !== 'decline' && gaps.length <= 3;

  // Build initial result
  const baseResult = {
    recommendation,
    totalScore,
    confidenceScore,
    scoringBreakdown,
    reasoningPoints,
    assumptions,
    gaps,
    canProceed,
    contextInsights: contextInsights.keyInsights.length > 0 ? contextInsights : undefined,
  };

  // Fetch AI-generated summary and next steps
  const aiResult = await fetchAISummary(input, baseResult);

  return {
    ...baseResult,
    aiSummary: aiResult?.summary,
    nextSteps: aiResult?.nextSteps,
  };
}
