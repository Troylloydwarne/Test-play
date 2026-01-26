import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OpportunityInput {
  opportunityType: string;
  strategyType: string;
  region?: string;
  arr: number;
  arrCurrency: string;
  technicalComplexity: string;
  useCaseClarity: string;
  growthPotential: string;
  strategicContext?: string;
  customerAccountName?: string;
  estimatedCloseDate?: string;
  competitors?: string[];
}

interface AnalysisResult {
  recommendation: string;
  totalScore: number;
  confidenceScore: number;
  contextInsights?: {
    urgencyLevel: string;
    budgetStatus: string;
    executiveSupport: string;
    competitivePressure: string;
    riskLevel: string;
    relationshipStrength: string;
    keyInsights: string[];
    scoreModifier: number;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { input, analysis } = await req.json() as {
      input: OpportunityInput;
      analysis: AnalysisResult;
    };

    const anthropicApiKey = Deno.env.get('ANTHROPIC_API_KEY');

    if (!anthropicApiKey) {
      throw new Error('ANTHROPIC_API_KEY not configured');
    }

    // Build prompt for Claude
    const prompt = buildPrompt(input, analysis);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Anthropic API error: ${error}`);
    }

    const data = await response.json();
    const aiResponse = data.content[0].text;

    // Parse the AI response
    const { summary, nextSteps } = parseAIResponse(aiResponse);

    return new Response(
      JSON.stringify({ summary, nextSteps }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in generate-summary function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

function buildPrompt(input: OpportunityInput, analysis: AnalysisResult): string {
  const contextSection = input.strategicContext
    ? `Strategic Context (provided by user):
"${input.strategicContext}"

Context Insights Detected:
- Urgency Level: ${analysis.contextInsights?.urgencyLevel || 'normal'}
- Budget Status: ${analysis.contextInsights?.budgetStatus || 'unknown'}
- Executive Support: ${analysis.contextInsights?.executiveSupport || 'moderate'}
- Competitive Pressure: ${analysis.contextInsights?.competitivePressure || 'moderate'}
- Risk Level: ${analysis.contextInsights?.riskLevel || 'moderate'}
- Relationship Strength: ${analysis.contextInsights?.relationshipStrength || 'unknown'}
`
    : 'No strategic context provided.';

  return `You are an expert sales and partner operations analyst. Analyze this opportunity and provide actionable insights.

OPPORTUNITY DETAILS:
- Type: ${input.opportunityType.replace('_', ' ')}
- Strategy: ${input.strategyType.replace('_', ' ')}
- Region: ${input.region || 'Not specified'}
- ARR: ${input.arrCurrency} ${input.arr.toLocaleString()}
- Technical Complexity: ${input.technicalComplexity.replace('_', ' ')}
- Use Case Clarity: ${input.useCaseClarity.replace('_', ' ')}
- Growth Potential: ${input.growthPotential}
- Customer: ${input.customerAccountName || 'Not specified'}
- Expected Close: ${input.estimatedCloseDate || 'Not specified'}
- Competitors: ${input.competitors?.length ? input.competitors.join(', ') : 'None specified'}

${contextSection}

ANALYSIS RESULTS:
- Recommendation: ${analysis.recommendation.toUpperCase()}
- Total Score: ${analysis.totalScore}/100
- Confidence: ${analysis.confidenceScore}%
${analysis.contextInsights?.scoreModifier ? `- Context Score Modifier: ${analysis.contextInsights.scoreModifier > 0 ? '+' : ''}${analysis.contextInsights.scoreModifier} points` : ''}

Based on this information, provide:

1. SUMMARY: A concise 2-3 sentence executive summary of this opportunity, highlighting the key factors driving the recommendation. Focus on what makes this opportunity unique and actionable.

2. NEXT STEPS: Exactly 3-4 specific, actionable next steps for the partner team. Be concrete and tactical, not generic.

Format your response exactly as:
SUMMARY:
[Your summary here]

NEXT STEPS:
- [Step 1]
- [Step 2]
- [Step 3]
- [Step 4 if needed]`;
}

function parseAIResponse(response: string): { summary: string; nextSteps: string[] } {
  let summary = '';
  const nextSteps: string[] = [];

  // Extract summary
  const summaryMatch = response.match(/SUMMARY:\s*([\s\S]*?)(?=NEXT STEPS:|$)/i);
  if (summaryMatch) {
    summary = summaryMatch[1].trim();
  }

  // Extract next steps
  const stepsMatch = response.match(/NEXT STEPS:\s*([\s\S]*?)$/i);
  if (stepsMatch) {
    const stepsText = stepsMatch[1];
    const steps = stepsText.match(/[-•]\s*(.+)/g);
    if (steps) {
      steps.forEach(step => {
        const cleanStep = step.replace(/^[-•]\s*/, '').trim();
        if (cleanStep) {
          nextSteps.push(cleanStep);
        }
      });
    }
  }

  // Fallback if parsing fails
  if (!summary && !nextSteps.length) {
    summary = response.slice(0, 500);
    nextSteps.push('Review the opportunity details and follow up accordingly');
  }

  return { summary, nextSteps };
}
