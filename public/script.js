const API_BASE = 'http://localhost:3000/api/notes';
let editingNoteId = null;

// DOM elements
const noteForm = document.getElementById('noteForm');
const noteTitle = document.getElementById('noteTitle');
const noteText = document.getElementById('noteText');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const notesContainer = document.getElementById('notesContainer');
const messageContainer = document.getElementById('messageContainer');

// Utility functions
function showMessage(message, type = 'success') {
    messageContainer.innerHTML = `<div class="${type}">${message}</div>`;
    setTimeout(() => {
        messageContainer.innerHTML = '';
    }, 3000);
}

function clearForm() {
    noteForm.reset();
    editingNoteId = null;
    submitBtn.textContent = 'Add Note';
    cancelBtn.style.display = 'none';
}

// API functions
async function fetchNotes() {
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) throw new Error('Failed to fetch notes');
        return await response.json();
    } catch (error) {
        console.error('Error fetching notes:', error);
        throw error;
    }
}

async function createNote(noteData) {
    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(noteData)
        });
        if (!response.ok) throw new Error('Failed to create note');
        return await response.json();
    } catch (error) {
        console.error('Error creating note:', error);
        throw error;
    }
}

async function updateNote(id, noteData) {
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(noteData)
        });
        if (!response.ok) throw new Error('Failed to update note');
        return await response.json();
    } catch (error) {
        console.error('Error updating note:', error);
        throw error;
    }
}

async function deleteNote(id) {
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Failed to delete note');
        return true;
    } catch (error) {
        console.error('Error deleting note:', error);
        throw error;
    }
}

// UI functions
function renderNotes(notesArray) {
    if (notesArray.length === 0) {
        notesContainer.innerHTML = '<div class="loading">No notes yet. Create your first note above!</div>';
        return;
    }

    notesContainer.innerHTML = notesArray.map(note => `
        <div class="note-card">
            <div class="note-title">${escapeHtml(note.note_title)}</div>
            <div class="note-text">${escapeHtml(note.note_text)}</div>
            <div class="note-actions">
                <button class="btn btn-small btn-secondary" onclick="editNote(${note.id})">Edit</button>
                <button class="btn btn-small btn-danger" onclick="confirmDelete(${note.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function loadNotes() {
    try {
        notes = await fetchNotes();
        renderNotes(notes);
    } catch (error) {
        showMessage('Failed to load notes. Make sure the server is running.', 'error');
        notesContainer.innerHTML = '<div class="loading">Error loading notes</div>';
    }
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        noteTitle.value = note.note_title;
        noteText.value = note.note_text;
        editingNoteId = id;
        submitBtn.textContent = 'Update Note';
        cancelBtn.style.display = 'inline-block';
        noteTitle.focus();
    }
}

function confirmDelete(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        deleteNoteById(id);
    }
}

async function deleteNoteById(id) {
    try {
        await deleteNote(id);
        showMessage('Note deleted successfully!');
        loadNotes();
    } catch (error) {
        showMessage('Failed to delete note', 'error');
    }
}

// Event listeners
noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const noteData = {
        note_title: noteTitle.value.trim(),
        note_text: noteText.value.trim()
    };

    try {
        if (editingNoteId) {
            await updateNote(editingNoteId, noteData);
            showMessage('Note updated successfully!');
        } else {
            await createNote(noteData);
            showMessage('Note created successfully!');
        }
        clearForm();
        loadNotes();
    } catch (error) {
        showMessage('Failed to save note', 'error');
    }
});

cancelBtn.addEventListener('click', clearForm);

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    loadNotes();
});
