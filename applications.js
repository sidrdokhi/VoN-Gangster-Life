// Applications Management Module
class ApplicationsManager {
    constructor() {
        this.applications = [];
        this.loadApplications();
    }
    
    loadApplications() {
        // Load applications from localStorage
        const stored = localStorage.getItem('staffApplications');
        this.applications = stored ? JSON.parse(stored) : [];
        
        // If no applications, create some sample data for demonstration
        if (this.applications.length === 0) {
            this.createSampleApplications();
        }
        
        return this.applications;
    }
    
    createSampleApplications() {
        const sampleApps = [
            {
                id: 'APP-2023-001',
                fullName: 'John Doe',
                gameName: 'John_Doe',
                age: '25',
                discord: 'johndoe#1234',
                rpExperience: 'I have been roleplaying for 3 years in various MTA servers. I specialize in gang RP and have experience with serious roleplay scenarios.',
                staffExperience: 'yes',
                staffDetails: 'I was a moderator on "Los Santos Life" server for 6 months.',
                question1: 'Metagaming is using out-of-character knowledge in-character. This includes using information from Discord, streams, or other sources that your character would not know.',
                question2: '1. Warn the player\n2. If they continue, use /mute or /kick\n3. For serious violations, use /tempban\n4. Document the incident',
                question3: 'I would separate the players, hear both sides, check any evidence, and make a fair decision based on server rules.',
                command1: '/bring [player]',
                command2: '/goto [player]',
                command3: '/tempban [player] [time] [reason]',
                motivation: 'I want to help maintain a fair and fun environment for all players. I have experience and I love this server.',
                status: 'pending',
                submittedAt: '2023-10-15T14:30:00Z',
                reviewedBy: null,
                decisionDate: null,
                rejectionReason: null,
                staffPosition: null
            },
            {
                id: 'APP-2023-002',
                fullName: 'Jane Smith',
                gameName: 'Jane_S',
                age: '22',
                discord: 'janesmith#5678',
                rpExperience: '2 years of RP experience, mostly in civilian and business RP.',
                staffExperience: 'no',
                staffDetails: '',
                question1: 'Using information your character wouldnt know, like from Discord.',
                question2: 'Warn, then take appropriate action based on severity.',
                question3: 'Listen to both players and find a fair solution.',
                command1: '/bring',
                command2: '/goto',
                command3: '/ban',
                motivation: 'I want to learn and help the community grow.',
                status: 'accepted',
                submittedAt: '2023-10-10T10:15:00Z',
                reviewedBy: 'Admin_Mike',
                decisionDate: '2023-10-12T16:20:00Z',
                rejectionReason: null,
                staffPosition: 'Trial Administrator'
            },
            {
                id: 'APP-2023-003',
                fullName: 'Bob Johnson',
                gameName: 'Bob_The_Builder',
                age: '19',
                discord: 'bobj#9012',
                rpExperience: '1 year of RP',
                staffExperience: 'yes',
                staffDetails: 'Was admin on another server',
                question1: 'Dont know',
                question2: 'Ban them',
                question3: 'Ignore them',
                command1: 'dont know',
                command2: 'dont know',
                command3: 'dont know',
                motivation: 'I want powers',
                status: 'rejected',
                submittedAt: '2023-10-05T09:45:00Z',
                reviewedBy: 'Senior_Admin',
                decisionDate: '2023-10-06T11:30:00Z',
                rejectionReason: 'Poor quality answers and wrong motivation',
                staffPosition: null
            }
        ];
        
        this.applications = sampleApps;
        this.saveApplications();
    }
    
    saveApplications() {
        localStorage.setItem('staffApplications', JSON.stringify(this.applications));
    }
    
    getApplicationById(id) {
        return this.applications.find(app => app.id === id);
    }
    
    getApplicationsByStatus(status) {
        return this.applications.filter(app => app.status === status);
    }
    
    getAllApplications() {
        return this.applications;
    }
    
    createApplication(applicationData) {
        const application = {
            id: AppUtils.generateId(),
            ...applicationData,
            status: 'pending',
            submittedAt: new Date().toISOString(),
            reviewedBy: null,
            decisionDate: null,
            rejectionReason: null,
            staffPosition: null
        };
        
        this.applications.push(application);
        this.saveApplications();
        return application;
    }
    
    updateApplication(id, updates) {
        const index = this.applications.findIndex(app => app.id === id);
        
        if (index !== -1) {
            this.applications[index] = {
                ...this.applications[index],
                ...updates
            };
            
            this.saveApplications();
            return this.applications[index];
        }
        
        return null;
    }
    
    acceptApplication(id, staffPosition = 'Trial Administrator', reviewedBy) {
        return this.updateApplication(id, {
            status: 'accepted',
            decisionDate: new Date().toISOString(),
            reviewedBy: reviewedBy || 'System',
            staffPosition: staffPosition
        });
    }
    
    rejectApplication(id, reason, reviewedBy) {
        return this.updateApplication(id, {
            status: 'rejected',
            decisionDate: new Date().toISOString(),
            reviewedBy: reviewedBy || 'System',
            rejectionReason: reason
        });
    }
    
    deleteApplication(id) {
        const index = this.applications.findIndex(app => app.id === id);
        
        if (index !== -1) {
            this.applications.splice(index, 1);
            this.saveApplications();
            return true;
        }
        
        return false;
    }
    
    getStatistics() {
        const total = this.applications.length;
        const pending = this.getApplicationsByStatus('pending').length;
        const accepted = this.getApplicationsByStatus('accepted').length;
        const rejected = this.getApplicationsByStatus('rejected').length;
        
        return {
            total,
            pending,
            accepted,
            rejected,
            acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0
        };
    }
    
