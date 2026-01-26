import { useState, useEffect } from 'react';
import { Zap, GitBranch, Calculator, BookOpen, History } from 'lucide-react';
import { OpportunityForm } from '@/components/OpportunityForm';
import { AnalysisResults } from '@/components/AnalysisResults';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { LogicTab } from '@/components/LogicTab';
import { HistoryTab } from '@/components/HistoryTab';
import { analyzeOpportunity } from '@/lib/aiAnalysis';
import { OpportunityInput, AnalysisResult, SavedAnalysis } from '@/types/opportunity';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type TabType = 'analysis' | 'logic' | 'history';

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [currentInput, setCurrentInput] = useState<OpportunityInput | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('analysis');
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Fetch history when switching to history tab
  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('opportunity_analyses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Type assertion since we know the structure matches
      setSavedAnalyses((data || []) as unknown as SavedAnalysis[]);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleAnalyze = async (input: OpportunityInput) => {
    setIsLoading(true);
    setResult(null);
    setCurrentInput(input);

    try {
      const analysisResult = await analyzeOpportunity(input);
      setResult(analysisResult);

      // Generate AI summary in the background
      generateAISummary(input, analysisResult);
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: 'Analysis Failed',
        description: 'Unable to complete the analysis. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateAISummary = async (input: OpportunityInput, analysis: AnalysisResult) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-summary', {
        body: { analysisResult: analysis, opportunityInput: input }
      });

      if (error) {
        console.error('Summary generation error:', error);
        return;
      }

      if (data?.summary || data?.nextSteps) {
        setResult(prev => prev ? {
          ...prev,
          aiSummary: data.summary,
          nextSteps: data.nextSteps
        } : null);
      }
    } catch (error) {
      console.error('Failed to generate AI summary:', error);
      // Don't show toast - summary is optional enhancement
    }
  };

  const handleSubmit = async () => {
    if (!result || !currentInput) return;

    setIsSaving(true);
    try {
      const { error } = await supabase.from('opportunity_analyses').insert([{
        opportunity_type: currentInput.opportunityType,
        strategy_type: currentInput.strategyType,
        region: currentInput.region || null,
        arr: currentInput.arr,
        arr_currency: currentInput.arrCurrency,
        technical_complexity: currentInput.technicalComplexity,
        opportunity_url: currentInput.opportunityUrl || null,
        use_case_clarity: currentInput.useCaseClarity,
        growth_potential: currentInput.growthPotential,
        strategic_context: currentInput.strategicContext || null,
        recommendation: result.recommendation,
        total_score: result.totalScore,
        confidence_score: result.confidenceScore,
        scoring_breakdown: JSON.stringify(result.scoringBreakdown),
        reasoning_points: JSON.stringify(result.reasoningPoints),
        assumptions: JSON.stringify(result.assumptions),
        gaps: JSON.stringify(result.gaps),
        can_proceed: result.canProceed,
        customer_account_name: currentInput.customerAccountName || null,
        estimated_close_date: currentInput.estimatedCloseDate || null,
        competitors: currentInput.competitors || [],
      }]);

      if (error) throw error;

      toast({
        title: 'Analysis Saved',
        description: 'The opportunity analysis has been recorded.',
      });

      // Reset for new analysis
      setResult(null);
      setCurrentInput(null);
    } catch (error) {
      console.error('Save failed:', error);
      toast({
        title: 'Save Failed',
        description: 'Unable to save the analysis. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'analysis' as TabType, label: 'Analysis', icon: Calculator },
    { id: 'logic' as TabType, label: 'Logic', icon: BookOpen },
    { id: 'history' as TabType, label: 'History', icon: History },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-interactive flex items-center justify-center">
                <GitBranch className="w-5 h-5 text-interactive-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground tracking-tight">
                  Partner Routing Engine
                </h1>
                <p className="text-xs text-muted-foreground">
                  Intelligent opportunity analysis & gap detection
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Tabs */}
              <div className="flex items-center bg-secondary rounded-lg p-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                      activeTab === tab.id
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-full">
                <Zap className="w-3.5 h-3.5 text-warning" />
                <span className="text-xs font-medium text-muted-foreground">AI-Powered</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'logic' ? (
          <LogicTab />
        ) : activeTab === 'history' ? (
          <HistoryTab analyses={savedAnalyses} isLoading={isLoadingHistory} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Panel - Input */}
            <div className="lg:col-span-5">
              <div className="bento-card sticky top-24">
                <div className="mb-5">
                  <h2 className="text-sm font-semibold text-foreground mb-1">
                    Opportunity Details
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Enter what you know — leave fields blank for AI inference
                  </p>
                </div>
                <OpportunityForm onAnalyze={handleAnalyze} isLoading={isLoading} />
              </div>
            </div>

            {/* Right Panel - Output */}
            <div className="lg:col-span-7 space-y-4">
              {isLoading ? (
                <LoadingSkeleton />
              ) : result ? (
                <>
                  <AnalysisResults result={result} />

                  {/* Submit Button */}
                  <div className="bento-card">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">Save this analysis?</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Record this routing decision for future reference
                        </p>
                      </div>
                      <Button
                        onClick={handleSubmit}
                        disabled={isSaving}
                        className="bg-success hover:bg-success/90 text-success-foreground"
                      >
                        {isSaving ? (
                          <span className="flex items-center gap-2">
                            <span className="h-4 w-4 border-2 border-success-foreground/30 border-t-success-foreground rounded-full animate-spin" />
                            Saving...
                          </span>
                        ) : (
                          'Submit Analysis'
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bento-card min-h-[400px]">
                  <EmptyState />
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <p className="text-xs text-muted-foreground text-center">
            Analysis results are AI-generated recommendations. Always verify with relevant stakeholders.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
