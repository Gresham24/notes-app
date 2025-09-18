

import 'dotenv/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Define the database schema types
export interface Note {
  id: number;
  created_at: string;
  note_title: string;
  note_text: string;
}

export interface Database {
  public: {
    Tables: {
      NotesDB: {
        Row: Note;
        Insert: Omit<Note, 'id' | 'created_at'>;
        Update: Partial<Omit<Note, 'id'>>;
      };
    };
  };
}

// Ensure environment variables are defined
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  { auth: { persistSession: false } }
);

export default supabase;