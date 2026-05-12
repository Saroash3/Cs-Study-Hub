// Authentication helper functions
function checkAuth() {
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function logout() {
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('username');
    window.location.href = 'login.html';
}

function addLogoutButton() {
    // Add logout button to navigation if it doesn't exist
    const nav = document.querySelector('nav');
    if (nav && !document.getElementById('logoutBtn')) {
        const logoutBtn = document.createElement('a');
        logoutBtn.id = 'logoutBtn';
        logoutBtn.href = '#';
        logoutBtn.className = 'nav-link logout-btn';
        logoutBtn.textContent = 'Logout';
        logoutBtn.onclick = (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        };
        nav.appendChild(logoutBtn);
    }
}

function displayUsername() {
    const username = sessionStorage.getItem('username');
    if (username) {
        const header = document.querySelector('header p');
        if (header) {
            header.textContent = `Welcome back, ${username}! Your Computer Science Learning Resource`;
        }
    }
}

// Initialize authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    if (checkAuth()) {
        addLogoutButton();
        displayUsername();
    }
});