let allSessions = [];
let editingId = null;

// Set today's date as default
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('dateFilter').value = new Date().toISOString().split('T')[0];
    document.getElementById('scheduledDate').value = new Date().toISOString().split('T')[0];
    loadSessions();
});

// Event listeners
document.getElementById('dateFilter').addEventListener('change', applyFilters);
document.getElementById('statusFilter').addEventListener('change', applyFilters);
document.getElementById('addSessionBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('cancelBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('sessionForm').addEventListener('submit', saveSession);

async function loadSessions() {
    try {
        const response = await fetch('../backend/api.php?action=get_sessions');
        const data = await response.json();
        
        if (data.success) {
            allSessions = data.sessions;
            displaySessions(allSessions);
            updateStats();
        } else {
            document.getElementById('sessionsList').innerHTML = '<div class="loading">Failed to load sessions</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('sessionsList').innerHTML = '<div class="loading">Error loading sessions</div>';
    }
}

function displaySessions(sessions) {
    const container = document.getElementById('sessionsList');
    
    if (sessions.length === 0) {
        container.innerHTML = '<div class="loading">No study sessions found</div>';
        return;
    }
    
    container.innerHTML = sessions.map(session => `
        <div class="resource-card session-${session.status}">
            <div class="resource-actions">
                <button class="action-btn status-btn" onclick="toggleStatus(${session.id})">${getStatusIcon(session.status)}</button>
                <button class="action-btn edit-btn" onclick="editSession(${session.id})">✏️</button>
                <button class="action-btn delete-btn" onclick="deleteSession(${session.id})">🗑️</button>
            </div>
            <div class="resource-type">${session.status}</div>
            <h3>${session.topic}</h3>
            <div class="resource-subject">${session.subject}</div>
            <div class="session-details">
                <span>📅 ${formatDate(session.scheduled_date)}</span>
                <span>⏰ ${session.start_time}</span>
                <span>⏳ ${session.duration} min</span>
            </div>
            ${session.notes ? `<p class="session-notes">${session.notes}</p>` : ''}
        </div>
    `).join('');
}

function updateStats() {
    const today = new Date().toISOString().split('T')[0];
    const todaySessions = allSessions.filter(s => s.scheduled_date === today).length;
    const completed = allSessions.filter(s => s.status === 'completed').length;
    const totalMinutes = allSessions.filter(s => s.status === 'completed').reduce((sum, s) => sum + parseInt(s.duration), 0);
    const totalHours = Math.round(totalMinutes / 60 * 10) / 10;
    
    document.getElementById('todaySessions').textContent = todaySessions;
    document.getElementById('completedSessions').textContent = completed;
    document.getElementById('totalHours').textContent = totalHours;
}

function applyFilters() {
    const dateFilter = document.getElementById('dateFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    let filtered = allSessions;
    
    if (dateFilter) {
        filtered = filtered.filter(session => session.scheduled_date === dateFilter);
    }
    
    if (statusFilter) {
        filtered = filtered.filter(session => session.status === statusFilter);
    }
    
    displaySessions(filtered);
}

function getStatusIcon(status) {
    switch(status) {
        case 'completed': return '✅';
        case 'missed': return '❌';
        default: return '⏳';
    }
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
            formTitle.textContent = 'Edit Study Session';
            submitBtn.textContent = 'Update Session';
        } else {
            formTitle.textContent = 'Add Study Session';
            submitBtn.textContent = 'Add Session';
            editingId = null;
        }
    } else {
        form.style.display = 'none';
        document.getElementById('sessionForm').reset();
        document.getElementById('scheduledDate').value = new Date().toISOString().split('T')[0];
        editingId = null;
    }
}

function editSession(id) {
    const session = allSessions.find(s => s.id == id);
    if (!session) return;
    
    editingId = id;
    document.getElementById('subject').value = session.subject;
    document.getElementById('topic').value = session.topic;
    document.getElementById('scheduledDate').value = session.scheduled_date;
    document.getElementById('startTime').value = session.start_time;
    document.getElementById('duration').value = session.duration;
    document.getElementById('notes').value = session.notes || '';
    
    toggleAddForm(true);
}

async function deleteSession(id) {
    if (!confirm('Are you sure you want to delete this study session?')) return;
    
    const formData = new FormData();
    formData.append('action', 'delete_session');
    formData.append('id', id);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadSessions();
        } else {
            alert('Error deleting session: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting session');
    }
}

async function toggleStatus(id) {
    const session = allSessions.find(s => s.id == id);
    let newStatus;
    
    switch(session.status) {
        case 'planned': newStatus = 'completed'; break;
        case 'completed': newStatus = 'missed'; break;
        case 'missed': newStatus = 'planned'; break;
    }
    
    const formData = new FormData();
    formData.append('action', 'update_session_status');
    formData.append('id', id);
    formData.append('status', newStatus);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadSessions();
        } else {
            alert('Error updating status: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating status');
    }
}

async function saveSession(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('action', editingId ? 'update_session' : 'add_session');
    if (editingId) formData.append('id', editingId);
    formData.append('subject', document.getElementById('subject').value);
    formData.append('topic', document.getElementById('topic').value);
    formData.append('scheduled_date', document.getElementById('scheduledDate').value);
    formData.append('start_time', document.getElementById('startTime').value);
    formData.append('duration', document.getElementById('duration').value);
    formData.append('notes', document.getElementById('notes').value);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            toggleAddForm();
            loadSessions();
        } else {
            alert('Error saving session: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error saving session');
    }
}