// Admin Panel Main JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize admin panel
    initializeAdminPanel();
    
    // Check authentication
    checkAdminAuth();
});

// Initialize admin panel
function initializeAdminPanel() {
    // Load initial data
    loadInitialData();
    
    // Setup sidebar navigation
    setupSidebarNavigation();
    
    // Setup notifications
    setupNotifications();
    
    // Setup search and filters
    setupSearchAndFilters();
    
    // Setup quick actions
    setupQuickActions();
    
    // Setup charts (if needed)
    setupCharts();
}

// Check admin authentication
function checkAdminAuth() {
    const isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    const sessionTime = localStorage.getItem('adminSessionTime');
    
    if (!isLoggedIn || !sessionTime) {
        redirectToLogin();
        return;
    }
    
    // Check session expiration (24 hours)
    const sessionAge = Date.now() - parseInt(sessionTime);
    const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours
    
    if (sessionAge > sessionDuration) {
        // Session expired
        localStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('adminSessionTime');
        redirectToLogin();
        return;
    }
    
    // Update session time on activity
    updateSessionTime();
}

// Redirect to login page
function redirectToLogin() {
    window.location.href = 'admin-login.html';
}

// Update session time
function updateSessionTime() {
    localStorage.setItem('adminSessionTime', Date.now().toString());
    
    // Set up periodic session updates
    if (!window.sessionUpdateInterval) {
        window.sessionUpdateInterval = setInterval(() => {
            if (document.hasFocus()) {
                localStorage.setItem('adminSessionTime', Date.now().toString());
            }
        }, 5 * 60 * 1000); // Update every 5 minutes when tab is active
    }
}

// Load initial data
function loadInitialData() {
    // Load applications
    if (typeof loadApplicationsTable === 'function') {
        loadApplicationsTable('pending');
    }
    
    // Load statistics
    if (typeof updateDashboardStats === 'function') {
        updateDashboardStats();
    }
    
    // Load dashboard activity
    if (typeof loadDashboardActivity === 'function') {
        loadDashboardActivity();
    }
    
    // Update admin info
    updateAdminInfo();
}

// Update admin information
function updateAdminInfo() {
    const adminUsername = localStorage.getItem('adminUsername') || 'Administrator';
    const usernameElement = document.getElementById('adminUsername');
    const roleElement = document.getElementById('adminRole');
    
    if (usernameElement) {
        usernameElement.textContent = adminUsername;
    }
    
    if (roleElement) {
        roleElement.textContent = 'Administrator';
    }
}

