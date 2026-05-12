let allGoals = [];
let editingId = null;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('targetDate').value = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
    loadGoals();
});

// Event listeners
document.getElementById('statusFilter').addEventListener('change', applyFilters);
document.getElementById('subjectFilter').addEventListener('change', applyFilters);
document.getElementById('addGoalBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('cancelBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('goalForm').addEventListener('submit', saveGoal);
document.getElementById('progress').addEventListener('input', updateProgressValue);

function updateProgressValue() {
    document.getElementById('progressValue').textContent = document.getElementById('progress').value;
}

async function loadGoals() {
    try {
        const response = await fetch('../backend/api.php?action=get_goals');
        const data = await response.json();
        
        if (data.success) {
            allGoals = data.goals;
            populateSubjectFilter();
            displayGoals(allGoals);
            updateStats();
        } else {
            console.error('API Error:', data.message);
            document.getElementById('goalsList').innerHTML = '<div class="loading">Failed to load goals: ' + data.message + '</div>';
        }
    } catch (error) {
        console.error('Network Error:', error);
        // Try alternative path if the first one fails
        try {
            const response = await fetch('./backend/api.php?action=get_goals');
            const data = await response.json();
            
            if (data.success) {
                allGoals = data.goals;
                populateSubjectFilter();
                displayGoals(allGoals);
                updateStats();
                return;
            }
        } catch (alternativeError) {
            console.error('Alternative path also failed:', alternativeError);
        }
        
        document.getElementById('goalsList').innerHTML = '<div class="loading">Error: Cannot connect to database. Please check if XAMPP MySQL is running and database exists.</div>';
    }
}

function populateSubjectFilter() {
    const subjects = [...new Set(allGoals.map(goal => goal.subject))];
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

function displayGoals(goals) {
    const container = document.getElementById('goalsList');
    
    if (goals.length === 0) {
        container.innerHTML = '<div class="loading">No learning goals found</div>';
        return;
    }
    
    container.innerHTML = goals.map(goal => `
        <div class="resource-card goal-${goal.status}">
            <div class="resource-actions">
                <button class="action-btn edit-btn" onclick="editGoal(${goal.id})">✏️</button>
                <button class="action-btn delete-btn" onclick="deleteGoal(${goal.id})">🗑️</button>
            </div>
            <div class="resource-type">${goal.status}</div>
            <h3>${goal.goal_title}</h3>
            <div class="resource-subject">${goal.subject}</div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${goal.progress}%">
                    <span class="progress-text">${goal.progress}%</span>
                </div>
            </div>
            <div class="goal-details">
                <span>🎯 Target: ${formatDate(goal.target_date)}</span>
                <span>📊 ${getProgressEmoji(goal.progress)}</span>
            </div>
            ${goal.description ? `<p>${goal.description}</p>` : ''}
        </div>
    `).join('');
}

function updateStats() {
    const active = allGoals.filter(g => g.status === 'active').length;
    const completed = allGoals.filter(g => g.status === 'completed').length;
    const avgProgress = allGoals.length > 0 ? 
        Math.round(allGoals.reduce((sum, g) => sum + parseInt(g.progress), 0) / allGoals.length) : 0;
    
    document.getElementById('activeGoals').textContent = active;
    document.getElementById('completedGoals').textContent = completed;
    document.getElementById('avgProgress').textContent = avgProgress + '%';
}

function applyFilters() {
    const statusFilter = document.getElementById('statusFilter').value;
    const subjectFilter = document.getElementById('subjectFilter').value;
    
    let filtered = allGoals;
    
    if (statusFilter) {
        filtered = filtered.filter(goal => goal.status === statusFilter);
    }
    
    if (subjectFilter) {
        filtered = filtered.filter(goal => goal.subject === subjectFilter);
    }
    
    displayGoals(filtered);
}

function getProgressEmoji(progress) {
    if (progress >= 100) return '🏆 Complete';
    if (progress >= 75) return '🔥 Almost There';
    if (progress >= 50) return '💪 Making Progress';
    if (progress >= 25) return '🚀 Getting Started';
    return '📝 Just Beginning';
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
            formTitle.textContent = 'Edit Learning Goal';
            submitBtn.textContent = 'Update Goal';
        } else {
            formTitle.textContent = 'Add Learning Goal';
            submitBtn.textContent = 'Add Goal';
            editingId = null;
        }
    } else {
        form.style.display = 'none';
        document.getElementById('goalForm').reset();
        document.getElementById('targetDate').value = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
        document.getElementById('progress').value = 0;
        updateProgressValue();
        editingId = null;
    }
}

function editGoal(id) {
    const goal = allGoals.find(g => g.id == id);
    if (!goal) return;
    
    editingId = id;
    document.getElementById('subject').value = goal.subject;
    document.getElementById('goalTitle').value = goal.goal_title;
    document.getElementById('description').value = goal.description || '';
    document.getElementById('targetDate').value = goal.target_date;
    document.getElementById('progress').value = goal.progress;
    updateProgressValue();
    
    toggleAddForm(true);
}

async function deleteGoal(id) {
    if (!confirm('Are you sure you want to delete this learning goal?')) return;
    
    const formData = new FormData();
    formData.append('action', 'delete_goal');
    formData.append('id', id);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadGoals();
        } else {
            alert('Error deleting goal: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting goal');
    }
}

async function saveGoal(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('action', editingId ? 'update_goal' : 'add_goal');
    if (editingId) formData.append('id', editingId);
    formData.append('subject', document.getElementById('subject').value);
    formData.append('goal_title', document.getElementById('goalTitle').value);
    formData.append('description', document.getElementById('description').value);
    formData.append('target_date', document.getElementById('targetDate').value);
    formData.append('progress', document.getElementById('progress').value);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            toggleAddForm();
            loadGoals();
        } else {
            alert('Error saving goal: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error saving goal');
    }
}