    searchApplications(query, filters = {}) {
        let results = [...this.applications];
        
        // Apply search query
        if (query) {
            const searchTerms = query.toLowerCase().split(' ');
            results = results.filter(app => {
                const searchString = [
                    app.fullName,
                    app.gameName,
                    app.id,
                    app.discord,
                    app.status
                ].join(' ').toLowerCase();
                
                return searchTerms.every(term => searchString.includes(term));
            });
        }
        
        // Apply filters
        if (filters.status) {
            results = results.filter(app => app.status === filters.status);
        }
        
        if (filters.startDate) {
            const start = new Date(filters.startDate);
            results = results.filter(app => new Date(app.submittedAt) >= start);
        }
        
        if (filters.endDate) {
            const end = new Date(filters.endDate);
            end.setHours(23, 59, 59, 999);
            results = results.filter(app => new Date(app.submittedAt) <= end);
        }
        
        // Sort by date (newest first)
        results.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        
        return results;
    }
}

// Initialize applications manager
const applicationsManager = new ApplicationsManager();

// Status Page Functions
function initializeStatusPage() {
    const checkStatusBtn = document.getElementById('checkStatusBtn');
    const applicationIdInput = document.getElementById('applicationId');
    const statusResult = document.getElementById('statusResult');
    const recoverIdBtn = document.getElementById('recoverIdBtn');
    const searchBtn = document.getElementById('searchBtn');
    
    // Check status button
    if (checkStatusBtn) {
        checkStatusBtn.addEventListener('click', checkApplicationStatus);
    }
    
    // Enter key in input field
    if (applicationIdInput) {
        applicationIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                checkApplicationStatus();
            }
        });
    }
    
    // Search button
    if (searchBtn) {
        searchBtn.addEventListener('click', checkApplicationStatus);
    }
    
    // Recover ID button
    if (recoverIdBtn) {
        recoverIdBtn.addEventListener('click', showRecoverIdModal);
    }
    
    // Recover ID modal
    const cancelRecoverBtn = document.getElementById('cancelRecoverBtn');
    const sendRecoveryBtn = document.getElementById('sendRecoveryBtn');
    const closeRecoveryBtn = document.querySelector('#forgotPasswordModal .modal-close');
    
    if (cancelRecoverBtn) {
        cancelRecoverBtn.addEventListener('click', () => AppUtils.hideModal('recoverModal'));
    }
    
    if (sendRecoveryBtn) {
        sendRecoveryBtn.addEventListener('click', sendRecoveryEmail);
    }
    
    if (closeRecoveryBtn) {
        closeRecoveryBtn.addEventListener('click', () => AppUtils.hideModal('recoverModal'));
    }
    
    // Appeal functionality
    const appealBtn = document.getElementById('appealBtn');
    const cancelAppealBtn = document.getElementById('cancelAppealBtn');
    const submitAppealBtn = document.getElementById('submitAppealBtn');
    const closeAppealBtn = document.querySelector('#appealModal .modal-close');
    
    if (appealBtn) {
        appealBtn.addEventListener('click', showAppealModal);
    }
    
    if (cancelAppealBtn) {
        cancelAppealBtn.addEventListener('click', () => AppUtils.hideModal('appealModal'));
    }
    
    if (submitAppealBtn) {
        submitAppealBtn.addEventListener('click', submitAppeal);
    }
    
    if (closeAppealBtn) {
        closeAppealBtn.addEventListener('click', () => AppUtils.hideModal('appealModal'));
    }
}

// Check application status
function checkApplicationStatus() {
    const applicationIdInput = document.getElementById('applicationId');
    const statusResult = document.getElementById('statusResult');
    
    if (!applicationIdInput || !statusResult) return;
    
    const applicationId = applicationIdInput.value.trim();
    
    if (!applicationId) {
        AppUtils.showNotification('Please enter an Application ID', 'error');
        applicationIdInput.focus();
        return;
    }
    
    // Show loading
    statusResult.innerHTML = `
        <div class="status-loading">
            <div class="spinner"></div>
            <p>Checking application status...</p>
        </div>
    `;
    statusResult.style.display = 'block';
    
    // Simulate API delay
    setTimeout(() => {
        const application = applicationsManager.getApplicationById(applicationId);
        
        if (!application) {
            showNoResults(applicationId);
            return;
        }
        
        displayApplicationStatus(application);
    }, 1000);
}

