// This file contains all the JavaScript for your dashboard.
// It will be used to fetch data from the PHP backend and update the HTML dynamically.

// A central place to store the fetched data.
let dashboardData = {
    projects: [],
    tasks: [],
    clients: [],
    workers: []
};

// State to keep track of the currently active page and filters
let dashboardState = {
    activePage: 'Dashboard',
    searchTerm: ''
};

// A list of portfolio categories and their corresponding images
const portfolioCategories = [
    { name: 'Website Design', imageUrl: 'assets/portfolio/website-design-1.jpg', images: ['website-design-1.jpg', 'website-design-2.jpg', 'website-design-3.jpg', 'website-design-4.jpg'] },
    { name: 'Branding Campaign', imageUrl: 'assets/portfolio/branding-campaign-1.jpg', images: ['branding-campaign-1.jpg', 'branding-campaign-2.jpg', 'branding-campaign-3.jpg', 'branding-campaign-4.jpg'] },
    { name: 'Mobile App', imageUrl: 'assets/portfolio/mobile-app-1.jpg', images: ['mobile-app-1.jpg', 'mobile-app-2.jpg', 'mobile-app-3.jpg', 'mobile-app-4.jpg'] }
];

/**
 * Fetches data from the PHP API endpoint.
 * This function handles the entire process of making a network request
 * to our get_data.php file and returns the data as a JavaScript object.
 * @returns {Promise<Object>} A promise that resolves to the fetched data.
 */
async function fetchData() {
    try {
        const response = await fetch('api/get_data.php');
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching data:', error);
        return { projects: [], tasks: [], clients: [], workers: [] }; // Return empty data on error
    }
}

/**
 * Helper function to get a color based on the task/project status.
 * This ensures our dashboard is colorful and visually consistent.
 * @param {string} status - The status of the item (e.g., 'To Do', 'In Progress', 'Completed').
 * @returns {string} The hex color code for the status.
 */
function getStatusColor(status) {
    switch (status.toLowerCase()) {
        case 'in progress':
            return '#ffb830'; // Accent color
        case 'completed':
            return '#4caf50'; // Green
        case 'to do':
            return '#5d5dff'; // Primary color
        default:
            return '#cccccc'; // Grey for unknown status
    }
}

/**
 * Renders the main dashboard overview page.
 * This function is called when the 'Dashboard' link is clicked.
 * It displays a project summary and a list of recent tasks.
 */
function renderDashboard() {
    const mainContentArea = document.querySelector('.widgets-grid');
    mainContentArea.innerHTML = `
        <div class="widget card" id="projects-summary-widget">
            <h2>Project Status</h2>
            <div style="height: 250px;">
                <canvas id="projectStatusChart"></canvas>
            </div>
        </div>
        <div class="widget card" id="tasks-list-widget">
            <h2>Recent Tasks</h2>
            <p>Dynamic data will be loaded here.</p>
        </div>
    `;

    // Filter data based on search term
    const filteredProjects = dashboardData.projects.filter(p =>
        p.project_name.toLowerCase().includes(dashboardState.searchTerm.toLowerCase())
    );
    const filteredTasks = dashboardData.tasks.filter(t =>
        t.task_name.toLowerCase().includes(dashboardState.searchTerm.toLowerCase())
    );

    // Calculate and display project status summary
    const statusCounts = filteredProjects.reduce((acc, project) => {
        const status = project.status;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {});
    
    // Create the Project Status Chart
    const ctx = document.getElementById('projectStatusChart').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(statusCounts),
            datasets: [{
                data: Object.values(statusCounts),
                backgroundColor: Object.keys(statusCounts).map(s => getStatusColor(s)),
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                }
            }
        }
    });

    // Display recent tasks
    const tasksContent = document.querySelector('#tasks-list-widget p');
    let tasksHtml = '<ul>';
    filteredTasks.slice(0, 5).forEach(task => { // Show only the 5 most recent tasks
        tasksHtml += `
            <li style="margin-bottom: 10px;">
                <span style="display:inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 10px; background-color: ${getStatusColor(task.status)};"></span>
                <strong>${task.task_name}:</strong> ${task.status}
            </li>
        `;
    });
    tasksHtml += '</ul>';
    tasksContent.innerHTML = tasksHtml;
}

/**
 * Renders the full list of projects.
 * This function creates a detailed table of all projects.
 */
