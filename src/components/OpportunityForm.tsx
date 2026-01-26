import { useState } from 'react';
import { Play, Plus, X } from 'lucide-react';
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.opportunityType || !formData.strategyType || !formData.arr ||
        !formData.arrCurrency || !formData.technicalComplexity ||
        !formData.useCaseClarity || !formData.growthPotential) {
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
    if (competitor.trim()) {
      setFormData(prev => ({
        ...prev,
        competitors: [...(prev.competitors || []), competitor.trim()],
      }));
      setCompetitor('');
    }
  };

  const removeCompetitor = (index: number) => {
    setFormData(prev => ({
      ...prev,
      competitors: (prev.competitors || []).filter((_, i) => i !== index),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Row 1: Opportunity Type & Strategy */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Opportunity Type</Label>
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
          <Label className="text-xs">Strategy</Label>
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
          <Label className="text-xs">Customer Account (optional)</Label>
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
          <Label className="text-xs">Region (optional)</Label>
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
          <Label className="text-xs">Annual Recurring Revenue (ARR)</Label>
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
      </div>

      {/* Row 3: Complexity, Clarity, Growth */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Complexity</Label>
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
          <Label className="text-xs">Use Case Clarity</Label>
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
          <Label className="text-xs">Growth Potential</Label>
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
          <Label className="text-xs">Opportunity URL (optional)</Label>
          <Input
            type="url"
            value={formData.opportunityUrl || ''}
            onChange={e =>
              setFormData(prev => ({ ...prev, opportunityUrl: e.target.value }))
            }
            placeholder="https://..."
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Est. Close Date (optional)</Label>
          <Input
            type="date"
            value={formData.estimatedCloseDate || ''}
            onChange={e =>
              setFormData(prev => ({ ...prev, estimatedCloseDate: e.target.value }))
            }
            className="h-9 text-xs"
          />
        </div>
      </div>

      {/* Competitors */}
      <div className="space-y-1.5">
        <Label className="text-xs">Competitors (optional)</Label>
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
        <Label className="text-xs">Strategic Context (optional)</Label>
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
  );
}
