import type { Note } from './supabase.js';
export declare function listNotes(): Promise<Note[]>;
export declare function createNote(noteData: Omit<Note, 'id' | 'created_at'>): Promise<Note>;
export declare function updateNote(id: number, patch: Partial<Omit<Note, 'id' | 'created_at'>>): Promise<Note>;
export declare function deleteNote(id: number): Promise<{
    ok: boolean;
}>;
export declare function searchNotes(query: string): Promise<Note[]>;
//# sourceMappingURL=notes.d.ts.map