// Setup sidebar navigation
function setupSidebarNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const contentSections = document.querySelectorAll('.content-section');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const adminSidebar = document.getElementById('adminSidebar');
    
    // Sidebar toggle
    if (sidebarToggle && adminSidebar) {
        sidebarToggle.addEventListener('click', function() {
            adminSidebar.classList.toggle('collapsed');
            
            // Update toggle icon
            const icon = this.querySelector('i');
            if (adminSidebar.classList.contains('collapsed')) {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            } else {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            }
        });
    }
    
    // Navigation links
    sidebarLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get target section
            const targetSection = this.getAttribute('data-section');
            
            // Update active states
            sidebarLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Show target section
            contentSections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${targetSection}Section`) {
                    section.classList.add('active');
                }
            });
            
            // Load section data
            loadSectionData(targetSection);
            
            // Close sidebar on mobile
            if (window.innerWidth < 768 && adminSidebar) {
                adminSidebar.classList.remove('collapsed');
                if (sidebarToggle) {
                    const icon = sidebarToggle.querySelector('i');
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    });
    
    // Close sidebar when clicking outside on mobile
    if (window.innerWidth < 768) {
        document.addEventListener('click', function(e) {
            if (adminSidebar && !adminSidebar.contains(e.target) && 
                !sidebarToggle.contains(e.target)) {
                adminSidebar.classList.add('collapsed');
                if (sidebarToggle) {
                    const icon = sidebarToggle.querySelector('i');
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    }
}

// Load section data
function loadSectionData(sectionId) {
    switch (sectionId) {
        case 'dashboard':
            // Dashboard is already loaded
            break;
            
        case 'applications':
            if (typeof loadApplicationsTable === 'function') {
                loadApplicationsTable('pending');
            }
            break;
            
        case 'accepted':
            if (typeof loadApplicationsTable === 'function') {
                loadApplicationsTable('accepted');
            }
            break;
            
        case 'rejected':
            if (typeof loadApplicationsTable === 'function') {
                loadApplicationsTable('rejected');
            }
            break;
            
        case 'analytics':
            loadAnalyticsData();
            break;
            
        case 'settings':
            loadSettingsData();
            break;
    }
}

// Setup notifications
function setupNotifications() {
    const notificationBtn = document.getElementById('notificationBtn');
    const notificationDropdown = document.getElementById('notificationDropdown');
    const markAllReadBtn = document.getElementById('markAllRead');
    
    if (notificationBtn && notificationDropdown) {
        notificationBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            
            // Toggle dropdown
            const isVisible = notificationDropdown.style.display === 'block';
            notificationDropdown.style.display = isVisible ? 'none' : 'block';
            
            // Load notifications if showing
            if (!isVisible) {
                loadNotificationData();
            }
        });
    }
    
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', function() {
            markAllNotificationsAsRead();
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (notificationDropdown && notificationBtn && 
            !notificationDropdown.contains(e.target) && 
            !notificationBtn.contains(e.target)) {
            notificationDropdown.style.display = 'none';
        }
    });
    
    // Update notification count
    updateNotificationCount();
}

// Load notification data
function loadNotificationData() {
    const notificationList = document.getElementById('notificationList');
    if (!notificationList) return;
    
    // Simulated notifications
    const notifications = getSimulatedNotifications();
    
    notificationList.innerHTML = '';
    
    notifications.forEach(notification => {
        const notificationItem = createNotificationElement(notification);
        notificationList.appendChild(notificationItem);
    });
}

// Get simulated notifications
function getSimulatedNotifications() {
    const applications = applicationsManager.getAllApplications();
    const pendingCount = applications.filter(app => app.status === 'pending').length;
    
    return [
        {
            id: 1,
            type: 'info',
            icon: 'fa-users',
            title: 'Pending Applications',
            message: `You have ${pendingCount} applications waiting for review`,
            time: 'Just now',
            read: false,
            action: 'view-pending'
        },
        {
            id: 2,
            type: 'success',
            icon: 'fa-check-circle',
            title: 'Application Accepted',
            message: 'John Doe was accepted as Trial Administrator',
            time: '2 hours ago',
            read: true,
            action: 'view-accepted'
        },
        {
            id: 3,
            type: 'warning',
            icon: 'fa-clock',
            title: 'Old Applications',
            message: '3 applications pending for more than 3 days',
            time: '1 day ago',
            read: false,
            action: 'view-old'
        },
        {
            id: 4,
            type: 'info',
            icon: 'fa-chart-line',
            title: 'Weekly Report',
            message: 'Application report for last week is ready',
            time: '2 days ago',
            read: true,
            action: 'view-report'
        }
    ];
}

// Create notification element
function createNotificationElement(notification) {
    const element = document.createElement('div');
    element.className = `notification-item ${notification.read ? 'read' : 'unread'} ${notification.type}`;
    element.dataset.id = notification.id;
    element.dataset.action = notification.action;
    
    element.innerHTML = `
        <div class="notification-icon">
            <i class="fas ${notification.icon}"></i>
        </div>
        <div class="notification-content">
            <h5>${notification.title}</h5>
            <p>${notification.message}</p>
            <small>${notification.time}</small>
        </div>
        ${!notification.read ? '<span class="unread-dot"></span>' : ''}
    `;
    
    element.addEventListener('click', function() {
        handleNotificationClick(this);
    });
    
    return element;
}

// Handle notification click
function handleNotificationClick(notificationElement) {
    const notificationId = notificationElement.dataset.id;
    const action = notificationElement.dataset.action;
    
    // Mark as read
    notificationElement.classList.remove('unread');
    notificationElement.classList.add('read');
    notificationElement.querySelector('.unread-dot')?.remove();
    
    // Update notification count
    updateNotificationCount();
    
    // Handle action
    switch (action) {
        case 'view-pending':
            navigateToSection('applications');
            break;
        case 'view-accepted':
            navigateToSection('accepted');
            break;
        case 'view-old':
            // Filter old applications
            document.getElementById('applicationFilter').value = 'old';
            if (typeof handleApplicationFilter === 'function') {
                handleApplicationFilter();
            }
            navigateToSection('applications');
            break;
        case 'view-report':
            // Show report
            AppUtils.showNotification('Weekly report loaded', 'info');
            break;
    }
    
    // Close dropdown
    const notificationDropdown = document.getElementById('notificationDropdown');
    if (notificationDropdown) {
        notificationDropdown.style.display = 'none';
    }
}

// Navigate to section
function navigateToSection(sectionId) {
    const sectionLink = document.querySelector(`.sidebar-link[data-section="${sectionId}"]`);
    if (sectionLink) {
        sectionLink.click();
    }
}

// Mark all notifications as read
function markAllNotificationsAsRead() {
    const notificationItems = document.querySelectorAll('.notification-item.unread');
    notificationItems.forEach(item => {
        item.classList.remove('unread');
        item.classList.add('read');
        item.querySelector('.unread-dot')?.remove();
    });
    
    updateNotificationCount();
    AppUtils.showNotification('All notifications marked as read', 'success');
}

// Update notification count
function updateNotificationCount() {
    const notificationCount = document.getElementById('notificationCount');
    if (!notificationCount) return;
    
    const unreadCount = document.querySelectorAll('.notification-item.unread').length;
    notificationCount.textContent = unreadCount;
    notificationCount.style.display = unreadCount > 0 ? 'flex' : 'none';
}

// Setup search and filters
function setupSearchAndFilters() {
    const searchInput = document.getElementById('applicationSearch');
    const filterSelect = document.getElementById('applicationFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function() {
            handleApplicationSearch();
        }, 300));
    }
    
    if (filterSelect) {
        filterSelect.addEventListener('change', function() {
            handleApplicationFilter();
        });
    }
}

// Handle application search
function handleApplicationSearch() {
    const searchInput = document.getElementById('applicationSearch');
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (!searchTerm) {
        // Reload all applications
        if (typeof loadApplicationsTable === 'function') {
            const filterSelect = document.getElementById('applicationFilter');
            const status = filterSelect ? filterSelect.value : 'pending';
            loadApplicationsTable(status);
        }
        return;
    }
    
    // Get current applications
    const applications = applicationsManager.getAllApplications();
    
    // Filter applications
    const filteredApplications = applications.filter(app => {
        return (
            app.fullName.toLowerCase().includes(searchTerm) ||
            app.gameName.toLowerCase().includes(searchTerm) ||
            app.id.toLowerCase().includes(searchTerm) ||
            app.discord.toLowerCase().includes(searchTerm) ||
            app.status.toLowerCase().includes(searchTerm)
        );
    });
    
    // Display filtered results
    displayFilteredApplications(filteredApplications);
}

// Display filtered applications
function displayFilteredApplications(applications) {
    const tableBody = document.getElementById('applicationsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (applications.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    <div class="no-results">
                        <i class="fas fa-search"></i>
                        <p>No applications found matching your search</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    // Sort by date (newest first)
    applications.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    
    // Display applications
    applications.forEach(application => {
        const row = document.createElement('tr');
        row.dataset.id = application.id;
        
        const submittedDate = new Date(application.submittedAt);
        const daysAgo = Math.floor((new Date() - submittedDate) / (1000 * 60 * 60 * 24));
        
        row.innerHTML = `
            <td><code>${application.id}</code></td>
            <td>${application.fullName}</td>
            <td><strong>${application.gameName}</strong></td>
            <td>${application.age}</td>
            <td>${application.staffExperience === 'yes' ? 'Yes' : 'No'}</td>
            <td>
                ${AppUtils.formatDate(application.submittedAt)}
                ${daysAgo > 3 ? '<span class="badge warning">Old</span>' : ''}
            </td>
            <td>
                <span class="status-badge status-${application.status}">
                    ${application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    <button class="btn-action view-btn" data-id="${application.id}" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${application.status === 'pending' ? `
                        <button class="btn-action accept-btn" data-id="${application.id}" title="Accept">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn-action reject-btn" data-id="${application.id}" title="Reject">
                            <i class="fas fa-times"></i>
                        </button>
                    ` : ''}
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners
    addTableActionListeners();
}

