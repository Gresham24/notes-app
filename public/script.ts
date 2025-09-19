interface Note {
  id: number;
  created_at: string;
  note_title: string;
  note_text: string;
}

const API_BASE = `${window.location.origin}/api/notes`;
let editingNoteId: number | null = null;
let notes: Note[] = [];
let isSearchActive: boolean = false;

// DOM elements
const noteForm = document.getElementById("noteForm") as HTMLFormElement | null;
const noteTitle = document.getElementById(
    "noteTitle"
) as HTMLInputElement | null;
const noteText = document.getElementById(
    "noteText"
) as HTMLTextAreaElement | null;
const submitBtn = document.getElementById(
    "submitBtn"
) as HTMLButtonElement | null;
const cancelBtn = document.getElementById(
    "cancelBtn"
) as HTMLButtonElement | null;
const notesContainer = document.getElementById(
    "notesContainer"
) as HTMLDivElement | null;
const messageContainer = document.getElementById(
    "messageContainer"
) as HTMLDivElement | null;
const searchForm = document.getElementById(
    "searchNotesForm"
) as HTMLFormElement | null;
const searchInput = document.getElementById(
    "searchInput"
) as HTMLInputElement | null;

// Utility functions
function showMessage(
    message: string,
    type: "success" | "error" = "success"
): void {
    const bgColor =
        type === "success"
            ? "bg-green-50 border-green-200 text-green-800"
            : "bg-red-50 border-red-200 text-red-800";
    const icon =
        type === "success"
            ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
            : '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path></svg>';
    if (messageContainer !== null) {
        messageContainer.innerHTML = `
      <div class="flex items-center gap-3 p-4 rounded-xl border ${bgColor}">
          ${icon}
          <span class="font-medium">${message}</span>
      </div>
  `;
        setTimeout(() => {
            messageContainer.innerHTML = "";
        }, 3000);
    }
}

function clearForm(): void {
    noteForm?.reset();
    editingNoteId = null;
    if (submitBtn) {
        submitBtn.textContent = "Add Note";
    }
    if (cancelBtn) {
        cancelBtn.classList.add("hidden");
    }
}

// API functions
async function fetchNotes(): Promise<Note[]> {
    try {
        const response: Response = await fetch(API_BASE);
        if (!response.ok) throw new Error("Failed to fetch notes");
        return await response.json();
    } catch (error) {
        console.error("Error fetching notes:", error);
        throw error;
    }
}

//********  CONTINUE CONVERSTIONS HERE *********//

async function createNote(
    noteData: Omit<Note, "id" | "created_at">
): Promise<Note> {
    try {
        const response: Response = await fetch(API_BASE, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(noteData),
        });
        if (!response.ok) throw new Error("Failed to create note");
        return await response.json();
    } catch (error) {
        console.error("Error creating note:", error);
        throw error;
    }
}

