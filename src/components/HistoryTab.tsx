import { Clock, CheckCircle2, XCircle, AlertTriangle, ExternalLink, Download } from 'lucide-react';
import { SavedAnalysis } from '@/types/opportunity';
import { formatCurrency, formatDate, cn, getRecommendationColor } from '@/lib/utils';
import { Button } from '@/components/ui/button';

function exportToCSV(analyses: SavedAnalysis[]) {
  const headers = [
    'Date',
    'Customer',
    'Opportunity Type',
    'Strategy',
    'Region',
    'ARR',
    'Currency',
    'Technical Complexity',
    'Use Case Clarity',
    'Growth Potential',
    'Recommendation',
    'Total Score',
    'Confidence Score',
    'Can Proceed',
    'Competitors',
    'Opportunity URL',
  ];

  const escape = (value: string | number | boolean | null | undefined) => {
    const str = value == null ? '' : String(value);
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };

  const rows = analyses.map(a => [
    escape(formatDate(a.created_at)),
    escape(a.customer_account_name),
    escape(a.opportunity_type.replace(/_/g, ' ')),
    escape(a.strategy_type.replace(/_/g, ' ')),
    escape(a.region?.replace(/_/g, ' ') ?? ''),
    escape(a.arr),
    escape(a.arr_currency),
    escape(a.technical_complexity.replace(/_/g, ' ')),
    escape(a.use_case_clarity.replace(/_/g, ' ')),
    escape(a.growth_potential),
    escape(a.recommendation),
    escape(a.total_score),
    escape(a.confidence_score),
    escape(a.can_proceed),
    escape(a.competitors?.join('; ') ?? ''),
    escape(a.opportunity_url),
  ].join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `partner-analyses-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

interface HistoryTabProps {
  analyses: SavedAnalysis[];
  isLoading: boolean;
}

function HistorySkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="bento-card animate-pulse">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="h-4 w-32 bg-muted rounded" />
              <div className="h-3 w-48 bg-muted rounded" />
            </div>
            <div className="h-6 w-20 bg-muted rounded" />
          </div>
          <div className="flex items-center gap-4 mt-3">
            <div className="h-3 w-16 bg-muted rounded" />
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-3 w-24 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyHistory() {
  return (
    <div className="bento-card min-h-[400px] flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
        <Clock className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-sm font-semibold text-foreground mb-1">
        No Analysis History
      </h3>
      <p className="text-xs text-muted-foreground max-w-[280px]">
        When you submit analyses, they will appear here for future reference and tracking.
      </p>
    </div>
  );
}

const RecommendationIcon = ({
  recommendation,
}: {
  recommendation: string;
}) => {
  switch (recommendation) {
    case 'approve':
      return <CheckCircle2 className="w-3.5 h-3.5" />;
    case 'decline':
      return <XCircle className="w-3.5 h-3.5" />;
    default:
      return <AlertTriangle className="w-3.5 h-3.5" />;
  }
};

function formatOpportunityType(type: string): string {
  return type
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatStrategyType(type: string): string {
  return type
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function HistoryTab({ analyses, isLoading }: HistoryTabProps) {
  if (isLoading) {
    return <HistorySkeleton />;
  }

  if (analyses.length === 0) {
    return <EmptyHistory />;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Analysis History</h2>
          <p className="text-xs text-muted-foreground">
            {analyses.length} {analyses.length === 1 ? 'analysis' : 'analyses'} recorded
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportToCSV(analyses)}
          className="flex items-center gap-1.5 text-xs"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      {analyses.map((analysis) => (
        <div
          key={analysis.id}
          className="bento-card hover:border-border/80 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium text-foreground">
                  {analysis.customer_account_name || 'Unnamed Opportunity'}
                </h3>
                {analysis.opportunity_url && (
                  <a
                    href={analysis.opportunity_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {formatOpportunityType(analysis.opportunity_type)} / {formatStrategyType(analysis.strategy_type)}
                {analysis.region && ` / ${analysis.region.toUpperCase().replace('_', ' ')}`}
              </p>
            </div>
            <div
              className={cn(
                'inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium border',
                getRecommendationColor(analysis.recommendation)
              )}
            >
              <RecommendationIcon recommendation={analysis.recommendation} />
              {analysis.recommendation.charAt(0).toUpperCase() + analysis.recommendation.slice(1)}
            </div>
          </div>

          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(analysis.created_at)}
            </span>
            <span>
              ARR: {formatCurrency(analysis.arr, analysis.arr_currency)}
            </span>
            <span>
              Score: {analysis.total_score}/100
            </span>
            <span>
              Confidence: {analysis.confidence_score}%
            </span>
          </div>

          {analysis.competitors && analysis.competitors.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-xs text-muted-foreground">Competitors:</span>
              <div className="flex flex-wrap gap-1">
                {analysis.competitors.map((comp, index) => (
                  <span
                    key={index}
                    className="px-1.5 py-0.5 bg-secondary text-secondary-foreground text-[10px] rounded"
                  >
                    {comp}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
