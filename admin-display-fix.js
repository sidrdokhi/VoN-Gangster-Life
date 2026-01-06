/**
 * Fixed Admin Display System
 * Shows applications correctly in admin panel
 */

class FixedAdminDisplay {
    constructor() {
        this.currentSection = 'applications';
        this.init();
    }
    
    init() {
        console.log('FixedAdminDisplay initialized');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }
    
    setup() {
        console.log('Setting up admin display...');
        
        // Setup navigation
        this.setupNavigation();
        
        // Load initial data
        this.loadSection('applications');
        
        // Add refresh button
        this.addRefreshButton();
        
        // Auto-refresh every 30 seconds
        setInterval(() => {
            if (document.visibilityState === 'visible') {
                this.refreshCurrentSection();
            }
        }, 30000);
    }
    
    setupNavigation() {
        const sections = ['dashboard', 'applications', 'accepted', 'rejected', 'analytics', 'settings'];
        
        sections.forEach(section => {
            const link = document.querySelector(`[data-section="${section}"]`);
            if (link) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.loadSection(section);
                    
                    // Update active state
                    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                    
                    // Update current section
                    this.currentSection = section;
                });
            }
        });
    }
    
    loadSection(section) {
        console.log(`Loading section: ${section}`);
        
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(el => {
            el.classList.remove('active');
        });
        
        // Show target section
        const target = document.getElementById(`${section}Section`);
        if (target) {
            target.classList.add('active');
        } else {
            console.error(`Section ${section} not found`);
            return;
        }
        
        // Load section content
        switch(section) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'applications':
                this.loadPendingApplications();
                break;
            case 'accepted':
                this.loadAcceptedApplications();
                break;
            case 'rejected':
                this.loadRejectedApplications();
                break;
            case 'analytics':
                this.loadAnalytics();
                break;
            case 'settings':
                this.loadSettings();
                break;
        }
    }
    
    loadDashboard() {
        const stats = fixedStorage.getStatistics();
        
        // Update stats cards
        this.updateElement('#totalApplications', stats.total);
        this.updateElement('#pendingApplications', stats.pending);
        this.updateElement('#acceptanceRate', `${stats.acceptanceRate}%`);
        
        // Update badges
        this.updateElement('#pendingBadge', stats.pending);
        
        // Load activity
        this.loadRecentActivity();
    }
    
    loadPendingApplications() {
        const container = document.getElementById('applicationsTableBody');
        if (!container) {
            console.error('Pending table container not found');
            return;
        }
        
        const applications = fixedStorage.getApplicationsByStatus('pending');
        console.log(`Loading ${applications.length} pending applications`);
        
        if (applications.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center" style="padding: 40px;">
                        <i class="fas fa-inbox" style="font-size: 3rem; color: var(--text-gray); margin-bottom: 15px;"></i>
                        <p style="color: var(--text-gray);">No pending applications</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        // Sort by date (newest first)
        applications.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        
        let html = '';
        applications.forEach(app => {
            const submitted = new Date(app.submittedAt);
            const daysAgo = Math.floor((new Date() - submitted) / (1000 * 60 * 60 * 24));
            
            html += `
                <tr data-id="${app.id}">
                    <td><code>${app.id}</code></td>
                    <td>${app.fullName}</td>
                    <td><strong>${app.gameName}</strong></td>
                    <td>${app.age}</td>
                    <td>${app.staffExperience === 'yes' ? 'Yes' : 'No'}</td>
                    <td>
                        ${this.formatDate(app.submittedAt)}
                        ${daysAgo > 3 ? '<span class="badge warning" style="margin-left: 5px;">Old</span>' : ''}
                    </td>
                    <td>
                        <span class="status-badge status-pending">Pending</span>
                    </td>
                    <td>
                        <div class="table-actions">
                            <button class="btn-action view-btn" data-id="${app.id}" title="View">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-action accept-btn" data-id="${app.id}" title="Accept">
                                <i class="fas fa-check"></i>
                            </button>
                            <button class="btn-action reject-btn" data-id="${app.id}" title="Reject">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        container.innerHTML = html;
        
        // Add event listeners
        this.addTableEventListeners();
    }
    
    loadAcceptedApplications() {
        const container = document.getElementById('acceptedApplicationsTableBody') || 
                         this.createAcceptedSection();
        
        const applications = fixedStorage.getApplicationsByStatus('accepted');
        console.log(`Loading ${applications.length} accepted applications`);
        
        if (applications.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center" style="padding: 40px;">
                        <i class="fas fa-user-check" style="font-size: 3rem; color: var(--text-gray); margin-bottom: 15px;"></i>
                        <p style="color: var(--text-gray);">No accepted applications</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        // Sort by date (newest first)
        applications.sort((a, b) => new Date(b.decisionDate) - new Date(a.decisionDate));
        
        let html = '';
        applications.forEach(app => {
            html += `
                <tr data-id="${app.id}">
                    <td><code>${app.id}</code></td>
                    <td>${app.fullName}</td>
                    <td><strong>${app.gameName}</strong></td>
                    <td>${app.age}</td>
                    <td><span class="position-badge">${app.staffPosition || 'Trial Admin'}</span></td>
                    <td>${this.formatDate(app.decisionDate)}</td>
                    <td>${app.reviewedBy || 'System'}</td>
                    <td>
                        <div class="table-actions">
                            <button class="btn-action view-btn" data-id="${app.id}" title="View">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        container.innerHTML = html;
        
        // Add event listeners
        this.addTableEventListeners();
    }
    
    loadRejectedApplications() {
        const container = document.getElementById('rejectedApplicationsTableBody') || 
                         this.createRejectedSection();
        
        const applications = fixedStorage.getApplicationsByStatus('rejected');
        console.log(`Loading ${applications.length} rejected applications`);
        
        if (applications.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center" style="padding: 40px;">
                        <i class="fas fa-user-times" style="font-size: 3rem; color: var(--text-gray); margin-bottom: 15px;"></i>
                        <p style="color: var(--text-gray);">No rejected applications</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        // Sort by date (newest first)
        applications.sort((a, b) => new Date(b.decisionDate) - new Date(a.decisionDate));
        
        let html = '';
        applications.forEach(app => {
            const reason = app.rejectionReason || 'No reason provided';
            const shortReason = reason.length > 50 ? reason.substring(0, 50) + '...' : reason;
            
            html += `
                <tr data-id="${app.id}">
                    <td><code>${app.id}</code></td>
                    <td>${app.fullName}</td>
                    <td><strong>${app.gameName}</strong></td>
                    <td>${app.age}</td>
                    <td>${this.formatDate(app.decisionDate)}</td>
                    <td>${app.reviewedBy || 'System'}</td>
                    <td title="${reason}">${shortReason}</td>
                    <td>
                        <div class="table-actions">
                            <button class="btn-action view-btn" data-id="${app.id}" title="View">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-action review-btn" data-id="${app.id}" title="Review Again">
                                <i class="fas fa-redo"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        container.innerHTML = html;
        
        // Add event listeners
        this.addTableEventListeners();
    }
    
    createAcceptedSection() {
        const section = document.getElementById('acceptedSection');
        if (!section) return null;
        
        section.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-user-check"></i> Accepted Applications</h2>
                <div class="section-actions">
                    <button class="btn-admin" id="exportAcceptedBtn">
                        <i class="fas fa-download"></i> Export
                    </button>
                </div>
            </div>
            
            <div class="applications-table-container">
                <table class="applications-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Applicant</th>
                            <th>In-Game Name</th>
                            <th>Age</th>
                            <th>Position</th>
                            <th>Accepted</th>
                            <th>Reviewed By</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="acceptedApplicationsTableBody">
                        <!-- Accepted applications will load here -->
                    </tbody>
                </table>
            </div>
        `;
        
        return document.getElementById('acceptedApplicationsTableBody');
    }
    
    createRejectedSection() {
        const section = document.getElementById('rejectedSection');
        if (!section) return null;
        
        section.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-user-times"></i> Rejected Applications</h2>
            </div>
            
            <div class="applications-table-container">
                <table class="applications-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Applicant</th>
                            <th>In-Game Name</th>
                            <th>Age</th>
                            <th>Rejected</th>
                            <th>Reviewed By</th>
                            <th>Reason</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="rejectedApplicationsTableBody">
                        <!-- Rejected applications will load here -->
                    </tbody>
                </table>
            </div>
        `;
        
        return document.getElementById('rejectedApplicationsTableBody');
    }
    
    addTableEventListeners() {
        // View button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const appId = btn.dataset.id;
                this.showApplicationDetails(appId);
            });
        });
        
        // Accept button
        document.querySelectorAll('.accept-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const appId = btn.dataset.id;
                this.acceptApplication(appId);
            });
        });
        
        // Reject button
        document.querySelectorAll('.reject-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const appId = btn.dataset.id;
                this.rejectApplication(appId);
            });
        });
        
        // Review again button
        document.querySelectorAll('.review-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const appId = btn.dataset.id;
                this.reviewApplicationAgain(appId);
            });
        });
    }
    
    showApplicationDetails(appId) {
        const application = fixedStorage.getApplicationById(appId);
        if (!application) {
            alert('Application not found!');
            return;
        }
        
        const details = `
            <div style="padding: 20px;">
                <h3 style="color: var(--accent-gold); margin-bottom: 20px;">Application Details</h3>
                
                <div style="background: rgba(0,0,0,0.2); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <strong>ID:</strong> <code>${application.id}</code><br>
                    <strong>Status:</strong> <span class="status-badge status-${application.status}">${application.status}</span><br>
                    <strong>Submitted:</strong> ${this.formatDate(application.submittedAt)}
                </div>
                
                <h4 style="color: var(--text-light); margin-top: 20px;">Personal Information</h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
                    <div><strong>Full Name:</strong> ${application.fullName}</div>
                    <div><strong>In-Game Name:</strong> ${application.gameName}</div>
                    <div><strong>Age:</strong> ${application.age}</div>
                    <div><strong>Discord:</strong> ${application.discord}</div>
                </div>
                
                <h4 style="color: var(--text-light);">Experience</h4>
                <div style="background: rgba(0,0,0,0.1); padding: 10px; border-radius: 5px; margin-bottom: 20px;">
                    ${application.rpExperience}
                </div>
                
                ${application.status === 'rejected' && application.rejectionReason ? `
                    <h4 style="color: var(--error-red);">Rejection Reason</h4>
                    <div style="background: rgba(231,76,60,0.1); padding: 10px; border-radius: 5px;">
                        ${application.rejectionReason}
                    </div>
                ` : ''}
                
                ${application.status === 'accepted' && application.staffPosition ? `
                    <h4 style="color: var(--success-green);">Staff Position</h4>
                    <div style="background: rgba(46,204,113,0.1); padding: 10px; border-radius: 5px;">
                        ${application.staffPosition}
                    </div>
                ` : ''}
            </div>
        `;
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3>Application Details</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${details}
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="this.closest('.modal').remove()">Close</button>
                    ${application.status === 'pending' ? `
                        <button class="btn-admin-reject" onclick="fixedAdminDisplay.rejectApplication('${appId}'); this.closest('.modal').remove()">Reject</button>
                        <button class="btn-admin-accept" onclick="fixedAdminDisplay.acceptApplication('${appId}'); this.closest('.modal').remove()">Accept</button>
                    ` : ''}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add close button listener
        modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
    }
    
    acceptApplication(appId) {
        const position = prompt('Enter staff position (e.g., Trial Administrator):', 'Trial Administrator');
        if (!position) return;
        
        const success = fixedStorage.updateApplicationStatus(appId, 'accepted', {
            staffPosition: position,
            reviewedBy: localStorage.getItem('adminUsername') || 'Admin'
        });
        
        if (success) {
            alert('Application accepted successfully!');
            this.refreshCurrentSection();
        } else {
            alert('Failed to accept application');
        }
    }
    
    rejectApplication(appId) {
        const reason = prompt('Enter rejection reason:');
        if (!reason) return;
        
        const success = fixedStorage.updateApplicationStatus(appId, 'rejected', {
            rejectionReason: reason,
            reviewedBy: localStorage.getItem('adminUsername') || 'Admin'
        });
        
        if (success) {
            alert('Application rejected successfully!');
            this.refreshCurrentSection();
        } else {
            alert('Failed to reject application');
        }
    }
    
    reviewApplicationAgain(appId) {
        if (confirm('Move this application back to pending for review?')) {
            const success = fixedStorage.updateApplicationStatus(appId, 'pending', {
                reviewedBy: null
            });
            
            if (success) {
                alert('Application moved back to pending');
                this.refreshCurrentSection();
            }
        }
    }
    
    refreshCurrentSection() {
        this.loadSection(this.currentSection);
    }
    
    addRefreshButton() {
        const header = document.querySelector('.section-header');
        if (header) {
            const refreshBtn = document.createElement('button');
            refreshBtn.className = 'btn-admin';
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh';
            refreshBtn.style.marginLeft = '10px';
            refreshBtn.onclick = () => this.refreshCurrentSection();
            
            header.querySelector('.section-actions')?.appendChild(refreshBtn);
        }
    }
    
    updateElement(selector, value) {
        const element = document.querySelector(selector);
        if (element) element.textContent = value;
    }
    
    formatDate(dateString) {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    loadRecentActivity() {
        const container = document.getElementById('dashboardActivity');
        if (!container) return;
        
        const apps = fixedStorage.getApplications();
        const recent = apps.slice(0, 5); // Get 5 most recent
        
        let html = '';
        recent.forEach(app => {
            const timeAgo = this.getTimeAgo(new Date(app.submittedAt));
            html += `
                <div class="activity-item">
                    <div class="activity-icon status-${app.status}">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-header">
                            <strong>${app.fullName}</strong>
                            <span class="activity-time">${timeAgo}</span>
                        </div>
                        <p>${app.gameName} • ${app.status.toUpperCase()}</p>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }
    
    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        let interval = Math.floor(seconds / 86400);
        if (interval >= 1) return interval + 'd ago';
        
        interval = Math.floor(seconds / 3600);
        if (interval >= 1) return interval + 'h ago';
        
        interval = Math.floor(seconds / 60);
        if (interval >= 1) return interval + 'm ago';
        
        return 'just now';
    }
    
    loadAnalytics() {
        // Placeholder for analytics
        const section = document.getElementById('analyticsSection');
        if (section) {
            section.innerHTML = `
                <div class="section-header">
                    <h2><i class="fas fa-chart-bar"></i> Analytics</h2>
                </div>
                <div style="padding: 40px; text-align: center; color: var(--text-gray);">
                    <i class="fas fa-chart-pie" style="font-size: 4rem; margin-bottom: 20px;"></i>
                    <h3>Analytics Coming Soon</h3>
                    <p>Detailed charts and statistics will be available in a future update.</p>
                </div>
            `;
        }
    }
    
    loadSettings() {
        // Placeholder for settings
        const section = document.getElementById('settingsSection');
        if (section) {
            section.innerHTML = `
                <div class="section-header">
                    <h2><i class="fas fa-cog"></i> Settings</h2>
                </div>
                <div style="padding: 40px; text-align: center; color: var(--text-gray);">
                    <i class="fas fa-cogs" style="font-size: 4rem; margin-bottom: 20px;"></i>
                    <h3>Settings Panel</h3>
                    <p>Admin settings will be available in a future update.</p>
                </div>
            `;
        }
    }
}

// Initialize and make globally available
const fixedAdminDisplay = new FixedAdminDisplay();
window.fixedAdminDisplay = fixedAdminDisplay;