async function updateNote(
    id: number,
    noteData: Partial<Omit<Note, "id" | "created_at">>
): Promise<Note> {
    try {
        const response: Response = await fetch(`${API_BASE}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(noteData),
        });
        if (!response.ok) throw new Error("Failed to update note");
        return await response.json();
    } catch (error) {
        console.error("Error updating note:", error);
        throw error;
    }
}

async function deleteNote(id: number): Promise<boolean> {
    try {
        const response: Response = await fetch(`${API_BASE}/${id}`, {
            method: "DELETE",
        });
        if (!response.ok) throw new Error("Failed to delete note");
        return true;
    } catch (error) {
        console.error("Error deleting note:", error);
        throw error;
    }
}

async function searchNotes(query: string): Promise<Note[]> {
    try {
        const response = await fetch(
            `${API_BASE}/search?q=${encodeURIComponent(query)}`
        );
        if (!response.ok) throw new Error("Failed to search notes");
        return await response.json();
    } catch (error) {
        console.error("Error searching notes:", error);
        throw error;
    }
}

// UI functions
function renderNotes(notesArray: Note[]): void {
    if (notesArray.length === 0) {
        const emptyMessage = isSearchActive
            ? {
                  title: "No matching notes",
                  subtitle: "Try a different search term",
              }
            : {
                  title: "No notes yet",
                  subtitle: "Create your first note above!",
              };
        if (notesContainer) {
            notesContainer.innerHTML = notesArray.length === 0 ? `
      <div class="col-span-full flex items-center justify-center py-12 text-gray-500">
          <div class="text-center">
              <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              <p class="text-xl font-medium text-gray-400 mb-2">${
                  emptyMessage.title
              }</p>
              <p class="text-gray-400">${emptyMessage.subtitle}</p>
              ${
                  isSearchActive
                      ? '<button onclick="clearSearch()" class="mt-4 text-primary-600 hover:text-primary-700 font-medium">Clear search</button>'
                      : ""
              }
          </div>
      </div>
  ` : notesContainer.innerHTML;
        }
        return;
    }

    if (notesContainer) {
        notesContainer.innerHTML = notesArray
            .map((note: Note) => {
                const isLongText = note.note_text.length > 200;
                const truncatedText = isLongText
                    ? note.note_text.substring(0, 200) + "..."
                    : note.note_text;

                return `
        <div class="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1 group">
            <div class="mb-4">
                <h3 class="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">${escapeHtml(
                    note.note_title
                )}</h3>
                <div class="text-gray-600 text-sm leading-relaxed">
                    <p id="note-text-${note.id}" class="note-text">${escapeHtml(
                    truncatedText
                )}</p>
                    ${
                        isLongText
                            ? `
                        <p id="note-text-full-${
                            note.id
                        }" class="note-text-full hidden">${escapeHtml(
                                  note.note_text
                              )}</p>
                        <button onclick="toggleNoteExpansion(${note.id})" 
                                class="text-primary-600 hover:text-primary-700 font-medium mt-2 flex items-center transition-colors duration-200"
                                style="font-size: 12px; line-height: 1;">
                            <span id="toggle-text-${note.id}">Show more</span>
                            <svg id="toggle-icon-${
                                note.id
                            }" class="transition-transform duration-200" style="width: 20px; height: 20px;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                        </button>
                    `
                            : ""
                    }
                </div>
            </div>
            <div class="flex gap-2 pt-4 border-t border-gray-100">
                <button onclick="editNote(${note.id})" 
                        class="flex-1 bg-primary-50 hover:bg-primary-100 text-primary-600 font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 01-2 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                    Edit
                </button>
                <button onclick="confirmDelete(${note.id})" 
                        class="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                    Delete
                </button>
            </div>
        </div>
        `;
            })
            .join("");
    }
}

function escapeHtml(text: string): string {
    const div: HTMLDivElement = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

async function loadNotes(): Promise<void> {
    try {
        notes = await fetchNotes();
        renderNotes(notes);
    } catch (error) {
        showMessage(
            "Failed to load notes. Make sure the server is running.",
            "error"
        );
        if (notesContainer) {
            notesContainer.innerHTML = `
            <div class="col-span-full flex items-center justify-center py-12 text-red-500">
                <div class="text-center">
                    <svg class="w-16 h-16 mx-auto mb-4 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                    </svg>
                    <p class="text-xl font-medium mb-2">Error loading notes</p>
                    <p class="text-red-400">Please check your connection</p>
                </div>
            </div>
        `;
        }
    }
}

function editNote(id: number): void {
    const note = notes.find((n: Note) => n.id === id);
    if (note) {
        if (noteTitle) {
            noteTitle.value = note.note_title;
        }
        if (noteText) {
            noteText.value = note.note_text;
        }
        editingNoteId = id;
        if (submitBtn) {
            submitBtn.textContent = "Update Note";
        }
        if (cancelBtn) {
            cancelBtn.classList.remove("hidden");
        }
        if (noteTitle) {
            noteTitle.focus();
        }

        // Scroll to form
        if (document.querySelector(".bg-white.rounded-2xl.shadow-lg.p-6")) {
            document
                .querySelector(".bg-white.rounded-2xl.shadow-lg.p-6")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
        }
    }
}

function confirmDelete(id: number): void {
    if (confirm("Are you sure you want to delete this note?")) {
        deleteNoteById(id);
    }
}

async function deleteNoteById(id: number): Promise<void> {
    try {
        await deleteNote(id);
        showMessage("Note deleted successfully!");
        loadNotes();
    } catch (error) {
        showMessage("Failed to delete note", "error");
    }
}

function toggleNoteExpansion(id: number): void {
    const truncatedElement = document.getElementById(
        `note-text-${id}`
    ) as HTMLParagraphElement | null;
    const fullElement = document.getElementById(
        `note-text-full-${id}`
    ) as HTMLParagraphElement | null;
    const toggleText = document.getElementById(
        `toggle-text-${id}`
    ) as HTMLSpanElement | null;
    const toggleIcon = document.getElementById(
        `toggle-icon-${id}`
    ) as HTMLElement | null;

    if (truncatedElement?.classList.contains("hidden")) {
        // Currently showing full, switch to truncated
        truncatedElement?.classList.remove("hidden");
        fullElement?.classList.add("hidden");
        if (toggleText) {
            toggleText.textContent = "Show more";
        }
        if (toggleIcon) {
            toggleIcon.style.transform = "rotate(0deg)";
        }
    } else {
        // Currently showing truncated, switch to full
        truncatedElement?.classList.add("hidden");
        fullElement?.classList.remove("hidden");
        if (toggleText) {
            toggleText.textContent = "Show less";
        }
        if (toggleIcon) {
            toggleIcon.style.transform = "rotate(180deg)";
        }
    }
}

async function performSearch(query: string): Promise<void> {
    if (!query.trim()) {
        clearSearch();
        return;
    }

    try {
        isSearchActive = true;
        const searchResults = await searchNotes(query.trim());
        renderNotes(searchResults);
        showMessage(`Found ${searchResults.length} notes matching "${query}"`);
    } catch (error) {
        showMessage("Failed to search notes", "error");
        console.error("Search error:", error);
    }
}

function clearSearch(): void {
    isSearchActive = false;
    if (searchInput) {
        searchInput.value = "";
    }
    renderNotes(notes);
    showMessage("Search cleared. Showing all notes.");
}

// Event listeners
noteForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const noteData = {
        note_title: noteTitle?.value.trim(),
        note_text: noteText?.value.trim(),
    };

    try {
        if (editingNoteId) {
            await updateNote(editingNoteId, noteData);
            showMessage("Note updated successfully!");
        } else {
            await createNote(noteData as Omit<Note, "id" | "created_at">);
            showMessage("Note created successfully!");
        }
        clearForm();
        loadNotes();
    } catch (error) {
        showMessage("Failed to save note", "error");
    }
});

cancelBtn?.addEventListener("click", clearForm);

// Search form event listener
searchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const query: string = searchInput?.value.trim() || "";
    performSearch(query);
});

// Real-time search as user types
searchInput?.addEventListener("input", (e) => {
    const query: string = (e.target as HTMLInputElement).value.trim();
    if (query === "") {
        clearSearch();
    }
});

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
    loadNotes();
});

// Expose only functions used by inline handlers
;(window as any).editNote = editNote;
;(window as any).confirmDelete = confirmDelete;
;(window as any).toggleNoteExpansion = toggleNoteExpansion;
;(window as any).clearSearch = clearSearch;