// Display application status
function displayApplicationStatus(application) {
    const statusResult = document.getElementById('statusResult');
    if (!statusResult) return;
    
    let templateId;
    
    switch (application.status) {
        case 'pending':
            templateId = 'pendingTemplate';
            break;
        case 'accepted':
            templateId = 'acceptedTemplate';
            break;
        case 'rejected':
            templateId = 'rejectedTemplate';
            break;
        default:
            templateId = 'pendingTemplate';
    }
    
    const template = document.getElementById(templateId);
    if (!template) return;
    
    const clone = template.content.cloneNode(true);
    const statusCard = clone.querySelector('.status-card');
    
    // Fill in application data
    fillTemplateData(clone, application);
    
    // Clear and display result
    statusResult.innerHTML = '';
    statusResult.appendChild(clone);
    statusResult.style.display = 'block';
    
    // Scroll to result
    statusResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Fill template with application data
function fillTemplateData(clone, application) {
    // Common fields
    const idDisplay = clone.querySelector('.id-display');
    if (idDisplay) idDisplay.textContent = application.id;
    
    const applicantName = clone.querySelector('.applicant-name');
    if (applicantName) applicantName.textContent = application.fullName;
    
    const submitDate = clone.querySelector('.submit-date');
    if (submitDate) submitDate.textContent = AppUtils.formatDate(application.submittedAt);
    
    // Status specific fields
    if (application.status === 'accepted') {
        const decisionDate = clone.querySelector('.decision-date');
        if (decisionDate) decisionDate.textContent = AppUtils.formatDate(application.decisionDate);
        
        const staffPosition = clone.querySelector('.staff-position');
        if (staffPosition) staffPosition.textContent = application.staffPosition || 'Trial Administrator';
    }
    
    if (application.status === 'rejected') {
        const decisionDate = clone.querySelector('.decision-date');
        if (decisionDate) decisionDate.textContent = AppUtils.formatDate(application.decisionDate);
        
        const reviewerName = clone.querySelector('.reviewer-name');
        if (reviewerName) reviewerName.textContent = application.reviewedBy || 'Administrator';
        
        const reasonText = clone.querySelector('.reason-text');
        if (reasonText && application.rejectionReason) {
            reasonText.textContent = application.rejectionReason;
        }
    }
}

// Show no results message
function showNoResults(applicationId) {
    const statusResult = document.getElementById('statusResult');
    if (!statusResult) return;
    
    statusResult.innerHTML = `
        <div class="no-results">
            <i class="fas fa-search"></i>
            <h3>Application Not Found</h3>
            <p>No application found with ID: <strong>${applicationId}</strong></p>
            <p>Please check the ID and try again, or use the "Recover ID" option if you've lost it.</p>
            <div class="action-buttons" style="margin-top: 1.5rem;">
                <button class="btn-secondary" onclick="document.getElementById('applicationId').focus()">
                    <i class="fas fa-edit"></i> Try Another ID
                </button>
                <button class="btn-primary" onclick="showRecoverIdModal()">
                    <i class="fas fa-key"></i> Recover ID
                </button>
            </div>
        </div>
    `;
    statusResult.style.display = 'block';
}

// Show recover ID modal
function showRecoverIdModal() {
    AppUtils.showModal('recoverModal');
}

// Send recovery email
function sendRecoveryEmail() {
    const emailInput = document.getElementById('recoverEmail');
    const gameNameInput = document.getElementById('recoverGameName');
    
    if (!emailInput || !gameNameInput) return;
    
    const email = emailInput.value.trim();
    const gameName = gameNameInput.value.trim();
    
    if (!email || !gameName) {
        AppUtils.showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // Find application by email/game name (simulated)
    const applications = applicationsManager.getAllApplications();
    const foundApp = applications.find(app => 
        app.gameName.toLowerCase() === gameName.toLowerCase()
    );
    
    if (foundApp) {
        // In a real application, you would send an email here
        AppUtils.showNotification(
            `Recovery email sent to ${email}. Check your inbox for your Application ID.`,
            'success'
        );
        AppUtils.hideModal('recoverModal');
        
        // Clear form
        emailInput.value = '';
        gameNameInput.value = '';
    } else {
        AppUtils.showNotification(
            'No application found with that information. Please check the details and try again.',
            'error'
        );
    }
}

// Show appeal modal
function showAppealModal() {
    AppUtils.showModal('appealModal');
}

// Submit appeal
function submitAppeal() {
    const appealReason = document.getElementById('appealReason');
    
    if (!appealReason) return;
    
    const reason = appealReason.value.trim();
    
    if (!reason) {
        AppUtils.showNotification('Please provide a reason for your appeal', 'error');
        return;
    }
    
    // Get current application ID
    const applicationIdInput = document.getElementById('applicationId');
    const applicationId = applicationIdInput ? applicationIdInput.value.trim() : '';
    
    // In a real application, you would send this to the server
    AppUtils.showNotification(
        'Your appeal has been submitted. A senior administrator will review it shortly.',
        'success'
    );
    
    AppUtils.hideModal('appealModal');
    appealReason.value = '';
    
    // Log appeal (simulated)
    console.log(`Appeal submitted for ${applicationId}: ${reason}`);
}

// Admin Panel Functions
function initializeAdminPanelApplications() {
    // Only initialize if we're on the admin panel
    if (!document.querySelector('.admin-panel-page')) return;
    
    loadApplicationsTable();
    setupAdminEventListeners();
    updateDashboardStats();
}

// Load applications table
function loadApplicationsTable(filterStatus = 'pending') {
    const tableBody = document.getElementById('applicationsTableBody');
    if (!tableBody) return;
    
    const applications = applicationsManager.getApplicationsByStatus(filterStatus);
    
    tableBody.innerHTML = '';
    
    if (applications.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    <div class="no-applications">
                        <i class="fas fa-inbox"></i>
                        <p>No ${filterStatus} applications found</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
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
    
    // Add event listeners to action buttons
    addTableActionListeners();
}

// Setup admin event listeners
function setupAdminEventListeners() {
    // Application search
    const searchInput = document.getElementById('applicationSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleApplicationSearch, 300));
    }
    
    // Application filter
    const filterSelect = document.getElementById('applicationFilter');
    if (filterSelect) {
        filterSelect.addEventListener('change', handleApplicationFilter);
    }
    
    // View application details
    document.addEventListener('click', (e) => {
        if (e.target.closest('.view-btn')) {
            const button = e.target.closest('.view-btn');
            const appId = button.dataset.id;
            showApplicationDetails(appId);
        }
        
        if (e.target.closest('.accept-btn')) {
            const button = e.target.closest('.accept-btn');
            const appId = button.dataset.id;
            showAcceptModal(appId);
        }
        
        if (e.target.closest('.reject-btn')) {
            const button = e.target.closest('.reject-btn');
            const appId = button.dataset.id;
            showRejectModal(appId);
        }
    });
    
    // Reject modal
    const cancelRejectBtn = document.getElementById('cancelRejectBtn');
    const confirmRejectBtn = document.getElementById('confirmRejectBtn');
    
    if (cancelRejectBtn) {
        cancelRejectBtn.addEventListener('click', () => AppUtils.hideModal('rejectModal'));
    }
    
    if (confirmRejectBtn) {
        confirmRejectBtn.addEventListener('click', confirmRejectApplication);
    }
    
    // Rejection template buttons
    document.querySelectorAll('.template-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const template = this.dataset.template;
            const reasonTextarea = document.getElementById('rejectReason');
            
            const templates = {
                'insufficient-experience': 'Your application has been rejected due to insufficient roleplay experience. We require at least 6 months of serious RP experience for staff positions.',
                'poor-answers': 'Your answers to the knowledge test questions were incomplete or showed lack of understanding of server rules and admin responsibilities.',
                'rule-violation': 'Our records show previous rule violations on our server. We cannot accept staff applications from players with a history of rule breaking.',
                'other': ''
            };
            
            if (reasonTextarea && templates[template]) {
                reasonTextarea.value = templates[template];
            }
        });
    });
    
    // Accept modal
    const cancelAcceptBtn = document.getElementById('cancelAcceptBtn');
    const confirmAcceptBtn = document.getElementById('confirmAcceptBtn');
    
    if (cancelAcceptBtn) {
        cancelAcceptBtn.addEventListener('click', () => AppUtils.hideModal('acceptModal'));
    }
    
    if (confirmAcceptBtn) {
        confirmAcceptBtn.addEventListener('click', confirmAcceptApplication);
    }
    
    // Export functionality
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', showExportModal);
    }
    
    const generateExportBtn = document.getElementById('generateExportBtn');
    if (generateExportBtn) {
        generateExportBtn.addEventListener('click', generateExport);
    }
    
    const cancelExportBtn = document.getElementById('cancelExportBtn');
    if (cancelExportBtn) {
        cancelExportBtn.addEventListener('click', () => AppUtils.hideModal('exportModal'));
    }
    
    // Quick actions
    const viewAllPendingBtn = document.getElementById('viewAllPendingBtn');
    if (viewAllPendingBtn) {
        viewAllPendingBtn.addEventListener('click', () => {
            document.querySelector('[data-section="applications"]').click();
        });
    }
    
    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', showExportModal);
    }
    
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshApplications);
    }
}

