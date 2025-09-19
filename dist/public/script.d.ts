interface Note {
    id: number;
    created_at: string;
    note_title: string;
    note_text: string;
}
declare const API_BASE: string;
declare let editingNoteId: number | null;
declare let notes: Note[];
declare let isSearchActive: boolean;
declare const noteForm: HTMLFormElement | null;
declare const noteTitle: HTMLInputElement | null;
declare const noteText: HTMLTextAreaElement | null;
declare const submitBtn: HTMLButtonElement | null;
declare const cancelBtn: HTMLButtonElement | null;
declare const notesContainer: HTMLDivElement | null;
declare const messageContainer: HTMLDivElement | null;
declare const searchForm: HTMLFormElement | null;
declare const searchInput: HTMLInputElement | null;
declare function showMessage(message: string, type?: "success" | "error"): void;
declare function clearForm(): void;
declare function fetchNotes(): Promise<Note[]>;
declare function createNote(noteData: Omit<Note, "id" | "created_at">): Promise<Note>;
declare function updateNote(id: number, noteData: Partial<Omit<Note, "id" | "created_at">>): Promise<Note>;
declare function deleteNote(id: number): Promise<boolean>;
declare function searchNotes(query: string): Promise<Note[]>;
declare function renderNotes(notesArray: Note[]): void;
declare function escapeHtml(text: string): string;
declare function loadNotes(): Promise<void>;
declare function editNote(id: number): void;
declare function confirmDelete(id: number): void;
declare function deleteNoteById(id: number): Promise<void>;
declare function toggleNoteExpansion(id: number): void;
declare function performSearch(query: string): Promise<void>;
declare function clearSearch(): void;
//# sourceMappingURL=script.d.ts.map