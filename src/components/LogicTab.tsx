import {
  Calculator,
  TrendingUp,
  Target,
  Scale,
  GitBranch,
  Gauge,
} from 'lucide-react';

interface ScoringCriteria {
  category: string;
  weight: string;
  description: string;
  tiers: { range: string; score: string; description: string }[];
}

const scoringCriteria: ScoringCriteria[] = [
  {
    category: 'ARR Value',
    weight: '25%',
    description: 'Annual Recurring Revenue indicates deal size and resource allocation',
    tiers: [
      { range: '$500K+', score: '100', description: 'Enterprise-level, dedicated resources' },
      { range: '$100K-$500K', score: '80', description: 'Mid-market, strong potential' },
      { range: '$50K-$100K', score: '60', description: 'SMB with growth opportunity' },
      { range: '$10K-$50K', score: '40', description: 'Lower ARR, efficiency focus' },
      { range: '<$10K', score: '20', description: 'May not justify extensive resources' },
    ],
  },
  {
    category: 'Technical Complexity',
    weight: '15%',
    description: 'Implementation difficulty affects timeline and expertise requirements',
    tiers: [
      { range: 'Low', score: '90', description: 'Fast time-to-value' },
      { range: 'Medium', score: '70', description: 'Standard resources sufficient' },
      { range: 'High', score: '50', description: 'Specialized expertise needed' },
      { range: 'Very High', score: '30', description: 'Increased delivery risk' },
    ],
  },
  {
    category: 'Use Case Clarity',
    weight: '20%',
    description: 'Clear requirements enable accurate scoping and delivery',
    tiers: [
      { range: 'Very Clear', score: '100', description: 'Precise scoping possible' },
      { range: 'Clear', score: '80', description: 'Well-defined with minor gaps' },
      { range: 'Partial', score: '50', description: 'Discovery phase required' },
      { range: 'Unclear', score: '20', description: 'Significant risk' },
    ],
  },
  {
    category: 'Growth Potential',
    weight: '20%',
    description: 'Future expansion opportunity affects long-term partnership value',
    tiers: [
      { range: 'Exceptional', score: '100', description: 'Strategic partnership potential' },
      { range: 'High', score: '80', description: 'Strong expansion trajectory' },
      { range: 'Moderate', score: '55', description: 'Steady partnership value' },
      { range: 'Limited', score: '25', description: 'Constrained future opportunities' },
    ],
  },
  {
    category: 'Strategy Alignment',
    weight: '20%',
    description: 'Match between opportunity type and chosen strategy',
    tiers: [
      { range: '80-100', score: 'High', description: 'Strong strategic fit' },
      { range: '60-79', score: 'Good', description: 'Good fit with considerations' },
      { range: '40-59', score: 'Moderate', description: 'Review strategy selection' },
      { range: '<40', score: 'Low', description: 'Strategy may not be optimal' },
    ],
  },
];

const recommendations = [
  {
    threshold: '70+',
    recommendation: 'Approve',
    description: 'Opportunity meets routing criteria for partner engagement',
    color: 'bg-success/10 text-success border-success/20',
  },
  {
    threshold: '45-69',
    recommendation: 'Review',
    description: 'Manual review recommended before proceeding',
    color: 'bg-warning/10 text-warning border-warning/20',
  },
  {
    threshold: '<45',
    recommendation: 'Decline',
    description: 'Does not meet minimum routing criteria',
    color: 'bg-destructive/10 text-destructive border-destructive/20',
  },
];

export function LogicTab() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bento-card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-interactive/10 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-interactive" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Scoring Logic</h2>
            <p className="text-xs text-muted-foreground">
              Understanding how opportunities are evaluated and routed
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The Partner Routing Engine uses a weighted scoring system to evaluate opportunities
          across five key dimensions. Each dimension contributes to a total score that
          determines the routing recommendation.
        </p>
      </div>

      {/* Scoring Formula */}
      <div className="bento-card">
        <div className="flex items-center gap-2 mb-4">
          <Scale className="w-4 h-4 text-interactive" />
          <h3 className="text-sm font-semibold text-foreground">Weighted Score Calculation</h3>
        </div>
        <div className="bg-secondary/50 rounded-lg p-4 font-mono text-xs">
          <p className="text-muted-foreground mb-2">Total Score = Sum of (Category Score x Weight)</p>
          <p className="text-foreground">
            = (ARR x 0.25) + (Complexity x 0.15) + (Clarity x 0.20) + (Growth x 0.20) + (Strategy x 0.20)
          </p>
        </div>
      </div>

      {/* Scoring Criteria */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-interactive" />
          <h3 className="text-sm font-semibold text-foreground">Scoring Criteria</h3>
        </div>

        {scoringCriteria.map((criteria, index) => (
          <div key={index} className="bento-card">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-foreground">{criteria.category}</h4>
              <span className="text-xs font-medium px-2 py-0.5 bg-interactive/10 text-interactive rounded">
                Weight: {criteria.weight}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">{criteria.description}</p>
            <div className="overflow-hidden rounded-md border border-border">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="px-3 py-2 text-left text-muted-foreground font-medium">Range</th>
                    <th className="px-3 py-2 text-left text-muted-foreground font-medium">Score</th>
                    <th className="px-3 py-2 text-left text-muted-foreground font-medium">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {criteria.tiers.map((tier, tierIndex) => (
                    <tr key={tierIndex} className="border-t border-border">
                      <td className="px-3 py-2 text-foreground font-medium">{tier.range}</td>
                      <td className="px-3 py-2 text-foreground">{tier.score}</td>
                      <td className="px-3 py-2 text-muted-foreground">{tier.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      <div className="bento-card">
        <div className="flex items-center gap-2 mb-4">
          <GitBranch className="w-4 h-4 text-interactive" />
          <h3 className="text-sm font-semibold text-foreground">Routing Recommendations</h3>
        </div>
        <div className="space-y-3">
          {recommendations.map((rec, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-3 rounded-lg border ${rec.color}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold">{rec.recommendation}</span>
                <span className="text-xs opacity-80">{rec.description}</span>
              </div>
              <span className="text-xs font-medium">Score: {rec.threshold}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Confidence Score */}
      <div className="bento-card">
        <div className="flex items-center gap-2 mb-4">
          <Gauge className="w-4 h-4 text-interactive" />
          <h3 className="text-sm font-semibold text-foreground">Confidence Score</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          The confidence score reflects the quality and completeness of input data.
          It starts at 100% and is reduced based on:
        </p>
        <ul className="space-y-1.5 text-xs text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
            Each missing optional field: -8%
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
            Unclear use case: -15%
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
            Partial use case clarity: -8%
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
            Missing strategic context: -10%
          </li>
        </ul>
        <p className="text-xs text-muted-foreground mt-3">
          Minimum confidence score is capped at 30%.
        </p>
      </div>

      {/* Gap Detection */}
      <div className="bento-card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-interactive" />
          <h3 className="text-sm font-semibold text-foreground">Gap Detection</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          The system automatically identifies information gaps that may affect the analysis:
        </p>
        <ul className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
            Region not specified
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
            No opportunity URL
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
            Missing strategic context
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
            Customer name not provided
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
            No estimated close date
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
            Competitive landscape unclear
          </li>
        </ul>
      </div>
    </div>
  );
}
