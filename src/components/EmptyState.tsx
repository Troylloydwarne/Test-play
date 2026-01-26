import { FileSearch, ArrowLeft } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
        <FileSearch className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-sm font-semibold text-foreground mb-1">
        No Analysis Yet
      </h3>
      <p className="text-xs text-muted-foreground max-w-[240px] mb-4">
        Fill in the opportunity details on the left and run an analysis to see AI-powered routing recommendations.
      </p>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Start by entering opportunity details</span>
      </div>
    </div>
  );
}