function renderProjectsPage() {
    const mainContentArea = document.querySelector('.widgets-grid');
    mainContentArea.innerHTML = `
        <div class="widget card full-width">
            <h2>All Projects</h2>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Project Name</th>
                        <th>Status</th>
                        <th>Due Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    `;

    // Filter projects based on the current search term
    const filteredProjects = dashboardData.projects.filter(p =>
        p.project_name.toLowerCase().includes(dashboardState.searchTerm.toLowerCase()) ||
        p.status.toLowerCase().includes(dashboardState.searchTerm.toLowerCase())
    );

    const tableBody = mainContentArea.querySelector('tbody');
    filteredProjects.forEach(project => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${project.project_name}</td>
            <td><span class="status-badge" style="background-color: ${getStatusColor(project.status)};">${project.status}</span></td>
            <td>${project.due_date}</td>
            <td><button class="action-btn" data-type="project" data-id="${project.id}">View Details</button></td>
        `;
        tableBody.appendChild(row);
    });

    // Add click event listeners to the action buttons
    document.querySelectorAll('.action-btn[data-type="project"]').forEach(button => {
        button.addEventListener('click', (e) => {
            const projectId = e.target.dataset.id;
            const project = dashboardData.projects.find(p => p.id == projectId);
            showModal(project, 'project');
        });
    });
}

/**
 * Renders the list of clients.
 * This function creates a table of all clients.
 */
function renderClientsPage() {
    const mainContentArea = document.querySelector('.widgets-grid');
    mainContentArea.innerHTML = `
        <div class="widget card full-width">
            <h2>Our Clients</h2>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Client Name</th>
                        <th>Contact Email</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    `;

    // Filter clients based on the current search term
    const filteredClients = dashboardData.clients.filter(c =>
        c.client_name.toLowerCase().includes(dashboardState.searchTerm.toLowerCase()) ||
        c.contact_email.toLowerCase().includes(dashboardState.searchTerm.toLowerCase())
    );

    const tableBody = mainContentArea.querySelector('tbody');
    filteredClients.forEach(client => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${client.client_name}</td>
            <td>${client.contact_email}</td>
            <td><button class="action-btn" data-type="client" data-id="${client.id}">Contact</button></td>
        `;
        tableBody.appendChild(row);
    });
    // Add click event listeners to the action buttons
    document.querySelectorAll('.action-btn[data-type="client"]').forEach(button => {
        button.addEventListener('click', (e) => {
            const clientId = e.target.dataset.id;
            const client = dashboardData.clients.find(c => c.id == clientId);
            showModal(client, 'client');
        });
    });
}

/**
 * Renders the list of workers.
 * This function creates a table of all agency workers.
 */
function renderWorkersPage() {
    const mainContentArea = document.querySelector('.widgets-grid');
    mainContentArea.innerHTML = `
        <div class="widget card full-width">
            <h2>Team Members</h2>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Salary</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    `;

    // Filter workers based on the current search term
    const filteredWorkers = dashboardData.workers.filter(w =>
        w.worker_name.toLowerCase().includes(dashboardState.searchTerm.toLowerCase()) ||
        w.role.toLowerCase().includes(dashboardState.searchTerm.toLowerCase())
    );

    const tableBody = mainContentArea.querySelector('tbody');
    filteredWorkers.forEach(worker => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${worker.worker_name}</td>
            <td>${worker.role}</td>
            <td>$${worker.salary}</td>
        `;
        tableBody.appendChild(row);
    });
}

/**
 * Handles navigation by listening for clicks on the sidebar links.
 * It calls the appropriate rendering function for the selected page.
 */
function setupNavigation() {
    const navLinks = document.querySelectorAll('.navigation a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active class from all links
            navLinks.forEach(l => l.parentElement.classList.remove('active'));
            // Add active class to the clicked link
            e.target.closest('li').classList.add('active'); // Changed to find the closest 'li' element
            
            // Get the text of the link to determine which page to show
            const pageName = e.target.querySelector('span')?.textContent.trim() || e.target.textContent.trim();
            
            // Update the state and render the new page
            dashboardState.activePage = pageName;
            renderPage(pageName);
        });
    });
}

/**
 * Main function to render the correct page based on the current state.
 */
function renderPage(pageName) {
    const mainContentArea = document.querySelector('.widgets-grid');
    switch (pageName) {
        case 'Dashboard':
            renderDashboard();
            break;
        case 'Projects':
            renderProjectsPage();
            break;
        case 'Clients':
            renderClientsPage();
            break;
        case 'Tasks':
            renderTasksPage();
            break;
        case 'Team':
            renderWorkersPage();
            break;
        case 'Reports':
            renderReportsPage();
            break;
        case 'Portfolio':
            renderPortfolioPage();
            break;
    }
}

/**
 * Renders the full list of tasks.
 * This function creates a table of all tasks.
 */
function renderTasksPage() {
    const mainContentArea = document.querySelector('.widgets-grid');
    mainContentArea.innerHTML = `
        <div class="widget card full-width">
            <h2>All Tasks</h2>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Task Name</th>
                        <th>Status</th>
                        <th>Project ID</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    `;

    // Filter tasks based on the current search term
    const filteredTasks = dashboardData.tasks.filter(t =>
        t.task_name.toLowerCase().includes(dashboardState.searchTerm.toLowerCase()) ||
        t.status.toLowerCase().includes(dashboardState.searchTerm.toLowerCase())
    );

    const tableBody = mainContentArea.querySelector('tbody');
    filteredTasks.forEach(task => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${task.task_name}</td>
            <td><span class="status-badge" style="background-color: ${getStatusColor(task.status)};">${task.status}</span></td>
            <td>${task.project_id}</td>
        `;
        tableBody.appendChild(row);
    });
}

