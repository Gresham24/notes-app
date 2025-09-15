# Notes API - Practice Project

A simple Node.js HTTP server for managing notes. This project uses pure Node.js without external frameworks.

## TODO List

### 1. Data Management
- [ ] Create functions for CRUD operations in `data.js`:
  - [ ] `addNote(note)` - Add new note
  - [ ] `updateNote(id, updates)` - Update existing note
  - [ ] `deleteNote(id)` - Delete note
  - [ ] `getNoteById(id)` - Get specific note
- [ ] Add input validation
- [ ] Add proper error handling

### 2. Server Improvements
- [ ] Add input validation middleware
- [ ] Improve error handling and status codes
- [ ] Add logging for debugging

### 3. Testing & Validation
- [ ] Test all endpoints with Postman or curl
- [ ] Validate error responses
- [ ] Test edge cases (invalid IDs, missing data, etc.)

## Current Data Structure

```javascript
{
  id: 1693000000001,
  note_title: "Buy groceries",
  note_text: "bananas, oranges, meat, cheese",
}
```

## API Endpoints

- `GET /api/notes` - Get all notes ✅
- `POST /api/notes` - Create a new note ✅
- `GET /api/notes/:id` - Get a specific note ✅
- `PUT /api/notes/:id` - Update a note ✅
- `DELETE /api/notes/:id` - Delete a note ✅

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Server runs on http://localhost:3000

## File Structure

```
scrimba-exercise/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── script.js           # JavaScript functionality
├── server.js           # Node.js server
├── data.js             # Sample data
├── package.json        # Dependencies
└── README.md           # Documentation
```

