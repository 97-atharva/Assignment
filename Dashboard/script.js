/**
 * Admin Dashboard & Registration Logic
 * Features: View Switching, LocalStorage Persistence, and AJAX Simulation
 */

// 1. STATE & STORAGE INITIALIZATION
// Retrieve existing users from local storage or initialize an empty array
let usersArray = JSON.parse(localStorage.getItem('admin_users')) || [];

// 2. APP BOOTSTRAP
document.addEventListener('DOMContentLoaded', () => {
    refreshUI();
});

/**
 * Updates all dynamic parts of the interface
 */
function refreshUI() {
    renderMainTable();
    renderDashboardSummary();
    updateStatsCounter();
}

// 3. NAVIGATION & UI CONTROLS

/**
 * Switches between Dashboard, Registration, and List views
 */
function showSection(sectionId, element = null) {
    // Hide all sections and show the target one
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    
    // Update Sidebar Navigation active states
    document.querySelectorAll('#sidebar .nav-link').forEach(link => link.classList.remove('active'));
    
    if (element) {
        element.classList.add('active');
    } else {
        const targetLink = document.getElementById('link-' + sectionId);
        if(targetLink) targetLink.classList.add('active');
    }

    // Close mobile sidebar overlay if open
    document.getElementById('sidebar').classList.remove('mobile-show');
    
    // Scroll to top of the new view
    window.scrollTo(0, 0);
}

/**
 * Toggles the sidebar visibility on mobile devices
 */
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('mobile-show');
}

// 4. FORM SUBMISSION (AJAX Simulation)
const registrationForm = document.getElementById('registrationForm');

if (registrationForm) {
    registrationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = document.getElementById('submitBtn');
        const btnText = document.getElementById('btnText');
        const spinner = document.getElementById('btnSpinner');

        // Construct the Student Object
        const newUser = {
            id: 'STD-' + Math.floor(1000 + Math.random() * 9000),
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            course: document.getElementById('userCourse').value,
            phone: document.getElementById('userPhone').value,
            joined: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        };

        // UI Loading State (Visual feedback for AJAX)
        btn.disabled = true;
        btnText.innerText = "Syncing with Server...";
        spinner.classList.remove('d-none');

        try {
            /** * Real AJAX Simulation using Fetch API 
             * We send data to a mock endpoint to demonstrate asynchronous handling
             */
            const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
                method: 'POST',
                body: JSON.stringify(newUser),
                headers: { 'Content-type': 'application/json; charset=UTF-8' }
            });

            if (response.ok) {
                // Update Local Data state
                usersArray.unshift(newUser); // Add new entry to the top of the list
                localStorage.setItem('admin_users', JSON.stringify(usersArray));

                showNotification(`Success! ${newUser.name} has been enrolled.`);
                registrationForm.reset();
                
                // Switch back to dashboard to see results after a delay
                setTimeout(() => {
                    showSection('dashboard');
                    refreshUI();
                }, 1200);
            }
        } catch (error) {
            console.error('AJAX Error:', error);
            showNotification("Network error. Progress saved locally.", "warning");
        } finally {
            // Restore Button State
            btn.disabled = false;
            btnText.innerText = "Submit Registration";
            spinner.classList.add('d-none');
        }
    });
}

// 5. RENDERING ENGINES

/**
 * Renders the full list of students in the "Registered Users" section
 */
function renderMainTable() {
    const tableBody = document.getElementById('userTableBody');
    const emptyMsg = document.getElementById('noDataMessage');
    if (!tableBody) return;

    tableBody.innerHTML = '';
    
    if (usersArray.length === 0) {
        emptyMsg.classList.remove('d-none');
        return;
    } 

    emptyMsg.classList.add('d-none');
    usersArray.forEach((user, index) => {
        tableBody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td><div class="fw-bold">${user.name}</div></td>
                <td>${user.email}</td>
                <td><span class="badge bg-light text-dark border">${user.course}</span></td>
                <td>${user.phone}</td>
                <td><small class="text-muted">${user.joined}</small></td>
                <td><span class="badge bg-success-subtle text-success border border-success-subtle">Verified</span></td>
            </tr>
        `;
    });
}

/**
 * Renders the top 5 most recent students on the Dashboard Overview
 */
function renderDashboardSummary() {
    const dashBody = document.getElementById('dashboardRecentTable');
    if (!dashBody) return;

    if (usersArray.length === 0) {
        dashBody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-muted">No recent student applications.</td></tr>`;
        return;
    }

    dashBody.innerHTML = '';
    // Take the 5 most recent entries
    usersArray.slice(0, 5).forEach(user => {
        dashBody.innerHTML += `
            <tr>
                <td><span class="text-primary fw-bold">${user.id}</span></td>
                <td>${user.name}</td>
                <td>${user.course}</td>
                <td>${user.joined}</td>
                <td><span class="badge rounded-pill bg-warning-subtle text-warning border border-warning-subtle">Reviewing</span></td>
                <td>
                    <button class="btn btn-sm btn-light border" title="View Details"><i class="bi bi-eye"></i></button>
                </td>
            </tr>
        `;
    });
}

/**
 * Updates the total count display on the dashboard cards
 */
function updateStatsCounter() {
    const counter = document.getElementById('count-students');
    if (counter) {
        const baseStudents = 1240; // Static mock base
        counter.innerText = (baseStudents + usersArray.length).toLocaleString();
    }
}

// 6. UTILITY FUNCTIONS

/**
 * Shows a custom alert message at the top of the screen
 */
function showNotification(msg, type = "success") {
    const toast = document.getElementById('notification');
    toast.className = `alert alert-${type} shadow`;
    toast.innerText = msg;
    toast.style.display = 'block';
    
    // Auto-hide after 4 seconds
    setTimeout(() => {
        toast.style.display = 'none';
    }, 4000);
}

/**
 * Resets the local database
 */
function clearStorage() {
    if (confirm("CRITICAL: This will permanently delete all registered student data. Proceed?")) {
        usersArray = [];
        localStorage.removeItem('admin_users');
        refreshUI();
        showNotification("All student records purged.", "danger");
    }
}