// Handle application filter
function handleApplicationFilter() {
    const filterSelect = document.getElementById('applicationFilter');
    const filterValue = filterSelect.value;
    
    let filteredApplications = [];
    const allApplications = applicationsManager.getAllApplications();
    
    switch (filterValue) {
        case 'all':
            filteredApplications = allApplications;
            break;
            
        case 'today':
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            filteredApplications = allApplications.filter(app => {
                const appDate = new Date(app.submittedAt);
                return appDate >= today;
            });
            break;
            
        case 'week':
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            filteredApplications = allApplications.filter(app => {
                const appDate = new Date(app.submittedAt);
                return appDate >= weekAgo;
            });
            break;
            
        case 'old':
            const threeDaysAgo = new Date();
            threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
            filteredApplications = allApplications.filter(app => {
                const appDate = new Date(app.submittedAt);
                return appDate <= threeDaysAgo && app.status === 'pending';
            });
            break;
            
        default:
            // Default to pending
            filteredApplications = allApplications.filter(app => app.status === 'pending');
    }
    
    displayFilteredApplications(filteredApplications);
}

// Setup quick actions
function setupQuickActions() {
    // View all pending
    const viewAllPendingBtn = document.getElementById('viewAllPendingBtn');
    if (viewAllPendingBtn) {
        viewAllPendingBtn.addEventListener('click', function() {
            navigateToSection('applications');
        });
    }
    
    // Export data
    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', function() {
            if (typeof showExportModal === 'function') {
                showExportModal();
            }
        });
    }
    
    // Add admin
    const addAdminBtn = document.getElementById('addAdminBtn');
    if (addAdminBtn) {
        addAdminBtn.addEventListener('click', function() {
            AppUtils.showNotification('This feature is not implemented in demo version', 'info');
        });
    }
    
    // View logs
    const viewLogsBtn = document.getElementById('viewLogsBtn');
    if (viewLogsBtn) {
        viewLogsBtn.addEventListener('click', function() {
            AppUtils.showNotification('Log viewer not implemented in demo', 'info');
        });
    }
    
    // Quick stats
    const quickStatsBtn = document.getElementById('quickStatsBtn');
    if (quickStatsBtn) {
        quickStatsBtn.addEventListener('click', function() {
            generateQuickStatsReport();
        });
    }
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            refreshData();
        });
    }
    
    // Export button in header
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            if (typeof showExportModal === 'function') {
                showExportModal();
            }
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');
    const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            AppUtils.showModal('logoutModal');
        });
    }
    
    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener('click', function() {
            logoutAdmin();
        });
    }
    
    if (cancelLogoutBtn) {
        cancelLogoutBtn.addEventListener('click', function() {
            AppUtils.hideModal('logoutModal');
        });
    }
}

