import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Note: This error message cannot be translated as it occurs before the app initializes
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      high_scores: {
        Row: {
          id: string;
          topic: string;
          user_name: string;
          store_name: string;
          store_location: string;
          score: number;
          total_questions: number;
          time_taken: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          topic: string;
          user_name: string;
          store_name: string;
          store_location: string;
          score: number;
          total_questions: number;
          time_taken: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          topic?: string;
          user_name?: string;
          store_name?: string;
          store_location?: string;
          score?: number;
          total_questions?: number;
          time_taken?: number;
          created_at?: string;
        };
      };
    };
  };
}