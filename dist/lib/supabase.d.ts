import 'dotenv/config';
import { SupabaseClient } from '@supabase/supabase-js';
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
declare const supabase: SupabaseClient<any, "public", "public", any, any>;
export default supabase;
//# sourceMappingURL=supabase.d.ts.map