// Generate quick stats report
function generateQuickStatsReport() {
    const stats = applicationsManager.getStatistics();
    const applications = applicationsManager.getAllApplications();
    
    const report = {
        generatedAt: new Date().toISOString(),
        statistics: stats,
        recentApplications: applications.slice(0, 10),
        summary: `Total Applications: ${stats.total}, Pending: ${stats.pending}, Acceptance Rate: ${stats.acceptanceRate}%`
    };
    
    // Show report in modal
    showReportModal(report);
}

// Show report modal
function showReportModal(report) {
    const modalContent = `
        <div class="report-content">
            <div class="report-header">
                <h3><i class="fas fa-chart-line"></i> Quick Statistics Report</h3>
                <p>Generated: ${AppUtils.formatDate(report.generatedAt)}</p>
            </div>
            
            <div class="report-stats">
                <div class="stat-row">
                    <span class="stat-label">Total Applications:</span>
                    <span class="stat-value">${report.statistics.total}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Pending Review:</span>
                    <span class="stat-value">${report.statistics.pending}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Accepted:</span>
                    <span class="stat-value">${report.statistics.accepted}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Rejected:</span>
                    <span class="stat-value">${report.statistics.rejected}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Acceptance Rate:</span>
                    <span class="stat-value">${report.statistics.acceptanceRate}%</span>
                </div>
            </div>
            
            <div class="report-summary">
                <h4>Summary</h4>
                <p>${report.summary}</p>
            </div>
            
            <div class="report-actions">
                <button class="btn-secondary" onclick="AppUtils.hideModal('reportModal')">
                    Close
                </button>
                <button class="btn-admin" onclick="exportReport()">
                    <i class="fas fa-download"></i> Export Report
                </button>
            </div>
        </div>
    `;
    
    // Create or update modal
    let modal = document.getElementById('reportModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'reportModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                ${modalContent}
            </div>
        `;
        document.body.appendChild(modal);
    } else {
        modal.querySelector('.modal-content').innerHTML = modalContent;
    }
    
    AppUtils.showModal('reportModal');
}

// Export report
function exportReport() {
    const stats = applicationsManager.getStatistics();
    const report = {
        title: 'VoN Gangster Life Staff Applications Report',
        generated: new Date().toISOString(),
        statistics: stats,
        summary: `Total Applications: ${stats.total}, Pending: ${stats.pending}, Acceptance Rate: ${stats.acceptanceRate}%`
    };
    
    const content = JSON.stringify(report, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `staff-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    AppUtils.showNotification('Report exported successfully', 'success');
}

// Refresh data
function refreshData() {
    const refreshBtn = document.getElementById('refreshBtn');
    if (!refreshBtn) return;
    
    // Show loading state
    const originalHtml = refreshBtn.innerHTML;
    refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    refreshBtn.disabled = true;
    
    // Simulate refresh delay
    setTimeout(() => {
        // Reload applications
        if (typeof loadApplicationsTable === 'function') {
            loadApplicationsTable('pending');
        }
        
        // Update stats
        if (typeof updateDashboardStats === 'function') {
            updateDashboardStats();
        }
        
        // Update activity
        if (typeof loadDashboardActivity === 'function') {
            loadDashboardActivity();
        }
        
        // Reset button
        refreshBtn.innerHTML = originalHtml;
        refreshBtn.disabled = false;
        
        AppUtils.showNotification('Data refreshed successfully', 'success');
    }, 1000);
}

// Setup charts
function setupCharts() {
    // Check if we're on dashboard
    const dashboardSection = document.getElementById('dashboardSection');
    if (!dashboardSection || !dashboardSection.classList.contains('active')) {
        return;
    }
    
    // Create applications chart
    createApplicationsChart();
}

// Create applications chart
function createApplicationsChart() {
    const canvas = document.getElementById('applicationsChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Get data for last 7 days
    const applications = applicationsManager.getAllApplications();
    const last7Days = getLast7DaysData(applications);
    
    // Create chart
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days.labels,
            datasets: [
                {
                    label: 'Applications',
                    data: last7Days.data,
                    borderColor: 'var(--accent-gold)',
                    backgroundColor: 'rgba(212, 175, 55, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: 'var(--text-light)'
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: 'var(--text-gray)'
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: 'var(--text-gray)',
                        precision: 0
                    }
                }
            }
        }
    });
}

