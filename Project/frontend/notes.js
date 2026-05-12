let allNotes = [];
let editingId = null;

document.addEventListener('DOMContentLoaded', loadNotes);

// Event listeners
document.getElementById('searchInput').addEventListener('input', applyFilters);
document.getElementById('subjectFilter').addEventListener('change', applyFilters);
document.getElementById('pinnedFilter').addEventListener('change', applyFilters);
document.getElementById('addNoteBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('cancelBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('noteForm').addEventListener('submit', saveNote);

async function loadNotes() {
    try {
        const response = await fetch('../backend/api.php?action=get_notes');
        const data = await response.json();
        
        if (data.success) {
            allNotes = data.notes;
            populateSubjectFilter();
            displayNotes(allNotes);
            updateStats();
        } else {
            document.getElementById('notesList').innerHTML = '<div class="loading">Failed to load notes</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('notesList').innerHTML = '<div class="loading">Error loading notes</div>';
    }
}

function populateSubjectFilter() {
    const subjects = [...new Set(allNotes.map(note => note.subject))];
    const subjectFilter = document.getElementById('subjectFilter');
    
    // Keep the "All Subjects" option and add subjects
    const currentOptions = Array.from(subjectFilter.options).slice(1);
    currentOptions.forEach(option => option.remove());
    
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        subjectFilter.appendChild(option);
    });
}

function displayNotes(notes) {
    const container = document.getElementById('notesList');
    
    if (notes.length === 0) {
        container.innerHTML = '<div class="loading">No study notes found</div>';
        return;
    }
    
    container.innerHTML = notes.map(note => `
        <div class="resource-card note-card ${note.is_pinned == 1 ? 'pinned' : ''}">
            <div class="resource-actions">
                <button class="action-btn pin-btn ${note.is_pinned == 1 ? 'active' : ''}" onclick="togglePin(${note.id})">📌</button>
                <button class="action-btn edit-btn" onclick="editNote(${note.id})">✏️</button>
                <button class="action-btn delete-btn" onclick="deleteNote(${note.id})">🗑️</button>
            </div>
            <h3>${note.title}</h3>
            <div class="resource-subject">${note.subject}</div>
            <div class="note-content">${formatNoteContent(note.content)}</div>
            ${note.tags ? `<div class="note-tags">${formatTags(note.tags)}</div>` : ''}
            <div class="note-meta">
                <span>📅 ${formatDate(note.created_at)}</span>
                ${note.updated_at !== note.created_at ? `<span>✏️ ${formatDate(note.updated_at)}</span>` : ''}
            </div>
        </div>
    `).join('');
}

function updateStats() {
    const total = allNotes.length;
    const pinned = allNotes.filter(n => n.is_pinned == 1).length;
    const subjects = new Set(allNotes.map(n => n.subject)).size;
    
    document.getElementById('totalNotes').textContent = total;
    document.getElementById('pinnedNotes').textContent = pinned;
    document.getElementById('uniqueSubjects').textContent = subjects;
}

function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const subjectFilter = document.getElementById('subjectFilter').value;
    const pinnedFilter = document.getElementById('pinnedFilter').value;
    
    let filtered = allNotes;
    
    if (searchTerm) {
        filtered = filtered.filter(note => 
            note.title.toLowerCase().includes(searchTerm) ||
            note.subject.toLowerCase().includes(searchTerm) ||
            note.content.toLowerCase().includes(searchTerm) ||
            (note.tags && note.tags.toLowerCase().includes(searchTerm))
        );
    }
    
    if (subjectFilter) {
        filtered = filtered.filter(note => note.subject === subjectFilter);
    }
    
    if (pinnedFilter === 'true') {
        filtered = filtered.filter(note => note.is_pinned == 1);
    }
    
    displayNotes(filtered);
}

function formatNoteContent(content) {
    // Preserve line breaks and format code blocks
    return content
        .replace(/\n/g, '<br>')
        .replace(/```(.*?)```/gs, '<pre class="code-block">$1</pre>')
        .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
}

function formatTags(tagsString) {
    if (!tagsString) return '';
    
    return tagsString.split(',').map(tag => 
        `<span class="tag">${tag.trim()}</span>`
    ).join('');
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString();
}

function toggleAddForm(editing = false) {
    const form = document.getElementById('addForm');
    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');
    
    if (form.style.display === 'none' || !form.style.display) {
        form.style.display = 'block';
        if (editing) {
            formTitle.textContent = 'Edit Study Note';
            submitBtn.textContent = 'Update Note';
        } else {
            formTitle.textContent = 'Add Study Note';
            submitBtn.textContent = 'Add Note';
            editingId = null;
        }
    } else {
        form.style.display = 'none';
        document.getElementById('noteForm').reset();
        editingId = null;
    }
}

function editNote(id) {
    const note = allNotes.find(n => n.id == id);
    if (!note) return;
    
    editingId = id;
    document.getElementById('title').value = note.title;
    document.getElementById('subject').value = note.subject;
    document.getElementById('content').value = note.content;
    document.getElementById('tags').value = note.tags || '';
    
    toggleAddForm(true);
}

async function deleteNote(id) {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    const formData = new FormData();
    formData.append('action', 'delete_note');
    formData.append('id', id);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadNotes();
        } else {
            alert('Error deleting note: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting note');
    }
}

async function togglePin(id) {
    const formData = new FormData();
    formData.append('action', 'toggle_pin');
    formData.append('id', id);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadNotes();
        } else {
            alert('Error updating pin status: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating pin status');
    }
}

async function saveNote(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('action', editingId ? 'update_note' : 'add_note');
    if (editingId) formData.append('id', editingId);
    formData.append('title', document.getElementById('title').value);
    formData.append('subject', document.getElementById('subject').value);
    formData.append('content', document.getElementById('content').value);
    formData.append('tags', document.getElementById('tags').value);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            toggleAddForm();
            loadNotes();
        } else {
            alert('Error saving note: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error saving note');
    }
}