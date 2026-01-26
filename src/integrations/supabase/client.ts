import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Replace these with your actual Supabase project credentials
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Database types for TypeScript
export interface Database {
  public: {
    Tables: {
      opportunity_analyses: {
        Row: {
          id: string;
          created_at: string;
          opportunity_type: string;
          strategy_type: string;
          region: string | null;
          arr: number;
          arr_currency: string;
          technical_complexity: string;
          opportunity_url: string | null;
          use_case_clarity: string;
          growth_potential: string;
          strategic_context: string | null;
          recommendation: string;
          total_score: number;
          confidence_score: number;
          scoring_breakdown: string;
          reasoning_points: string;
          assumptions: string;
          gaps: string;
          can_proceed: boolean;
          customer_account_name: string | null;
          estimated_close_date: string | null;
          competitors: string[];
        };
        Insert: Omit<Database['public']['Tables']['opportunity_analyses']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['opportunity_analyses']['Insert']>;
      };
    };
  };
}