// Get last 7 days data
function getLast7DaysData(applications) {
    const labels = [];
    const data = [];
    
    // Generate last 7 days
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toLocaleDateString('en-US', { weekday: 'short' });
        labels.push(dateString);
        
        // Count applications for this day
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        const count = applications.filter(app => {
            const appDate = new Date(app.submittedAt);
            return appDate >= dayStart && appDate <= dayEnd;
        }).length;
        
        data.push(count);
    }
    
    return { labels, data };
}

// Load analytics data
function loadAnalyticsData() {
    const analyticsSection = document.getElementById('analyticsSection');
    if (!analyticsSection) return;
    
    // Clear and create charts
    analyticsSection.innerHTML = `
        <div class="section-header">
            <h2><i class="fas fa-chart-bar"></i> Analytics</h2>
        </div>
        
        <div class="analytics-grid">
            <div class="analytics-card">
                <h3><i class="fas fa-chart-line"></i> Applications Trend</h3>
                <div class="chart-container">
                    <canvas id="applicationsTrendChart"></canvas>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3><i class="fas fa-chart-pie"></i> Status Distribution</h3>
                <div class="chart-container">
                    <canvas id="statusDistributionChart"></canvas>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3><i class="fas fa-chart-bar"></i> Weekly Overview</h3>
                <div class="chart-container">
                    <canvas id="weeklyChart"></canvas>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3><i class="fas fa-clock"></i> Review Time Analysis</h3>
                <div class="chart-container">
                    <canvas id="reviewTimeChart"></canvas>
                </div>
            </div>
        </div>
    `;
    
    // Create charts after a short delay
    setTimeout(() => {
        createAnalyticsCharts();
    }, 100);
}

// Create all analytics charts
function createAnalyticsCharts() {
    createApplicationsTrendChart();
    createStatusDistributionChart();
    createWeeklyChart();
    createReviewTimeChart();
}

