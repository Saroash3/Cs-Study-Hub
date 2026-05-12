let allResources = [];
let editingId = null;

// Load resources on page load
document.addEventListener('DOMContentLoaded', loadResources);

// Event listeners
document.getElementById('typeFilter').addEventListener('change', applyFilters);
document.getElementById('favoriteFilter').addEventListener('change', applyFilters);
document.getElementById('searchInput').addEventListener('input', applyFilters);
document.getElementById('addResourceBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('cancelBtn').addEventListener('click', () => toggleAddForm());
document.getElementById('resourceForm').addEventListener('submit', saveResource);

async function loadResources() {
    try {
        const response = await fetch('../backend/api.php?action=get_resources');
        const data = await response.json();
        
        if (data.success) {
            allResources = data.resources;
            displayResources(allResources);
            updateStats();
        } else {
            document.getElementById('resourcesList').innerHTML = '<div class="loading">Failed to load resources</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('resourcesList').innerHTML = '<div class="loading">Error loading resources</div>';
    }
}

function displayResources(resources) {
    const container = document.getElementById('resourcesList');
    
    if (resources.length === 0) {
        container.innerHTML = '<div class="loading">No resources found</div>';
        return;
    }
    
    container.innerHTML = resources.map(resource => `
        <div class="resource-card ${resource.type}">
            <div class="resource-actions">
                <button class="action-btn favorite-btn ${resource.is_favorite == 1 ? 'active' : ''}" onclick="toggleFavorite(${resource.id})">♥</button>
                <button class="action-btn edit-btn" onclick="editResource(${resource.id})">✏️</button>
                <button class="action-btn delete-btn" onclick="deleteResource(${resource.id})">🗑️</button>
            </div>
            <div class="resource-type">${resource.type}</div>
            <h3>${resource.title}</h3>
            <div class="resource-subject">${resource.subject}</div>
            <p>${resource.description}</p>
            ${resource.url && resource.url !== '#' ? `<a href="${resource.url}" target="_blank" class="resource-link">View Resource</a>` : ''}
        </div>
    `).join('');
}

function updateStats() {
    const total = allResources.length;
    const favorites = allResources.filter(r => r.is_favorite == 1).length;
    const subjects = new Set(allResources.map(r => r.subject)).size;
    
    document.getElementById('totalResources').textContent = total;
    document.getElementById('favoriteCount').textContent = favorites;
    document.getElementById('subjectCount').textContent = subjects;
}

function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;
    const favoriteFilter = document.getElementById('favoriteFilter').value;
    
    let filtered = allResources;
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(resource => 
            resource.title.toLowerCase().includes(searchTerm) ||
            resource.subject.toLowerCase().includes(searchTerm) ||
            resource.description.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply type filter
    if (typeFilter) {
        filtered = filtered.filter(resource => resource.type === typeFilter);
    }
    
    // Apply favorite filter
    if (favoriteFilter === 'true') {
        filtered = filtered.filter(resource => resource.is_favorite == 1);
    }
    
    displayResources(filtered);
}

function toggleAddForm(editing = false) {
    const form = document.getElementById('addForm');
    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');
    
    if (form.style.display === 'none' || !form.style.display) {
        form.style.display = 'block';
        if (editing) {
            formTitle.textContent = 'Edit Resource';
            submitBtn.textContent = 'Update Resource';
        } else {
            formTitle.textContent = 'Add New Resource';
            submitBtn.textContent = 'Add Resource';
            editingId = null;
        }
    } else {
        form.style.display = 'none';
        document.getElementById('resourceForm').reset();
        editingId = null;
    }
}

function editResource(id) {
    const resource = allResources.find(r => r.id == id);
    if (!resource) return;
    
    editingId = id;
    document.getElementById('title').value = resource.title;
    document.getElementById('type').value = resource.type;
    document.getElementById('subject').value = resource.subject;
    document.getElementById('url').value = resource.url || '';
    document.getElementById('description').value = resource.description;
    
    toggleAddForm(true);
}

async function deleteResource(id) {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    
    const formData = new FormData();
    formData.append('action', 'delete_resource');
    formData.append('id', id);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadResources();
        } else {
            alert('Error deleting resource: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting resource');
    }
}

async function toggleFavorite(id) {
    const formData = new FormData();
    formData.append('action', 'toggle_favorite');
    formData.append('id', id);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadResources();
        } else {
            alert('Error updating favorite: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating favorite');
    }
}

async function saveResource(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('action', editingId ? 'update_resource' : 'add_resource');
    if (editingId) formData.append('id', editingId);
    formData.append('title', document.getElementById('title').value);
    formData.append('type', document.getElementById('type').value);
    formData.append('subject', document.getElementById('subject').value);
    formData.append('url', document.getElementById('url').value);
    formData.append('description', document.getElementById('description').value);
    
    try {
        const response = await fetch('../backend/api.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            toggleAddForm();
            loadResources();
        } else {
            alert('Error saving resource: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error saving resource');
    }
}