// Add table action listeners
function addTableActionListeners() {
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const appId = this.dataset.id;
            showApplicationDetails(appId);
        });
    });
    
    document.querySelectorAll('.accept-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const appId = this.dataset.id;
            showAcceptModal(appId);
        });
    });
    
    document.querySelectorAll('.reject-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const appId = this.dataset.id;
            showRejectModal(appId);
        });
    });
}

// Show application details
function showApplicationDetails(applicationId) {
    const application = applicationsManager.getApplicationById(applicationId);
    if (!application) return;
    
    const modalContent = document.getElementById('applicationDetailContent');
    if (!modalContent) return;
    
    modalContent.innerHTML = generateAdminApplicationDetails(application);
    AppUtils.showModal('applicationDetailModal');
    
    // Store current application ID in modal for action buttons
    const modal = document.getElementById('applicationDetailModal');
    modal.dataset.currentAppId = applicationId;
}

// Generate admin application details HTML
function generateAdminApplicationDetails(application) {
    return `
        <div class="application-details-admin">
            <div class="detail-header">
                <div class="detail-id">
                    <h4>Application ID:</h4>
                    <code>${application.id}</code>
                </div>
                <div class="detail-status">
                    <h4>Status:</h4>
                    <span class="status-badge status-${application.status}">
                        ${application.status.toUpperCase()}
                    </span>
                </div>
            </div>
            
            <div class="detail-sections">
                <div class="detail-section">
                    <h4><i class="fas fa-user"></i> Personal Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Full Name:</label>
                            <span>${application.fullName}</span>
                        </div>
                        <div class="detail-item">
                            <label>In-Game Name:</label>
                            <span>${application.gameName}</span>
                        </div>
                        <div class="detail-item">
                            <label>Age:</label>
                            <span>${application.age}</span>
                        </div>
                        <div class="detail-item">
                            <label>Discord:</label>
                            <span>${application.discord}</span>
                        </div>
                        <div class="detail-item">
                            <label>Submitted:</label>
                            <span>${AppUtils.formatDate(application.submittedAt)}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-history"></i> Experience</h4>
                    <div class="detail-item">
                        <label>RP Experience:</label>
                        <div class="detail-text">${application.rpExperience.replace(/\n/g, '<br>')}</div>
                    </div>
                    <div class="detail-item">
                        <label>Previous Staff Experience:</label>
                        <span>${application.staffExperience === 'yes' ? 'Yes' : 'No'}</span>
                    </div>
                    ${application.staffExperience === 'yes' && application.staffDetails ? `
                        <div class="detail-item">
                            <label>Experience Details:</label>
                            <div class="detail-text">${application.staffDetails.replace(/\n/g, '<br>')}</div>
                        </div>
                    ` : ''}
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-brain"></i> Knowledge Test Answers</h4>
                    <div class="detail-item">
                        <label>1. Metagaming:</label>
                        <div class="detail-text">${application.question1.replace(/\n/g, '<br>')}</div>
                    </div>
                    <div class="detail-item">
                        <label>2. Rule Breakers:</label>
                        <div class="detail-text">${application.question2.replace(/\n/g, '<br>')}</div>
                    </div>
                    <div class="detail-item">
                        <label>3. Conflict Resolution:</label>
                        <div class="detail-text">${application.question3.replace(/\n/g, '<br>')}</div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-terminal"></i> Admin Commands</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Bring Player:</label>
                            <code>${application.command1}</code>
                        </div>
                        <div class="detail-item">
                            <label>Go to Player:</label>
                            <code>${application.command2}</code>
                        </div>
                        <div class="detail-item">
                            <label>Temporary Ban:</label>
                            <code>${application.command3}</code>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-star"></i> Motivation</h4>
                    <div class="detail-text">${application.motivation.replace(/\n/g, '<br>')}</div>
                </div>
                
                ${application.status !== 'pending' ? `
                    <div class="detail-section">
                        <h4><i class="fas fa-clipboard-check"></i> Decision Details</h4>
                        <div class="detail-grid">
                            <div class="detail-item">
                                <label>Status:</label>
                                <span class="status-badge status-${application.status}">
                                    ${application.status.toUpperCase()}
                                </span>
                            </div>
                            <div class="detail-item">
                                <label>Reviewed By:</label>
                                <span>${application.reviewedBy || 'N/A'}</span>
                            </div>
                            <div class="detail-item">
                                <label>Decision Date:</label>
                                <span>${application.decisionDate ? AppUtils.formatDate(application.decisionDate) : 'N/A'}</span>
                            </div>
                            ${application.staffPosition ? `
                                <div class="detail-item">
                                    <label>Staff Position:</label>
                                    <span>${application.staffPosition}</span>
                                </div>
                            ` : ''}
                        </div>
                        ${application.rejectionReason ? `
                            <div class="detail-item">
                                <label>Rejection Reason:</label>
                                <div class="detail-text warning">${application.rejectionReason}</div>
                            </div>
                        ` : ''}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Show reject modal
function showRejectModal(applicationId) {
    const modal = document.getElementById('rejectModal');
    if (!modal) return;
    
    modal.dataset.appId = applicationId;
    AppUtils.showModal('rejectModal');
    
    // Clear previous reason
    const reasonTextarea = document.getElementById('rejectReason');
    if (reasonTextarea) {
        reasonTextarea.value = '';
    }
}

// Confirm reject application
function confirmRejectApplication() {
    const modal = document.getElementById('rejectModal');
    const applicationId = modal.dataset.appId;
    const reasonTextarea = document.getElementById('rejectReason');
    
    if (!applicationId || !reasonTextarea) return;
    
    const reason = reasonTextarea.value.trim();
    
    if (!reason) {
        AppUtils.showNotification('Please provide a reason for rejection', 'error');
        return;
    }
    
    // Get current admin username
    const adminUsername = localStorage.getItem('adminUsername') || 'Admin';
    
    // Reject application
    const updated = applicationsManager.rejectApplication(applicationId, reason, adminUsername);
    
    if (updated) {
        AppUtils.showNotification('Application rejected successfully', 'success');
        AppUtils.hideModal('rejectModal');
        
        // Refresh tables and stats
        loadApplicationsTable('pending');
        updateDashboardStats();
        
        // Close detail modal if open
        AppUtils.hideModal('applicationDetailModal');
    } else {
        AppUtils.showNotification('Failed to reject application', 'error');
    }
}

// Show accept modal
function showAcceptModal(applicationId) {
    const modal = document.getElementById('acceptModal');
    if (!modal) return;
    
    modal.dataset.appId = applicationId;
    AppUtils.showModal('acceptModal');
}

// Confirm accept application
function confirmAcceptApplication() {
    const modal = document.getElementById('acceptModal');
    const applicationId = modal.dataset.appId;
    const staffPositionSelect = document.getElementById('staffPosition');
    
    if (!applicationId || !staffPositionSelect) return;
    
    const staffPosition = staffPositionSelect.value;
    
    // Get current admin username
    const adminUsername = localStorage.getItem('adminUsername') || 'Admin';
    
    // Accept application
    const updated = applicationsManager.acceptApplication(applicationId, staffPosition, adminUsername);
    
    if (updated) {
        AppUtils.showNotification('Application accepted successfully', 'success');
        AppUtils.hideModal('acceptModal');
        
        // Refresh tables and stats
        loadApplicationsTable('pending');
        updateDashboardStats();
        
        // Close detail modal if open
        AppUtils.hideModal('applicationDetailModal');
    } else {
        AppUtils.showNotification('Failed to accept application', 'error');
    }
}

// Handle application search
function handleApplicationSearch() {
    const searchInput = document.getElementById('applicationSearch');
    const filterSelect = document.getElementById('applicationFilter');
    
    if (!searchInput || !filterSelect) return;
    
    const query = searchInput.value.trim();
    const filterValue = filterSelect.value;
    
    // Implement search logic here
    console.log('Search:', query, 'Filter:', filterValue);
    
    // For now, just reload the table
    loadApplicationsTable('pending');
}

// Handle application filter
function handleApplicationFilter() {
    const filterSelect = document.getElementById('applicationFilter');
    if (!filterSelect) return;
    
    const filterValue = filterSelect.value;
    
    // Map filter values to status
    let status = 'pending';
    switch (filterValue) {
        case 'all':
            // Show all applications (not just pending)
            break;
        case 'today':
            // Filter by date
            break;
        case 'week':
            // Filter by week
            break;
        case 'old':
            // Filter old applications
            break;
    }
    
    loadApplicationsTable(status);
}

// Update dashboard statistics
function updateDashboardStats() {
    const stats = applicationsManager.getStatistics();
    
    // Update stats cards
    const totalEl = document.getElementById('totalApplications');
    const pendingEl = document.getElementById('pendingApplications');
    const acceptanceRateEl = document.getElementById('acceptanceRate');
    const avgReviewTimeEl = document.getElementById('avgReviewTime');
    
    if (totalEl) totalEl.textContent = stats.total;
    if (pendingEl) pendingEl.textContent = stats.pending;
    if (acceptanceRateEl) acceptanceRateEl.textContent = `${stats.acceptanceRate}%`;
    
    // Calculate average review time (simulated)
    if (avgReviewTimeEl) {
        const avgTime = stats.total > 0 ? Math.floor(Math.random() * 24) + 1 : 0;
        avgReviewTimeEl.textContent = `${avgTime}h`;
    }
    
    // Update badges
    const pendingBadge = document.getElementById('pendingBadge');
    if (pendingBadge) pendingBadge.textContent = stats.pending;
    
    // Update stats in admin login page
    updateAdminLoginStats(stats);
}

// Update stats on admin login page
function updateAdminLoginStats(stats) {
    const pendingStats = document.getElementById('pendingStats');
    const acceptedStats = document.getElementById('acceptedStats');
    const rejectedStats = document.getElementById('rejectedStats');
    
    if (pendingStats) pendingStats.textContent = stats.pending;
    if (acceptedStats) acceptedStats.textContent = stats.accepted;
    if (rejectedStats) rejectedStats.textContent = stats.rejected;
}

// Show export modal
function showExportModal() {
    AppUtils.showModal('exportModal');
    
    // Set default dates
    const startDate = document.getElementById('exportStartDate');
    const endDate = document.getElementById('exportEndDate');
    
    if (startDate && endDate) {
        const now = new Date();
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        
        startDate.value = oneMonthAgo.toISOString().split('T')[0];
        endDate.value = now.toISOString().split('T')[0];
    }
}

// Generate export
function generateExport() {
    const format = document.querySelector('input[name="exportFormat"]:checked').value;
    const startDate = document.getElementById('exportStartDate').value;
    const endDate = document.getElementById('exportEndDate').value;
    
    // Get selected fields
    const selectedFields = [];
    document.querySelectorAll('input[name="exportFields"]:checked').forEach(checkbox => {
        selectedFields.push(checkbox.value);
    });
    
    // Get applications in date range
    const allApplications = applicationsManager.getAllApplications();
    const filteredApplications = allApplications.filter(app => {
        const appDate = new Date(app.submittedAt);
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;
        
        if (start && appDate < start) return false;
        if (end && appDate > end) return false;
        
        return true;
    });
    
    // Filter fields
    const exportData = filteredApplications.map(app => {
        const exportApp = { id: app.id, status: app.status, submittedAt: app.submittedAt };
        
        if (selectedFields.includes('personal')) {
            exportApp.fullName = app.fullName;
            exportApp.gameName = app.gameName;
            exportApp.age = app.age;
            exportApp.discord = app.discord;
        }
        
        if (selectedFields.includes('answers')) {
            exportApp.rpExperience = app.rpExperience;
            exportApp.staffExperience = app.staffExperience;
            exportApp.motivation = app.motivation;
        }
        
        if (selectedFields.includes('status')) {
            exportApp.reviewedBy = app.reviewedBy;
            exportApp.decisionDate = app.decisionDate;
            exportApp.rejectionReason = app.rejectionReason;
            exportApp.staffPosition = app.staffPosition;
        }
        
        return exportApp;
    });
    
    // Generate file based on format
    let content, mimeType, fileName;
    
    switch (format) {
        case 'csv':
            content = generateCSV(exportData);
            mimeType = 'text/csv';
            fileName = `staff-applications-${new Date().toISOString().split('T')[0]}.csv`;
            break;
        case 'json':
            content = JSON.stringify(exportData, null, 2);
            mimeType = 'application/json';
            fileName = `staff-applications-${new Date().toISOString().split('T')[0]}.json`;
            break;
        case 'excel':
            // For Excel, we'll create CSV (real Excel would require a library)
            content = generateCSV(exportData);
            mimeType = 'text/csv';
            fileName = `staff-applications-${new Date().toISOString().split('T')[0]}.csv`;
            break;
    }
    
    // Download file
    downloadFile(content, mimeType, fileName);
    AppUtils.hideModal('exportModal');
    AppUtils.showNotification('Export generated successfully', 'success');
}

// Generate CSV from data
function generateCSV(data) {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const rows = data.map(obj => headers.map(header => {
        const value = obj[header];
        // Handle values that might contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
    }));
    
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

// Download file
function downloadFile(content, mimeType, fileName) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Refresh applications
function refreshApplications() {
    // Show loading
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        const originalHtml = refreshBtn.innerHTML;
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        refreshBtn.disabled = true;
        
        // Simulate refresh delay
        setTimeout(() => {
            // Reload applications
            applicationsManager.loadApplications();
            loadApplicationsTable('pending');
            updateDashboardStats();
            
            // Reset button
            refreshBtn.innerHTML = originalHtml;
            refreshBtn.disabled = false;
            
            AppUtils.showNotification('Applications refreshed', 'success');
        }, 1000);
    }
}

// Debounce function for search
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

// Export functions
window.applicationsManager = applicationsManager;
window.initializeStatusPage = initializeStatusPage;
window.initializeAdminPanelApplications = initializeAdminPanelApplications;
// ... الكود السابق يبقى كما هو ...

// Admin Panel Functions
function initializeAdminPanelApplications() {
    // Only initialize if we're on the admin panel
    if (!document.querySelector('.admin-panel-page')) return;
    
    loadApplicationsTable('pending');
    setupAdminEventListeners();
    updateDashboardStats();
    
    // Debug: Check if functions are loaded
    console.log('Admin panel initialized');
    console.log('showApplicationDetails function exists:', typeof showApplicationDetails);
    console.log('showAcceptModal function exists:', typeof showAcceptModal);
    console.log('showRejectModal function exists:', typeof showRejectModal);
}

// Load applications table
function loadApplicationsTable(filterStatus = 'pending') {
    const tableBody = document.getElementById('applicationsTableBody');
    if (!tableBody) {
        console.error('Table body not found!');
        return;
    }
    
    const applications = applicationsManager.getApplicationsByStatus(filterStatus);
    console.log(`Loading ${applications.length} ${filterStatus} applications`);
    
    tableBody.innerHTML = '';
    
    if (applications.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    <div class="no-applications">
                        <i class="fas fa-inbox"></i>
                        <p>No ${filterStatus} applications found</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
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
    
    // Add event listeners to action buttons
    addTableActionListeners();
}

// Setup admin event listeners
function setupAdminEventListeners() {
    console.log('Setting up admin event listeners...');
    
    // Application search
    const searchInput = document.getElementById('applicationSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleApplicationSearch, 300));
    }
    
    // Application filter
    const filterSelect = document.getElementById('applicationFilter');
    if (filterSelect) {
        filterSelect.addEventListener('change', handleApplicationFilter);
    }
    
    // Reject modal buttons
    const cancelRejectBtn = document.getElementById('cancelRejectBtn');
    const confirmRejectBtn = document.getElementById('confirmRejectBtn');
    
    if (cancelRejectBtn) {
        cancelRejectBtn.addEventListener('click', () => AppUtils.hideModal('rejectModal'));
    }
    
    if (confirmRejectBtn) {
        confirmRejectBtn.addEventListener('click', confirmRejectApplication);
    }
    
    // Rejection template buttons
    document.querySelectorAll('.template-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const template = this.dataset.template;
            const reasonTextarea = document.getElementById('rejectReason');
            
            const templates = {
                'insufficient-experience': 'Your application has been rejected due to insufficient roleplay experience. We require at least 6 months of serious RP experience for staff positions.',
                'poor-answers': 'Your answers to the knowledge test questions were incomplete or showed lack of understanding of server rules and admin responsibilities.',
                'rule-violation': 'Our records show previous rule violations on our server. We cannot accept staff applications from players with a history of rule breaking.',
                'other': ''
            };
            
            if (reasonTextarea && templates[template]) {
                reasonTextarea.value = templates[template];
            }
        });
    });
    
    // Accept modal buttons
    const cancelAcceptBtn = document.getElementById('cancelAcceptBtn');
    const confirmAcceptBtn = document.getElementById('confirmAcceptBtn');
    
    if (cancelAcceptBtn) {
        cancelAcceptBtn.addEventListener('click', () => AppUtils.hideModal('acceptModal'));
    }
    
    if (confirmAcceptBtn) {
        confirmAcceptBtn.addEventListener('click', confirmAcceptApplication);
    }
    
    // Export functionality
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', showExportModal);
    }
    
    const generateExportBtn = document.getElementById('generateExportBtn');
    if (generateExportBtn) {
        generateExportBtn.addEventListener('click', generateExport);
    }
    
    const cancelExportBtn = document.getElementById('cancelExportBtn');
    if (cancelExportBtn) {
        cancelExportBtn.addEventListener('click', () => AppUtils.hideModal('exportModal'));
    }
    
    // Quick actions
    const viewAllPendingBtn = document.getElementById('viewAllPendingBtn');
    if (viewAllPendingBtn) {
        viewAllPendingBtn.addEventListener('click', () => {
            const applicationsLink = document.querySelector('[data-section="applications"]');
            if (applicationsLink) applicationsLink.click();
        });
    }
    
    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', showExportModal);
    }
    
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshApplications);
    }
    
    // Add global click listener for action buttons
    document.addEventListener('click', function(e) {
        // Handle view button clicks
        if (e.target.closest('.view-btn')) {
            const button = e.target.closest('.view-btn');
            const appId = button.dataset.id;
            console.log('View button clicked for:', appId);
            showApplicationDetails(appId);
        }
        
        // Handle accept button clicks
        if (e.target.closest('.accept-btn')) {
            const button = e.target.closest('.accept-btn');
            const appId = button.dataset.id;
            console.log('Accept button clicked for:', appId);
            showAcceptModal(appId);
        }
        
        // Handle reject button clicks
        if (e.target.closest('.reject-btn')) {
            const button = e.target.closest('.reject-btn');
            const appId = button.dataset.id;
            console.log('Reject button clicked for:', appId);
            showRejectModal(appId);
        }
    });
}

