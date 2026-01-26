import { useState } from 'react';
import { Play, Plus, X, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  OpportunityInput,
  OpportunityType,
  StrategyType,
  TechnicalComplexity,
  UseCaseClarity,
  GrowthPotential,
  Currency,
  Region,
} from '@/types/opportunity';
import { formatCurrency } from '@/lib/utils';

interface OpportunityFormProps {
  onAnalyze: (input: OpportunityInput) => void;
  isLoading: boolean;
}

// Field guidance tooltips
const fieldGuidance = {
  opportunityType: `• New Business: First-time customer, no existing relationship
• Expansion: Existing customer adding products/seats
• Renewal: Contract renewal for existing customer
• Migration: Moving from competitor or legacy system`,
  strategy: `• Land: Initial deal to establish foothold
• Expand: Grow within existing account
• Retain: Prevent churn, maintain relationship
• Win Back: Re-engage churned customer`,
  customer: `Enter the company name as it appears in your CRM. This helps track history and identify patterns across opportunities.`,
  region: `Select the primary region for delivery and support. This affects partner availability and resource allocation.`,
  arr: `Annual Recurring Revenue - the yearly contract value.
Consider:
• Include all recurring components
• Exclude one-time fees
• Use expected value, not best-case`,
  complexity: `Assess technical implementation difficulty:
• Low: Standard config, minimal customization
• Medium: Some integration, moderate customization
• High: Complex integrations, significant dev work
• Very High: Multi-system, enterprise-wide change`,
  clarity: `How well-defined are the customer's requirements?
• Very Clear: Detailed specs, defined success criteria
• Clear: Good understanding, minor gaps
• Partial: General direction, needs discovery
• Unclear: Vague needs, significant scoping required`,
  growth: `Evaluate the account's expansion potential:
• Exceptional: Large org, multiple use cases, strong exec sponsor
• High: Clear expansion path, growing company
• Moderate: Some growth opportunity, stable business
• Limited: Small org or saturated use case`,
  url: `Link to the opportunity in Salesforce, HubSpot, or your CRM. Enables quick reference and verification.`,
  closeDate: `When do you expect the deal to close? This helps prioritize partner resources and capacity planning.`,
  competitors: `Who else is the customer evaluating? Include direct competitors and alternative approaches (e.g., "build in-house").`,
  context: `Add any relevant background:
• Why is the customer looking now?
• Key stakeholders and their priorities
• Budget constraints or timeline pressures
• Previous interactions or history`,
};

function FieldLabel({ label, tooltip, optional = false }: { label: string; tooltip: string; optional?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <Label className="text-xs">
        {label}{optional && ' (optional)'}
      </Label>
      <Tooltip>
        <TooltipTrigger asChild>
          <HelpCircle className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground cursor-help" />
        </TooltipTrigger>
        <TooltipContent
          side="right"
          align="start"
          sideOffset={8}
          className="max-w-[250px] text-xs whitespace-pre-line z-50"
        >
          {tooltip}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

const opportunityTypes: { value: OpportunityType; label: string }[] = [
  { value: 'new_business', label: 'New Business' },
  { value: 'expansion', label: 'Expansion' },
  { value: 'renewal', label: 'Renewal' },
  { value: 'migration', label: 'Migration' },
];

const strategyTypes: { value: StrategyType; label: string }[] = [
  { value: 'land', label: 'Land' },
  { value: 'expand', label: 'Expand' },
  { value: 'retain', label: 'Retain' },
  { value: 'win_back', label: 'Win Back' },
];

const regions: { value: Region; label: string }[] = [
  { value: 'north_america', label: 'North America' },
  { value: 'emea', label: 'EMEA' },
  { value: 'apac', label: 'APAC' },
  { value: 'latam', label: 'LATAM' },
];

const currencies: { value: Currency; label: string }[] = [
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'GBP', label: 'GBP' },
  { value: 'JPY', label: 'JPY' },
  { value: 'AUD', label: 'AUD' },
  { value: 'CAD', label: 'CAD' },
];

const complexityLevels: { value: TechnicalComplexity; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'very_high', label: 'Very High' },
];

const clarityLevels: { value: UseCaseClarity; label: string }[] = [
  { value: 'unclear', label: 'Unclear' },
  { value: 'partial', label: 'Partial' },
  { value: 'clear', label: 'Clear' },
  { value: 'very_clear', label: 'Very Clear' },
];

const growthLevels: { value: GrowthPotential; label: string }[] = [
  { value: 'limited', label: 'Limited' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'high', label: 'High' },
  { value: 'exceptional', label: 'Exceptional' },
];