// Create applications trend chart
function createApplicationsTrendChart() {
    const canvas = document.getElementById('applicationsTrendChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const applications = applicationsManager.getAllApplications();
    
    // Get last 30 days data
    const last30Days = getLastNDaysData(applications, 30);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: last30Days.labels,
            datasets: [
                {
                    label: 'Applications',
                    data: last30Days.data,
                    borderColor: 'var(--accent-gold)',
                    backgroundColor: 'rgba(212, 175, 55, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: getChartOptions('Daily Applications Trend')
    });
}

// Create status distribution chart
function createStatusDistributionChart() {
    const canvas = document.getElementById('statusDistributionChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const stats = applicationsManager.getStatistics();
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Pending', 'Accepted', 'Rejected'],
            datasets: [{
                data: [stats.pending, stats.accepted, stats.rejected],
                backgroundColor: [
                    'var(--warning-orange)',
                    'var(--success-green)',
                    'var(--error-red)'
                ],
                borderWidth: 2,
                borderColor: 'var(--secondary-dark)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: 'var(--text-light)',
                        padding: 20
                    }
                },
                title: {
                    display: true,
                    text: 'Application Status Distribution',
                    color: 'var(--text-light)',
                    font: {
                        size: 14
                    }
                }
            }
        }
    });
}

// Create weekly chart
function createWeeklyChart() {
    const canvas = document.getElementById('weeklyChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const applications = applicationsManager.getAllApplications();
    
    // Get last 4 weeks data
    const last4Weeks = getLastNWeeksData(applications, 4);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: last4Weeks.labels,
            datasets: [
                {
                    label: 'Applications',
                    data: last4Weeks.data,
                    backgroundColor: 'rgba(52, 152, 219, 0.7)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: getChartOptions('Weekly Applications')
    });
}

// Create review time chart
function createReviewTimeChart() {
    const canvas = document.getElementById('reviewTimeChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Simulated review time data
    const reviewTimes = [24, 12, 36, 8, 48, 6, 72];
    const labels = ['< 6h', '6-12h', '12-24h', '24-48h', '48-72h', '> 72h'];
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Applications',
                data: reviewTimes,
                backgroundColor: 'rgba(46, 204, 113, 0.7)',
                borderColor: 'rgba(46, 204, 113, 1)',
                borderWidth: 1
            }]
        },
        options: getChartOptions('Review Time Distribution (hours)')
    });
}

// Get chart options
function getChartOptions(title) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: 'var(--text-light)'
                }
            },
            title: {
                display: true,
                text: title,
                color: 'var(--text-light)',
                font: {
                    size: 14
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                },
                ticks: {
                    color: 'var(--text-gray)'
                }
            },
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                },
                ticks: {
                    color: 'var(--text-gray)',
                    precision: 0
                }
            }
        }
    };
}

// Get last N days data
function getLastNDaysData(applications, days) {
    const labels = [];
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        labels.push(dateString);
        
        // Count applications for this day
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        const count = applications.filter(app => {
            const appDate = new Date(app.submittedAt);
            return appDate >= dayStart && appDate <= dayEnd;
        }).length;
        
        data.push(count);
    }
    
    return { labels, data };
}

// Get last N weeks data
function getLastNWeeksData(applications, weeks) {
    const labels = [];
    const data = [];
    
    for (let i = weeks - 1; i >= 0; i--) {
        const weekEnd = new Date();
        weekEnd.setDate(weekEnd.getDate() - (i * 7));
        const weekStart = new Date(weekEnd);
        weekStart.setDate(weekStart.getDate() - 6);
        
        const label = `Week ${i + 1}`;
        labels.push(label);
        
        // Count applications for this week
        const count = applications.filter(app => {
            const appDate = new Date(app.submittedAt);
            return appDate >= weekStart && appDate <= weekEnd;
        }).length;
        
        data.push(count);
    }
    
    return { labels, data };
}