// Add table action listeners
function addTableActionListeners() {
    console.log('Adding table action listeners...');
    
    const viewBtns = document.querySelectorAll('.view-btn');
    const acceptBtns = document.querySelectorAll('.accept-btn');
    const rejectBtns = document.querySelectorAll('.reject-btn');
    
    console.log(`Found ${viewBtns.length} view buttons, ${acceptBtns.length} accept buttons, ${rejectBtns.length} reject buttons`);
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const appId = this.dataset.id;
            console.log('View button event listener triggered for:', appId);
            showApplicationDetails(appId);
        });
    });
    
    acceptBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const appId = this.dataset.id;
            console.log('Accept button event listener triggered for:', appId);
            showAcceptModal(appId);
        });
    });
    
    rejectBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const appId = this.dataset.id;
            console.log('Reject button event listener triggered for:', appId);
            showRejectModal(appId);
        });
    });
}

// Show application details
function showApplicationDetails(applicationId) {
    console.log('showApplicationDetails called with:', applicationId);
    const application = applicationsManager.getApplicationById(applicationId);
    if (!application) {
        console.error('Application not found:', applicationId);
        AppUtils.showNotification('Application not found', 'error');
        return;
    }
    
    const modalContent = document.getElementById('applicationDetailContent');
    if (!modalContent) {
        console.error('Modal content element not found!');
        return;
    }
    
    modalContent.innerHTML = generateAdminApplicationDetails(application);
    
    // Store current application ID in modal for action buttons
    const modal = document.getElementById('applicationDetailModal');
    if (modal) {
        modal.dataset.currentAppId = applicationId;
        
        // Add event listeners to action buttons in modal
        const acceptBtn = document.getElementById('acceptApplicationBtn');
        const rejectBtn = document.getElementById('rejectApplicationBtn');
        const closeBtn = document.getElementById('closeDetailBtn');
        
        if (acceptBtn) {
            acceptBtn.addEventListener('click', function() {
                showAcceptModal(applicationId);
                AppUtils.hideModal('applicationDetailModal');
            });
        }
        
        if (rejectBtn) {
            rejectBtn.addEventListener('click', function() {
                showRejectModal(applicationId);
                AppUtils.hideModal('applicationDetailModal');
            });
        }
        
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                AppUtils.hideModal('applicationDetailModal');
            });
        }
        
        AppUtils.showModal('applicationDetailModal');
    } else {
        console.error('Application detail modal not found!');
    }
}