interface ValidationErrors {
  arr?: string;
  opportunityUrl?: string;
  estimatedCloseDate?: string;
  competitor?: string;
}

const MIN_ARR = 1000;

function isValidUrl(urlString: string): boolean {
  try {
    new URL(urlString);
    return true;
  } catch {
    return false;
  }
}

function isFutureDate(dateString: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const inputDate = new Date(dateString);
  return inputDate >= today;
}

export function OpportunityForm({ onAnalyze, isLoading }: OpportunityFormProps) {
  const [formData, setFormData] = useState<Partial<OpportunityInput>>({
    opportunityType: 'new_business',
    strategyType: 'land',
    arr: 50000,
    arrCurrency: 'USD',
    technicalComplexity: 'medium',
    useCaseClarity: 'clear',
    growthPotential: 'moderate',
  });
  const [competitor, setCompetitor] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    // Validate ARR
    if (!formData.arr || formData.arr < MIN_ARR) {
      newErrors.arr = `ARR must be at least ${formatCurrency(MIN_ARR, formData.arrCurrency)}`;
    }

    // Validate URL if provided
    if (formData.opportunityUrl && !isValidUrl(formData.opportunityUrl)) {
      newErrors.opportunityUrl = 'Please enter a valid URL (e.g., https://example.com)';
    }

    // Validate date if provided
    if (formData.estimatedCloseDate && !isFutureDate(formData.estimatedCloseDate)) {
      newErrors.estimatedCloseDate = 'Close date must be today or in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.opportunityType || !formData.strategyType || !formData.arr ||
        !formData.arrCurrency || !formData.technicalComplexity ||
        !formData.useCaseClarity || !formData.growthPotential) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    onAnalyze({
      opportunityType: formData.opportunityType,
      strategyType: formData.strategyType,
      region: formData.region,
      arr: formData.arr,
      arrCurrency: formData.arrCurrency,
      technicalComplexity: formData.technicalComplexity,
      opportunityUrl: formData.opportunityUrl,
      useCaseClarity: formData.useCaseClarity,
      growthPotential: formData.growthPotential,
      strategicContext: formData.strategicContext,
      customerAccountName: formData.customerAccountName,
      estimatedCloseDate: formData.estimatedCloseDate,
      competitors: formData.competitors,
    });
  };

  const addCompetitor = () => {
    const trimmed = competitor.trim();
    if (!trimmed) return;

    // Check for duplicates (case-insensitive)
    const isDuplicate = (formData.competitors || []).some(
      c => c.toLowerCase() === trimmed.toLowerCase()
    );

    if (isDuplicate) {
      setErrors(prev => ({ ...prev, competitor: 'This competitor is already added' }));
      return;
    }

    setErrors(prev => ({ ...prev, competitor: undefined }));
    setFormData(prev => ({
      ...prev,
      competitors: [...(prev.competitors || []), trimmed],
    }));
    setCompetitor('');
  };

  const removeCompetitor = (index: number) => {
    setFormData(prev => ({
      ...prev,
      competitors: (prev.competitors || []).filter((_, i) => i !== index),
    }));
  };

  return (
    <TooltipProvider delayDuration={200}>
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Row 1: Opportunity Type & Strategy */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <FieldLabel label="Opportunity Type" tooltip={fieldGuidance.opportunityType} />
          <Select
            value={formData.opportunityType}
            onValueChange={(value: OpportunityType) =>
              setFormData(prev => ({ ...prev, opportunityType: value }))
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {opportunityTypes.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <FieldLabel label="Strategy" tooltip={fieldGuidance.strategy} />
          <Select
            value={formData.strategyType}
            onValueChange={(value: StrategyType) =>
              setFormData(prev => ({ ...prev, strategyType: value }))
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {strategyTypes.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 2: Customer & Region */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <FieldLabel label="Customer Account" tooltip={fieldGuidance.customer} optional />
          <Input
            value={formData.customerAccountName || ''}
            onChange={e =>
              setFormData(prev => ({ ...prev, customerAccountName: e.target.value }))
            }
            placeholder="Acme Corp"
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <FieldLabel label="Region" tooltip={fieldGuidance.region} optional />
          <Select
            value={formData.region || ''}
            onValueChange={(value: Region) =>
              setFormData(prev => ({ ...prev, region: value }))
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select region" />
            </SelectTrigger>
            <SelectContent>
              {regions.map(region => (
                <SelectItem key={region.value} value={region.value}>
                  {region.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ARR Slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <FieldLabel label="Annual Recurring Revenue (ARR)" tooltip={fieldGuidance.arr} />
          <div className="flex items-center gap-2">
            <Select
              value={formData.arrCurrency}
              onValueChange={(value: Currency) =>
                setFormData(prev => ({ ...prev, arrCurrency: value }))
              }
            >
              <SelectTrigger className="h-7 w-20 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map(currency => (
                  <SelectItem key={currency.value} value={currency.value}>
                    {currency.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm font-medium text-foreground min-w-[80px] text-right">
              {formatCurrency(formData.arr || 0, formData.arrCurrency)}
            </span>
          </div>
        </div>
        <Slider
          value={[formData.arr || 0]}
          onValueChange={([value]) => setFormData(prev => ({ ...prev, arr: value }))}
          min={0}
          max={1000000}
          step={5000}
          className="py-2"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>$0</span>
          <span>$250K</span>
          <span>$500K</span>
          <span>$750K</span>
          <span>$1M+</span>
        </div>
        {errors.arr && (
          <p className="text-xs text-destructive mt-1">{errors.arr}</p>
        )}
      </div>

      {/* Row 3: Complexity, Clarity, Growth */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <FieldLabel label="Complexity" tooltip={fieldGuidance.complexity} />
          <Select
            value={formData.technicalComplexity}
            onValueChange={(value: TechnicalComplexity) =>
              setFormData(prev => ({ ...prev, technicalComplexity: value }))
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {complexityLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <FieldLabel label="Use Case Clarity" tooltip={fieldGuidance.clarity} />
          <Select
            value={formData.useCaseClarity}
            onValueChange={(value: UseCaseClarity) =>
              setFormData(prev => ({ ...prev, useCaseClarity: value }))
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {clarityLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <FieldLabel label="Growth Potential" tooltip={fieldGuidance.growth} />
          <Select
            value={formData.growthPotential}
            onValueChange={(value: GrowthPotential) =>
              setFormData(prev => ({ ...prev, growthPotential: value }))
            }
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {growthLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Optional Fields */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <FieldLabel label="Opportunity URL" tooltip={fieldGuidance.url} optional />
          <Input
            type="url"
            value={formData.opportunityUrl || ''}
            onChange={e => {
              setFormData(prev => ({ ...prev, opportunityUrl: e.target.value }));
              if (errors.opportunityUrl) {
                setErrors(prev => ({ ...prev, opportunityUrl: undefined }));
              }
            }}
            placeholder="https://..."
            className={`h-9 text-xs ${errors.opportunityUrl ? 'border-destructive' : ''}`}
          />
          {errors.opportunityUrl && (
            <p className="text-xs text-destructive">{errors.opportunityUrl}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <FieldLabel label="Est. Close Date" tooltip={fieldGuidance.closeDate} optional />
          <Input
            type="date"
            value={formData.estimatedCloseDate || ''}
            onChange={e => {
              setFormData(prev => ({ ...prev, estimatedCloseDate: e.target.value }));
              if (errors.estimatedCloseDate) {
                setErrors(prev => ({ ...prev, estimatedCloseDate: undefined }));
              }
            }}
            className={`h-9 text-xs ${errors.estimatedCloseDate ? 'border-destructive' : ''}`}
          />
          {errors.estimatedCloseDate && (
            <p className="text-xs text-destructive">{errors.estimatedCloseDate}</p>
          )}
        </div>
      </div>

      {/* Competitors */}
      <div className="space-y-1.5">
        <FieldLabel label="Competitors" tooltip={fieldGuidance.competitors} optional />
        <div className="flex gap-2">
          <Input
            value={competitor}
            onChange={e => setCompetitor(e.target.value)}
            placeholder="Add competitor"
            className="h-9 text-xs"
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCompetitor();
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCompetitor}
            className="h-9 px-3"
          >
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>
        {formData.competitors && formData.competitors.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {formData.competitors.map((comp, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-md"
              >
                {comp}
                <button
                  type="button"
                  onClick={() => removeCompetitor(index)}
                  className="hover:text-destructive"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Strategic Context */}
      <div className="space-y-1.5">
        <FieldLabel label="Strategic Context" tooltip={fieldGuidance.context} optional />
        <Textarea
          value={formData.strategicContext || ''}
          onChange={e =>
            setFormData(prev => ({ ...prev, strategicContext: e.target.value }))
          }
          placeholder="Any additional context about this opportunity..."
          className="min-h-[60px] text-xs resize-none"
        />
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full bg-interactive hover:bg-interactive/90 text-interactive-foreground"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 border-2 border-interactive-foreground/30 border-t-interactive-foreground rounded-full animate-spin" />
            Analyzing...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Play className="w-4 h-4" />
            Run Analysis
          </span>
        )}
      </Button>
    </form>
    </TooltipProvider>
  );
}