// Load settings data
function loadSettingsData() {
    const settingsSection = document.getElementById('settingsSection');
    if (!settingsSection) return;
    
    // This would load actual settings from server
    // For demo, we'll show a settings form
    settingsSection.innerHTML = `
        <div class="section-header">
            <h2><i class="fas fa-cog"></i> Settings</h2>
        </div>
        
        <div class="settings-form-container">
            <form id="adminSettingsForm">
                <div class="settings-group">
                    <h3><i class="fas fa-user-cog"></i> Profile Settings</h3>
                    
                    <div class="form-group">
                        <label for="adminDisplayName">Display Name</label>
                        <input type="text" id="adminDisplayName" value="Administrator">
                    </div>
                    
                    <div class="form-group">
                        <label for="adminEmail">Email Address</label>
                        <input type="email" id="adminEmail" value="admin@vongangsterlife.com">
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3><i class="fas fa-shield-alt"></i> Security</h3>
                    
                    <div class="form-group">
                        <label for="currentPassword">Current Password</label>
                        <input type="password" id="currentPassword">
                    </div>
                    
                    <div class="form-group">
                        <label for="newPassword">New Password</label>
                        <input type="password" id="newPassword">
                    </div>
                    
                    <div class="form-group">
                        <label for="confirmPassword">Confirm New Password</label>
                        <input type="password" id="confirmPassword">
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3><i class="fas fa-bell"></i> Notifications</h3>
                    
                    <div class="checkbox-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="notifyNewApps" checked>
                            <span class="checkbox-custom"></span>
                            Notify on new applications
                        </label>
                        
                        <label class="checkbox-label">
                            <input type="checkbox" id="notifyAccepted" checked>
                            <span class="checkbox-custom"></span>
                            Notify on accepted applications
                        </label>
                        
                        <label class="checkbox-label">
                            <input type="checkbox" id="notifyRejected">
                            <span class="checkbox-custom"></span>
                            Notify on rejected applications
                        </label>
                    </div>
                </div>
                
                <div class="form-actions">
                    <button type="submit" class="btn-admin">
                        <i class="fas fa-save"></i> Save Changes
                    </button>
                    <button type="button" class="btn-secondary" onclick="resetSettings()">
                        <i class="fas fa-undo"></i> Reset
                    </button>
                </div>
            </form>
        </div>
    `;
    
    // Setup settings form
    const settingsForm = document.getElementById('adminSettingsForm');
    if (settingsForm) {
        settingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveSettings();
        });
    }
}

// Save settings
function saveSettings() {
    // In a real app, this would save to server
    AppUtils.showNotification('Settings saved successfully', 'success');
}

// Reset settings
function resetSettings() {
    if (confirm('Are you sure you want to reset all settings to default?')) {
        // Reset form
        const form = document.getElementById('adminSettingsForm');
        if (form) {
            form.reset();
        }
        AppUtils.showNotification('Settings reset to default', 'info');
    }
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Logout admin
function logoutAdmin() {
    // Clear session
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminUsername');
    localStorage.removeItem('adminSession');
    localStorage.removeItem('adminSessionTime');
    
    // Clear intervals
    if (window.sessionUpdateInterval) {
        clearInterval(window.sessionUpdateInterval);
    }
    
    // Show notification and redirect
    AppUtils.showNotification('Logged out successfully', 'success');
    
    setTimeout(() => {
        window.location.href = 'admin-login.html';
    }, 1000);
}

// Add table action listeners (reusable function)
function addTableActionListeners() {
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const appId = this.dataset.id;
            if (typeof showApplicationDetails === 'function') {
                showApplicationDetails(appId);
            }
        });
    });
    
    document.querySelectorAll('.accept-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const appId = this.dataset.id;
            if (typeof showAcceptModal === 'function') {
                showAcceptModal(appId);
            }
        });
    });
    
    document.querySelectorAll('.reject-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const appId = this.dataset.id;
            if (typeof showRejectModal === 'function') {
                showRejectModal(appId);
            }
        });
    });
}

// Initialize when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAdminPanel);
} else {
    initializeAdminPanel();
}
// Admin Panel Main JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin panel DOM loaded');
    
    // Initialize admin panel
    initializeAdminPanel();
    
    // Check authentication
    checkAdminAuth();
});

// Initialize admin panel
function initializeAdminPanel() {
    console.log('Initializing admin panel...');
    
    // Load initial data
    loadInitialData();
    
    // Setup sidebar navigation
    setupSidebarNavigation();
    
    // Setup notifications
    setupNotifications();
    
    // Setup search and filters
    setupSearchAndFilters();
    
    // Setup quick actions
    setupQuickActions();
    
    // Initialize applications management
    if (typeof initializeAdminPanelApplications === 'function') {
        console.log('Initializing admin panel applications...');
        initializeAdminPanelApplications();
    } else {
        console.error('initializeAdminPanelApplications function not found!');
    }
}

// ... باقي الكود يبقى كما هو مع التأكد من استدعاء الدوال الصحيحة ...