// Show reject modal
function showRejectModal(applicationId) {
    console.log('showRejectModal called with:', applicationId);
    const modal = document.getElementById('rejectModal');
    if (!modal) {
        console.error('Reject modal not found!');
        return;
    }
    
    modal.dataset.appId = applicationId;
    
    // Get application details for context
    const application = applicationsManager.getApplicationById(applicationId);
    if (application) {
        const rejectReason = document.getElementById('rejectReason');
        if (rejectReason) {
            rejectReason.placeholder = `Rejecting ${application.fullName} (${application.gameName})...`;
        }
    }
    
    AppUtils.showModal('rejectModal');
    
    // Clear previous reason
    const reasonTextarea = document.getElementById('rejectReason');
    if (reasonTextarea) {
        reasonTextarea.value = '';
    }
}

// Confirm reject application
function confirmRejectApplication() {
    const modal = document.getElementById('rejectModal');
    const applicationId = modal?.dataset.appId;
    const reasonTextarea = document.getElementById('rejectReason');
    
    if (!applicationId) {
        console.error('No application ID found in modal');
        AppUtils.showNotification('Error: No application selected', 'error');
        return;
    }
    
    if (!reasonTextarea) {
        console.error('Reason textarea not found');
        return;
    }
    
    const reason = reasonTextarea.value.trim();
    
    if (!reason) {
        AppUtils.showNotification('Please provide a reason for rejection', 'error');
        reasonTextarea.focus();
        return;
    }
    
    // Get current admin username
    const adminUsername = localStorage.getItem('adminUsername') || 'Admin';
    
    console.log('Rejecting application:', applicationId, 'with reason:', reason);
    
    // Reject application
    const updated = applicationsManager.rejectApplication(applicationId, reason, adminUsername);
    
    if (updated) {
        AppUtils.showNotification('Application rejected successfully', 'success');
        AppUtils.hideModal('rejectModal');
        
        // Refresh tables and stats
        loadApplicationsTable('pending');
        updateDashboardStats();
        
        // Close detail modal if open
        AppUtils.hideModal('applicationDetailModal');
    } else {
        AppUtils.showNotification('Failed to reject application', 'error');
    }
}

