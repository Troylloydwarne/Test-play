import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  Target,
  Sparkles,
  ArrowRight,
  Brain,
  Clock,
  DollarSign,
  Users,
  Swords,
  ShieldAlert,
  Handshake,
  Printer,
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { AnalysisResult } from '@/types/opportunity';
import { cn, getRecommendationColor } from '@/lib/utils';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

const RecommendationBadge = ({
  recommendation,
}: {
  recommendation: AnalysisResult['recommendation'];
}) => {
  const config = {
    approve: { icon: CheckCircle2, label: 'Approve' },
    review: { icon: AlertTriangle, label: 'Review Required' },
    decline: { icon: XCircle, label: 'Decline' },
  };

  const { icon: Icon, label } = config[recommendation];

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium',
        getRecommendationColor(recommendation)
      )}
    >
      <Icon className="w-4 h-4" />
      {label}
    </div>
  );
};

const ScoreGauge = ({
  score,
  label,
  sublabel,
}: {
  score: number;
  label: string;
  sublabel?: string;
}) => {
  const getScoreColorClass = (score: number) => {
    if (score >= 70) return 'text-success';
    if (score >= 45) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <div className="text-center">
      <div className="relative inline-flex items-center justify-center">
        <svg className="w-20 h-20 -rotate-90">
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            className="text-secondary"
          />
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            strokeDasharray={`${(score / 100) * 226} 226`}
            className={getScoreColorClass(score)}
          />
        </svg>
        <span className={cn('absolute text-lg font-bold', getScoreColorClass(score))}>
          {score}
        </span>
      </div>
      <p className="text-xs font-medium text-foreground mt-1">{label}</p>
      {sublabel && <p className="text-[10px] text-muted-foreground">{sublabel}</p>}
    </div>
  );
};