// Setup quick actions
function setupQuickActions() {
    console.log('Setting up quick actions...');
    
    // View all pending
    const viewAllPendingBtn = document.getElementById('viewAllPendingBtn');
    if (viewAllPendingBtn) {
        viewAllPendingBtn.addEventListener('click', function() {
            console.log('View all pending clicked');
            navigateToSection('applications');
        });
    }
    
    // Export data
    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', function() {
            console.log('Export data clicked');
            if (typeof showExportModal === 'function') {
                showExportModal();
            }
        });
    }
    
    // Add admin
    const addAdminBtn = document.getElementById('addAdminBtn');
    if (addAdminBtn) {
        addAdminBtn.addEventListener('click', function() {
            console.log('Add admin clicked');
            AppUtils.showNotification('This feature is not implemented in demo version', 'info');
        });
    }
    
    // View logs
    const viewLogsBtn = document.getElementById('viewLogsBtn');
    if (viewLogsBtn) {
        viewLogsBtn.addEventListener('click', function() {
            console.log('View logs clicked');
            AppUtils.showNotification('Log viewer not implemented in demo', 'info');
        });
    }
    
    // Quick stats
    const quickStatsBtn = document.getElementById('quickStatsBtn');
    if (quickStatsBtn) {
        quickStatsBtn.addEventListener('click', function() {
            console.log('Quick stats clicked');
            generateQuickStatsReport();
        });
    }
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            console.log('Refresh clicked');
            refreshData();
        });
    }
    
    // Export button in header
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            console.log('Header export clicked');
            if (typeof showExportModal === 'function') {
                showExportModal();
            }
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');
    const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            console.log('Logout clicked');
            AppUtils.showModal('logoutModal');
        });
    }
    
    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener('click', function() {
            console.log('Confirm logout clicked');
            logoutAdmin();
        });
    }
    
    if (cancelLogoutBtn) {
        cancelLogoutBtn.addEventListener('click', function() {
            console.log('Cancel logout clicked');
            AppUtils.hideModal('logoutModal');
        });
    }
    
    // Add global click listeners for modals
    setupModalEventListeners();
}

// Setup modal event listeners
function setupModalEventListeners() {
    console.log('Setting up modal event listeners...');
    
    // Close buttons in modals
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                AppUtils.hideModal(modal.id);
            }
        });
    });
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                AppUtils.hideModal(this.id);
            }
        });
    });
    
    // Escape key to close modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.active');
            if (openModal) {
                AppUtils.hideModal(openModal.id);
            }
        }
    });
}

// ... باقي الكود يبقى كما هو ...
// Debug function for admin panel
function debugAdminPanel() {
    console.log('=== ADMIN PANEL DEBUG ===');
    
    // Check localStorage
    console.log('LocalStorage keys:', Object.keys(localStorage));
    
    // Check applications
    const storedApps = localStorage.getItem('staffApplications');
    console.log('Applications in storage:', storedApps ? storedApps.length : 'NULL');
    
    if (storedApps) {
        try {
            const apps = JSON.parse(storedApps);
            console.log('Parsed applications count:', apps.length);
            
            apps.forEach((app, index) => {
                console.log(`App ${index + 1}:`, {
                    id: app.id,
                    name: app.fullName,
                    status: app.status,
                    submitted: app.submittedAt
                });
            });
            
            // Update display
            const pendingApps = apps.filter(app => app.status === 'pending');
            const acceptedApps = apps.filter(app => app.status === 'accepted');
            const rejectedApps = apps.filter(app => app.status === 'rejected');
            
            console.log('Pending:', pendingApps.length);
            console.log('Accepted:', acceptedApps.length);
            console.log('Rejected:', rejectedApps.length);
            
            // Show alert with counts
            alert(`Applications in system:\n\n` +
                  `Total: ${apps.length}\n` +
                  `Pending: ${pendingApps.length}\n` +
                  `Accepted: ${acceptedApps.length}\n` +
                  `Rejected: ${rejectedApps.length}\n\n` +
                  `Check browser console for details.`);
                  
        } catch (error) {
            console.error('Error parsing applications:', error);
            alert('Error parsing applications from storage. Storage might be corrupted.');
        }
    } else {
        alert('No applications found in storage.');
    }
    
    // Check if functions are loaded
    console.log('Functions loaded:', {
        loadApplicationsTable: typeof loadApplicationsTable,
        applicationsManager: typeof applicationsManager,
        getApplicationsByStatus: typeof applicationsManager?.getApplicationsByStatus
    });
}