// Show accept modal
function showAcceptModal(applicationId) {
    console.log('showAcceptModal called with:', applicationId);
    const modal = document.getElementById('acceptModal');
    if (!modal) {
        console.error('Accept modal not found!');
        return;
    }
    
    modal.dataset.appId = applicationId;
    
    // Get application details for context
    const application = applicationsManager.getApplicationById(applicationId);
    if (application) {
        const welcomeMessage = document.getElementById('welcomeMessage');
        if (welcomeMessage) {
            welcomeMessage.value = `Congratulations ${application.fullName}! Your application has been accepted. Welcome to the VoN Gangster Life staff team!`;
        }
    }
    
    AppUtils.showModal('acceptModal');
}

// Confirm accept application
function confirmAcceptApplication() {
    const modal = document.getElementById('acceptModal');
    const applicationId = modal?.dataset.appId;
    const staffPositionSelect = document.getElementById('staffPosition');
    const welcomeMessage = document.getElementById('welcomeMessage');
    
    if (!applicationId) {
        console.error('No application ID found in modal');
        AppUtils.showNotification('Error: No application selected', 'error');
        return;
    }
    
    if (!staffPositionSelect) {
        console.error('Staff position select not found');
        return;
    }
    
    const staffPosition = staffPositionSelect.value;
    const welcomeMsg = welcomeMessage ? welcomeMessage.value.trim() : '';
    
    // Get current admin username
    const adminUsername = localStorage.getItem('adminUsername') || 'Admin';
    
    console.log('Accepting application:', applicationId, 'with position:', staffPosition);
    
    // Accept application
    const updated = applicationsManager.acceptApplication(applicationId, staffPosition, adminUsername);
    
    if (updated) {
        AppUtils.showNotification('Application accepted successfully', 'success');
        AppUtils.hideModal('acceptModal');
        
        // Refresh tables and stats
        loadApplicationsTable('pending');
        updateDashboardStats();
        
        // Close detail modal if open
        AppUtils.hideModal('applicationDetailModal');
        
        // Log welcome message if provided
        if (welcomeMsg) {
            console.log('Welcome message for', applicationId, ':', welcomeMsg);
        }
    } else {
        AppUtils.showNotification('Failed to accept application', 'error');
    }
}

