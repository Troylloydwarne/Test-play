import type { VercelRequest, VercelResponse } from '@vercel/node';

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { input, analysis } = req.body as {
      input: OpportunityInput;
      analysis: AnalysisResult;
    };

    const anthropicApiKey = process.env.ANTHROPIC_API_KEY;

    if (!anthropicApiKey) {
      return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
    }

    const prompt = buildPrompt(input, analysis);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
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
      console.error('Anthropic API error:', error);
      return res.status(500).json({ error: 'AI service error' });
    }

    const data = await response.json();
    const aiResponse = data.content[0].text;

    const { summary, nextSteps } = parseAIResponse(aiResponse);

    return res.status(200).json({ summary, nextSteps });
  } catch (error) {
    console.error('Error in generate-summary:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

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

  const summaryMatch = response.match(/SUMMARY:\s*([\s\S]*?)(?=NEXT STEPS:|$)/i);
  if (summaryMatch) {
    summary = summaryMatch[1].trim();
  }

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

  if (!summary && !nextSteps.length) {
    summary = response.slice(0, 500);
    nextSteps.push('Review the opportunity details and follow up accordingly');
  }

  return { summary, nextSteps };
}