export function AnalysisResults({ result }: AnalysisResultsProps) {
  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="bento-card">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground mb-1">
              Analysis Complete
            </h2>
            <p className="text-xs text-muted-foreground">
              {result.canProceed
                ? 'This opportunity meets routing criteria'
                : 'Additional review recommended before proceeding'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-xs print:hidden"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </Button>
            <RecommendationBadge recommendation={result.recommendation} />
          </div>
        </div>

        {/* Scores */}
        <div className="flex items-center justify-center gap-8 mt-6 pb-2">
          <ScoreGauge score={result.totalScore} label="Total Score" sublabel="Weighted" />
          <ScoreGauge
            score={result.confidenceScore}
            label="Confidence"
            sublabel="Data quality"
          />
        </div>
      </div>

      {/* Scoring Breakdown */}
      <div className="bento-card">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-4 h-4 text-interactive" />
          <h3 className="text-sm font-semibold text-foreground">Scoring Breakdown</h3>
        </div>
        <div className="space-y-3">
          {result.scoringBreakdown.map((item, index) => (
            <div key={index} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground font-medium">{item.category}</span>
                <span className="text-muted-foreground">
                  {item.score}/{item.maxScore}{' '}
                  <span className="text-[10px]">({Math.round(item.weight * 100)}%)</span>
                </span>
              </div>
              <Progress value={item.score} className="h-1.5" />
              <p className="text-[10px] text-muted-foreground">{item.reasoning}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Context Insights */}
      {result.contextInsights && result.contextInsights.keyInsights.length > 0 && (
        <div className="bento-card border-interactive/20 bg-interactive/5">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-interactive" />
            <h3 className="text-sm font-semibold text-foreground">Context Analysis</h3>
            {result.contextInsights.scoreModifier !== 0 && (
              <span className={cn(
                "text-[10px] px-1.5 py-0.5 rounded font-medium",
                result.contextInsights.scoreModifier > 0
                  ? "bg-success/10 text-success"
                  : "bg-destructive/10 text-destructive"
              )}>
                {result.contextInsights.scoreModifier > 0 ? '+' : ''}{result.contextInsights.scoreModifier} pts
              </span>
            )}
          </div>

          {/* Signal Indicators */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              <div>
                <p className="text-[10px] text-muted-foreground">Urgency</p>
                <p className={cn("text-xs font-medium", {
                  "text-destructive": result.contextInsights.urgencyLevel === 'high',
                  "text-foreground": result.contextInsights.urgencyLevel === 'normal',
                  "text-muted-foreground": result.contextInsights.urgencyLevel === 'low',
                })}>
                  {result.contextInsights.urgencyLevel.charAt(0).toUpperCase() + result.contextInsights.urgencyLevel.slice(1)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
              <div>
                <p className="text-[10px] text-muted-foreground">Budget</p>
                <p className={cn("text-xs font-medium", {
                  "text-success": result.contextInsights.budgetStatus === 'confirmed',
                  "text-foreground": result.contextInsights.budgetStatus === 'unknown',
                  "text-destructive": result.contextInsights.budgetStatus === 'constrained',
                })}>
                  {result.contextInsights.budgetStatus.charAt(0).toUpperCase() + result.contextInsights.budgetStatus.slice(1)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-muted-foreground" />
              <div>
                <p className="text-[10px] text-muted-foreground">Exec Support</p>
                <p className={cn("text-xs font-medium", {
                  "text-success": result.contextInsights.executiveSupport === 'strong',
                  "text-foreground": result.contextInsights.executiveSupport === 'moderate',
                  "text-warning": result.contextInsights.executiveSupport === 'weak',
                })}>
                  {result.contextInsights.executiveSupport.charAt(0).toUpperCase() + result.contextInsights.executiveSupport.slice(1)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Swords className="w-3.5 h-3.5 text-muted-foreground" />
              <div>
                <p className="text-[10px] text-muted-foreground">Competition</p>
                <p className={cn("text-xs font-medium", {
                  "text-destructive": result.contextInsights.competitivePressure === 'high',
                  "text-foreground": result.contextInsights.competitivePressure === 'moderate',
                  "text-success": result.contextInsights.competitivePressure === 'low',
                })}>
                  {result.contextInsights.competitivePressure.charAt(0).toUpperCase() + result.contextInsights.competitivePressure.slice(1)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-muted-foreground" />
              <div>
                <p className="text-[10px] text-muted-foreground">Risk Level</p>
                <p className={cn("text-xs font-medium", {
                  "text-destructive": result.contextInsights.riskLevel === 'high',
                  "text-foreground": result.contextInsights.riskLevel === 'moderate',
                  "text-success": result.contextInsights.riskLevel === 'low',
                })}>
                  {result.contextInsights.riskLevel.charAt(0).toUpperCase() + result.contextInsights.riskLevel.slice(1)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Handshake className="w-3.5 h-3.5 text-muted-foreground" />
              <div>
                <p className="text-[10px] text-muted-foreground">Relationship</p>
                <p className={cn("text-xs font-medium", {
                  "text-success": result.contextInsights.relationshipStrength === 'strong',
                  "text-foreground": result.contextInsights.relationshipStrength === 'unknown',
                  "text-muted-foreground": result.contextInsights.relationshipStrength === 'new',
                })}>
                  {result.contextInsights.relationshipStrength.charAt(0).toUpperCase() + result.contextInsights.relationshipStrength.slice(1)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Summary & Next Steps */}
      {(result.aiSummary || result.nextSteps) && (
        <div className="bento-card border-interactive/20 bg-interactive/5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-interactive" />
            <h3 className="text-sm font-semibold text-foreground">AI Insights</h3>
          </div>
          {result.aiSummary && (
            <p className="text-xs text-foreground leading-relaxed mb-3">
              {result.aiSummary}
            </p>
          )}
          {result.nextSteps && result.nextSteps.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Recommended Next Steps:
              </p>
              {result.nextSteps.map((step, index) => (
                <div key={index} className="flex items-start gap-2 text-xs text-foreground">
                  <ArrowRight className="w-3 h-3 mt-0.5 text-interactive flex-shrink-0" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reasoning Points */}
      <div className="bento-card">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-interactive" />
          <h3 className="text-sm font-semibold text-foreground">Key Insights</h3>
        </div>
        <ul className="space-y-2">
          {result.reasoningPoints.map((point, index) => (
            <li key={index} className="flex items-start gap-2 text-xs text-foreground">
              <Lightbulb className="w-3 h-3 mt-0.5 text-warning flex-shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Gaps & Assumptions */}
      <div className="grid grid-cols-2 gap-4">
        {/* Gaps */}
        <div className="bento-card">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-destructive" />
            <h3 className="text-sm font-semibold text-foreground">Information Gaps</h3>
          </div>
          {result.gaps.length > 0 ? (
            <ul className="space-y-1.5">
              {result.gaps.map((gap, index) => (
                <li
                  key={index}
                  className="text-xs text-muted-foreground flex items-start gap-1.5"
                >
                  <span className="text-destructive">-</span>
                  {gap}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">No significant gaps identified</p>
          )}
        </div>

        {/* Assumptions */}
        <div className="bento-card">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <h3 className="text-sm font-semibold text-foreground">Assumptions Made</h3>
          </div>
          <ul className="space-y-1.5">
            {result.assumptions.map((assumption, index) => (
              <li
                key={index}
                className="text-xs text-muted-foreground flex items-start gap-1.5"
              >
                <span className="text-warning">-</span>
                {assumption}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