// ... باقي الكود يبقى كما هو ...
// Save application to localStorage
function saveApplication(application) {
    console.log('=== SAVE APPLICATION DEBUG ===');
    console.log('Saving application:', application);
    
    try {
        // Get current applications from localStorage
        const stored = localStorage.getItem('staffApplications');
        console.log('Current stored data:', stored);
        
        let applications = [];
        if (stored) {
            try {
                applications = JSON.parse(stored);
                console.log('Parsed applications:', applications);
            } catch (parseError) {
                console.error('Error parsing stored applications:', parseError);
                // If corrupted, start fresh
                applications = [];
            }
        }
        
        // Add new application
        applications.push(application);
        console.log('Applications after push:', applications.length);
        
        // Save back to localStorage
        localStorage.setItem('staffApplications', JSON.stringify(applications));
        console.log('Saved to localStorage successfully');
        
        // Verify save
        const verify = localStorage.getItem('staffApplications');
        console.log('Verification - applications in storage:', 
                    verify ? JSON.parse(verify).length : 0);
        
        // Clear draft if exists
        const drafts = JSON.parse(localStorage.getItem('staffApplicationDrafts') || '[]');
        const filteredDrafts = drafts.filter(draft => draft.draftId !== application.draftId);
        localStorage.setItem('staffApplicationDrafts', JSON.stringify(filteredDrafts));
        
        return true;
    } catch (error) {
        console.error('ERROR saving application:', error);
        AppUtils.showNotification('Error saving application. Please try again.', 'error');
        return false;
    }
}