/**
 * Renders the portfolio page with categories.
 * This function creates a grid of clickable portfolio categories.
 */
function renderPortfolioPage() {
    const mainContentArea = document.querySelector('.widgets-grid');
    mainContentArea.innerHTML = `
        <div class="widget card full-width">
            <h2>Our Portfolio</h2>
            <div class="portfolio-grid">
                ${portfolioCategories.map(cat => `
                    <div class="portfolio-category" data-category="${cat.name}">
                        <img src="${cat.imageUrl}" alt="${cat.name}">
                        <h3>${cat.name}</h3>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    // Add click event listeners to the categories
    document.querySelectorAll('.portfolio-category').forEach(categoryCard => {
        categoryCard.addEventListener('click', (e) => {
            const categoryName = e.currentTarget.dataset.category;
            const category = portfolioCategories.find(c => c.name === categoryName);
            showPortfolioModal(category);
        });
    });
}

/**
 * Renders a pop-up modal showing all images for a selected portfolio category.
 */
function showPortfolioModal(category) {
    const modal = document.createElement('div');
    modal.classList.add('modal');
    
    const imageGridHtml = category.images.map(imageName => `
        <div class="portfolio-modal-image">
            <img src="assets/portfolio/${imageName}" alt="${category.name}" style="width: 100%; height: auto; border-radius: 8px;">
        </div>
    `).join('');
    
    const modalContentHtml = `
        <div class="modal-content-small">
            <div class="modal-header">
                <h3>${category.name} Portfolio</h3>
                <button class="close-btn">&times;</button>
            </div>
            <div class="modal-body portfolio-modal-body" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                ${imageGridHtml}
            </div>
        </div>
    `;
    modal.innerHTML = modalContentHtml;
    document.body.appendChild(modal);

    setTimeout(() => {
        modal.classList.add('visible');
    }, 10);

    // Add close functionality
    modal.querySelector('.close-btn').addEventListener('click', () => {
        modal.classList.remove('visible');
        setTimeout(() => modal.remove(), 300);
    });

    modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            modal.classList.remove('visible');
            setTimeout(() => modal.remove(), 300);
        }
    });
}

function renderReportsPage() {
    const mainContentArea = document.querySelector('.widgets-grid');
    mainContentArea.innerHTML = `
        <div class="widget card full-width">
            <h2>Project Status Reports</h2>
            <div style="height: 400px; display: flex; justify-content: center; align-items: center;">
                <canvas id="projectStatusChart"></canvas>
            </div>
        </div>
    `;
    const statusCounts = dashboardData.projects.reduce((acc, project) => {
        const status = project.status;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {});

    const ctx = document.getElementById('projectStatusChart').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(statusCounts),
            datasets: [{
                label: 'Number of Projects',
                data: Object.values(statusCounts),
                backgroundColor: Object.keys(statusCounts).map(s => getStatusColor(s)),
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false,
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                }
            }
        }
    });
}

function showModal(data, type) {
    const modal = document.createElement('div');
    modal.classList.add('modal');
    let modalContentHtml = '';

    if (type === 'project') {
        const projectTasks = dashboardData.tasks.filter(t => t.project_id == data.id);
        modalContentHtml = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Project: ${data.project_name}</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>Status:</strong> ${data.status}</p>
                    <p><strong>Due Date:</strong> ${data.due_date}</p>
                    <h4>Tasks:</h4>
                    <ul>
                        ${projectTasks.map(task => `<li>${task.task_name} (${task.status})</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    } else if (type === 'client') {
        const clientProjects = dashboardData.projects.filter(p => p.client_name === data.client_name);
        modalContentHtml = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Client: ${data.client_name}</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>Contact Email:</strong> ${data.contact_email}</p>
                    <h4>Associated Projects:</h4>
                    <ul>
                        ${clientProjects.length > 0 ? clientProjects.map(p => `<li>${p.project_name} (${p.status})</li>`).join('') : `<li>No projects found.</li>`}
                    </ul>
                </div>
            </div>
        `;
    }

    modal.innerHTML = modalContentHtml;
    document.body.appendChild(modal);

    setTimeout(() => {
        modal.classList.add('visible');
    }, 10);

    // Add close functionality
    modal.querySelector('.close-btn').addEventListener('click', () => {
        modal.classList.remove('visible');
        setTimeout(() => modal.remove(), 300);
    });

    modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            modal.classList.remove('visible');
            setTimeout(() => modal.remove(), 300);
        }
    });
}

// Main function to initialize the app
async function initDashboard() {
    // Hide the login container
    document.querySelector('.login-container').style.display = 'none';
    
    // Show the dashboard container
    document.querySelector('.dashboard-container').style.display = 'flex';
    
    // Fetch and store data
    dashboardData = await fetchData();
    
    // Set up the navigation and initial page view
    setupNavigation();
    renderPage(dashboardState.activePage);
}

// Run the initialization function when the page is loaded.
document.addEventListener('DOMContentLoaded', initDashboard);