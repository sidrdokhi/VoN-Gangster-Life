// Authentication Module for Admin Panel
class AdminAuth {
    constructor() {
        // Simulated admin credentials (in a real app, these would be on the server)
        this.adminCredentials = {
            username: 'admin',
            password: this.hashPassword('VonGangster2023!'),
            role: 'administrator',
            name: 'Server Owner'
        };
        
        this.sessionDuration = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        this.init();
    }
    
    init() {
        // Check for existing session
        this.checkExistingSession();
        
        // Setup event listeners for login page
        if (document.querySelector('.admin-login-page')) {
            this.setupLoginPage();
        }
        
        // Setup event listeners for admin panel
        if (document.querySelector('.admin-panel-page')) {
            this.setupAdminPanel();
        }
    }
    
    // Hash password (simulated - in real app use proper hashing)
    hashPassword(password) {
        // This is a simple simulation - NEVER use this in production!
        return btoa(password).split('').reverse().join('');
    }
    
    // Check existing session
    checkExistingSession() {
        const session = localStorage.getItem('adminSession');
        const sessionTime = localStorage.getItem('adminSessionTime');
        
        if (session && sessionTime) {
            const sessionAge = Date.now() - parseInt(sessionTime);
            
            if (sessionAge < this.sessionDuration) {
                // Session is valid
                this.isAuthenticated = true;
                this.currentUser = JSON.parse(session);
                return true;
            } else {
                // Session expired
                this.logout();
                return false;
            }
        }
        
        return false;
    }
    
    // Setup login page
    setupLoginPage() {
        const loginForm = document.getElementById('adminLoginForm');
        const togglePassword = document.getElementById('togglePassword');
        const forgotPassword = document.getElementById('forgotPassword');
        const tryAgainBtn = document.getElementById('tryAgainBtn');
        const resetPasswordBtn = document.getElementById('resetPasswordBtn');
        const closeRecoveryBtn = document.getElementById('closeRecoveryBtn');
        
        // Login form submission
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
        
        // Toggle password visibility
        if (togglePassword) {
            togglePassword.addEventListener('click', () => {
                const passwordInput = document.getElementById('adminPassword');
                const icon = togglePassword.querySelector('i');
                
                if (passwordInput.type === 'password') {
                    passwordInput.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    passwordInput.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        }
        
        // Forgot password
        if (forgotPassword) {
            forgotPassword.addEventListener('click', (e) => {
                e.preventDefault();
                this.showForgotPasswordModal();
            });
        }
        
        // Login failed modal buttons
        if (tryAgainBtn) {
            tryAgainBtn.addEventListener('click', () => {
                AppUtils.hideModal('loginFailedModal');
            });
        }
        
        if (resetPasswordBtn) {
            resetPasswordBtn.addEventListener('click', () => {
                AppUtils.hideModal('loginFailedModal');
                this.showForgotPasswordModal();
            });
        }
        
        // Close recovery modal
        if (closeRecoveryBtn) {
            closeRecoveryBtn.addEventListener('click', () => {
                AppUtils.hideModal('forgotPasswordModal');
            });
        }
        
        // Update stats on login page
        this.updateLoginPageStats();
    }
    
    // Setup admin panel
    setupAdminPanel() {
        const logoutBtn = document.getElementById('logoutBtn');
        const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');
        const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
        
        // Set admin username
        this.updateAdminInfo();
        
        // Logout button
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.showLogoutConfirmation();
            });
        }
        
        // Logout confirmation
        if (confirmLogoutBtn) {
            confirmLogoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }
        
        if (cancelLogoutBtn) {
            cancelLogoutBtn.addEventListener('click', () => {
                AppUtils.hideModal('logoutModal');
            });
        }
        
        // Setup sidebar navigation
        this.setupSidebarNavigation();
        
        // Setup notifications
        this.setupNotifications();
    }
    
    // Handle login
    async handleLogin() {
        const username = document.getElementById('adminUsername').value.trim();
        const password = document.getElementById('adminPassword').value.trim();
        const securityCode = document.getElementById('adminCode')?.value.trim();
        const rememberMe = document.getElementById('rememberMe')?.checked;
        
        // Basic validation
        if (!username || !password) {
            AppUtils.showNotification('Please enter username and password', 'error');
            return;
        }
        
        // Show loading state
        const submitBtn = document.querySelector('.btn-admin-login');
        if (submitBtn) {
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
            submitBtn.disabled = true;
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
        
        // Validate credentials
        const hashedPassword = this.hashPassword(password);
        const isValid = username === this.adminCredentials.username && 
                       hashedPassword === this.adminCredentials.password;
        
        if (isValid) {
            // Check 2FA if enabled (simulated)
            if (securityCode) {
                // In a real app, validate the 2FA code
                const isValid2FA = this.validate2FACode(securityCode);
                if (!isValid2FA) {
                    this.showLoginFailed('Invalid security code');
                    return;
                }
            }
            
            // Login successful
            this.loginSuccess(username);
        } else {
            // Login failed
            this.showLoginFailed('Invalid username or password');
            
            // Log failed attempt (simulated)
            this.logFailedAttempt(username);
        }
    }
    
    // Login success
    loginSuccess(username) {
        // Create user session
        const user = {
            username: username,
            role: this.adminCredentials.role,
            name: this.adminCredentials.name,
            loginTime: new Date().toISOString()
        };
        
        // Save session
        localStorage.setItem('adminLoggedIn', 'true');
        localStorage.setItem('adminUsername', username);
        localStorage.setItem('adminSession', JSON.stringify(user));
        localStorage.setItem('adminSessionTime', Date.now().toString());
        
        // Redirect to admin panel
        AppUtils.showNotification('Login successful! Redirecting...', 'success');
        
        setTimeout(() => {
            window.location.href = 'admin-panel.html';
        }, 1000);
    }
    
    // Show login failed modal
    showLoginFailed(errorMessage) {
        const loginErrorText = document.getElementById('loginErrorText');
        const attemptTime = document.getElementById('attemptTime');
        
        if (loginErrorText) {
            loginErrorText.textContent = errorMessage;
        }
        
        if (attemptTime) {
            attemptTime.textContent = new Date().toLocaleTimeString();
        }
        
        // Show IP address (simulated)
        const ipAddress = document.getElementById('ipAddress');
        if (ipAddress) {
            // In a real app, get actual IP from server
            ipAddress.textContent = this.generateRandomIP();
        }
        
        AppUtils.showModal('loginFailedModal');
    }
    
    // Show forgot password modal
    showForgotPasswordModal() {
        AppUtils.showModal('forgotPasswordModal');
    }
    
    // Validate 2FA code (simulated)
    validate2FACode(code) {
        // In a real app, validate against a 2FA service
        // For demo purposes, accept any 6-digit code
        return /^\d{6}$/.test(code);
    }
    
    // Log failed attempt (simulated)
    logFailedAttempt(username) {
        const failedAttempts = JSON.parse(localStorage.getItem('failedLoginAttempts') || '[]');
        failedAttempts.push({
            username: username,
            timestamp: new Date().toISOString(),
            ip: this.generateRandomIP()
        });
        
        // Keep only last 10 attempts
        if (failedAttempts.length > 10) {
            failedAttempts.shift();
        }
        
        localStorage.setItem('failedLoginAttempts', JSON.stringify(failedAttempts));
    }
    
    // Update admin info in panel
    updateAdminInfo() {
        const usernameEl = document.getElementById('adminUsername');
        const roleEl = document.getElementById('adminRole');
        
        if (usernameEl) {
            const username = localStorage.getItem('adminUsername') || 'Administrator';
            usernameEl.textContent = username;
        }
        
        if (roleEl) {
            roleEl.textContent = this.adminCredentials.role;
        }
    }
    
    // Update login page stats
    updateLoginPageStats() {
        const stats = applicationsManager.getStatistics();
        
        const pendingStats = document.getElementById('pendingStats');
        const acceptedStats = document.getElementById('acceptedStats');
        const rejectedStats = document.getElementById('rejectedStats');
        
        if (pendingStats) pendingStats.textContent = stats.pending;
        if (acceptedStats) acceptedStats.textContent = stats.accepted;
        if (rejectedStats) rejectedStats.textContent = stats.rejected;
        
        // Update recent activity
        this.updateRecentActivity();
    }
    
    // Update recent activity
    updateRecentActivity() {
        const activityList = document.getElementById('recentActivity');
        if (!activityList) return;
        
        const applications = applicationsManager.getAllApplications();
        const recentApps = applications
            .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
            .slice(0, 3);
        
        if (recentApps.length === 0) {
            activityList.innerHTML = `
                <div class="activity-item">
                    <i class="fas fa-inbox activity-icon"></i>
                    <div class="activity-content">
                        <p>No recent applications</p>
                        <small>Waiting for submissions</small>
                    </div>
                </div>
            `;
            return;
        }
        
        activityList.innerHTML = '';
        
        recentApps.forEach(app => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            
            let icon, statusText;
            switch (app.status) {
                case 'pending':
                    icon = 'fa-clock';
                    statusText = 'Pending review';
                    break;
                case 'accepted':
                    icon = 'fa-check-circle';
                    statusText = 'Accepted';
                    break;
                case 'rejected':
                    icon = 'fa-times-circle';
                    statusText = 'Rejected';
                    break;
                default:
                    icon = 'fa-file-alt';
                    statusText = 'Submitted';
            }
            
            const timeAgo = this.getTimeAgo(new Date(app.submittedAt));
            
            activityItem.innerHTML = `
                <i class="fas ${icon} activity-icon ${app.status}"></i>
                <div class="activity-content">
                    <p>${app.fullName} - ${statusText}</p>
                    <small>${timeAgo}</small>
                </div>
            `;
            
            activityList.appendChild(activityItem);
        });
    }
    
    // Setup sidebar navigation
    setupSidebarNavigation() {
        const sidebarLinks = document.querySelectorAll('.sidebar-link');
        const contentSections = document.querySelectorAll('.content-section');
        const sidebarToggle = document.getElementById('sidebarToggle');
        
        // Sidebar toggle for mobile
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                const sidebar = document.getElementById('adminSidebar');
                sidebar.classList.toggle('collapsed');
            });
        }
        
        // Section navigation
        sidebarLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const sectionId = link.getAttribute('data-section');
                
                // Update active link
                sidebarLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // Show corresponding section
                contentSections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === `${sectionId}Section`) {
                        section.classList.add('active');
                    }
                });
                
                // Load section data if needed
                this.loadSectionData(sectionId);
                
                // Close sidebar on mobile
                if (window.innerWidth < 768) {
                    const sidebar = document.getElementById('adminSidebar');
                    sidebar.classList.remove('collapsed');
                }
            });
        });
    }
    
    // Load section data
    loadSectionData(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                updateDashboardStats();
                this.loadDashboardActivity();
                break;
            case 'applications':
                loadApplicationsTable('pending');
                break;
            case 'accepted':
                loadApplicationsTable('accepted');
                break;
            case 'rejected':
                loadApplicationsTable('rejected');
                break;
            case 'analytics':
                this.loadAnalyticsData();
                break;
            case 'settings':
                this.loadSettings();
                break;
        }
    }
    
    // Load dashboard activity
    loadDashboardActivity() {
        const activityList = document.getElementById('dashboardActivity');
        if (!activityList) return;
        
        const applications = applicationsManager.getAllApplications();
        const recentActivity = applications
            .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
            .slice(0, 5);
        
        activityList.innerHTML = '';
        
        recentActivity.forEach(app => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            
            const timeAgo = this.getTimeAgo(new Date(app.submittedAt));
            const statusClass = `status-${app.status}`;
            
            activityItem.innerHTML = `
                <div class="activity-icon ${statusClass}">
                    <i class="fas fa-user"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-header">
                        <strong>${app.fullName}</strong>
                        <span class="activity-time">${timeAgo}</span>
                    </div>
                    <p>${app.gameName} • ${app.status.toUpperCase()}</p>
                </div>
            `;
            
            activityList.appendChild(activityItem);
        });
    }
    
    // Load analytics data
    loadAnalyticsData() {
        // This would load charts and analytics
        // For now, just show placeholder
        const analyticsSection = document.getElementById('analyticsSection');
        if (analyticsSection) {
            const chartContainer = analyticsSection.querySelector('.chart-container');
            if (chartContainer && !chartContainer.querySelector('canvas')) {
                this.createAnalyticsCharts();
            }
        }
    }
    
    // Create analytics charts
    createAnalyticsCharts() {
        // This would create actual charts using Chart.js
        // For demo, we'll just show placeholder
        console.log('Loading analytics charts...');
    }
    
    // Load settings
    loadSettings() {
        const settingsSection = document.getElementById('settingsSection');
        if (!settingsSection) return;
        
        // Load settings form
        settingsSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-cog"></i> Settings</h2>
            </div>
            
            <div class="settings-container">
                <div class="settings-card">
                    <h3><i class="fas fa-user-shield"></i> Account Settings</h3>
                    <form id="adminSettingsForm">
                        <div class="form-group">
                            <label for="adminName">Display Name</label>
                            <input type="text" id="adminName" value="${this.adminCredentials.name}">
                        </div>
                        
                        <div class="form-group">
                            <label for="adminEmail">Email Address</label>
                            <input type="email" id="adminEmail" value="admin@vongangsterlife.com">
                        </div>
                        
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
                        
                        <button type="submit" class="btn-admin">
                            <i class="fas fa-save"></i> Save Changes
                        </button>
                    </form>
                </div>
                
                <div class="settings-card">
                    <h3><i class="fas fa-bell"></i> Notification Settings</h3>
                    <div class="checkbox-group">
                        <label class="checkbox-label">
                            <input type="checkbox" checked>
                            <span class="checkbox-custom"></span>
                            Email notifications for new applications
                        </label>
                        <label class="checkbox-label">
                            <input type="checkbox" checked>
                            <span class="checkbox-custom"></span>
                            Discord notifications
                        </label>
                        <label class="checkbox-label">
                            <input type="checkbox">
                            <span class="checkbox-custom"></span>
                            Weekly reports
                        </label>
                    </div>
                </div>
                
                <div class="settings-card">
                    <h3><i class="fas fa-shield-alt"></i> Security</h3>
                    <div class="security-settings">
                        <div class="form-group">
                            <label>Two-Factor Authentication</label>
                            <div class="toggle-switch">
                                <input type="checkbox" id="enable2FA">
                                <span class="toggle-slider"></span>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Session Timeout</label>
                            <select id="sessionTimeout">
                                <option value="1">1 hour</option>
                                <option value="8" selected>8 hours</option>
                                <option value="24">24 hours</option>
                                <option value="168">1 week</option>
                            </select>
                        </div>
                        
                        <button class="btn-secondary">
                            <i class="fas fa-history"></i> View Login History
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Setup settings form
        const settingsForm = document.getElementById('adminSettingsForm');
        if (settingsForm) {
            settingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }
    }
    
    // Save settings
    saveSettings() {
        // In a real app, save to server
        AppUtils.showNotification('Settings saved successfully', 'success');
    }
    
    // Setup notifications
    setupNotifications() {
        const notificationBtn = document.getElementById('notificationBtn');
        const notificationDropdown = document.getElementById('notificationDropdown');
        const markAllReadBtn = document.getElementById('markAllRead');
        
        if (notificationBtn && notificationDropdown) {
            notificationBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                notificationDropdown.style.display = 
                    notificationDropdown.style.display === 'block' ? 'none' : 'block';
                
                // Load notifications if not already loaded
                if (notificationDropdown.style.display === 'block') {
                    this.loadNotifications();
                }
            });
        }
        
        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => {
                this.markAllNotificationsRead();
            });
        }
        
        // Update notification count
        this.updateNotificationCount();
    }
    
    // Load notifications
    loadNotifications() {
        const notificationList = document.getElementById('notificationList');
        if (!notificationList) return;
        
        // Simulated notifications
        const notifications = [
            {
                id: 1,
                title: 'New Application',
                message: 'John Doe submitted a staff application',
                time: '5 minutes ago',
                read: false,
                type: 'application'
            },
            {
                id: 2,
                title: 'Application Reviewed',
                message: 'Jane Smith\'s application was accepted',
                time: '1 hour ago',
                read: false,
                type: 'success'
            },
            {
                id: 3,
                title: 'System Update',
                message: 'Application system updated to version 2.1',
                time: '2 hours ago',
                read: true,
                type: 'info'
            },
            {
                id: 4,
                title: 'Reminder',
                message: '3 applications pending for more than 3 days',
                time: '1 day ago',
                read: false,
                type: 'warning'
            }
        ];
        
        notificationList.innerHTML = '';
        
        notifications.forEach(notification => {
            const notificationItem = document.createElement('div');
            notificationItem.className = `notification-item ${notification.read ? 'read' : 'unread'} ${notification.type}`;
            notificationItem.dataset.id = notification.id;
            
            let icon;
            switch (notification.type) {
                case 'application':
                    icon = 'fa-file-alt';
                    break;
                case 'success':
                    icon = 'fa-check-circle';
                    break;
                case 'warning':
                    icon = 'fa-exclamation-triangle';
                    break;
                default:
                    icon = 'fa-info-circle';
            }
            
            notificationItem.innerHTML = `
                <div class="notification-icon">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="notification-content">
                    <h5>${notification.title}</h5>
                    <p>${notification.message}</p>
                    <small>${notification.time}</small>
                </div>
                ${!notification.read ? '<span class="unread-dot"></span>' : ''}
            `;
            
            notificationItem.addEventListener('click', () => {
                this.markNotificationAsRead(notification.id);
                notificationItem.classList.add('read');
                notificationItem.classList.remove('unread');
                notificationItem.querySelector('.unread-dot')?.remove();
                this.updateNotificationCount();
            });
            
            notificationList.appendChild(notificationItem);
        });
    }
    
    // Update notification count
    updateNotificationCount() {
        const notificationCount = document.getElementById('notificationCount');
        if (!notificationCount) return;
        
        // Count unread notifications (simulated)
        const unreadCount = Math.floor(Math.random() * 5);
        notificationCount.textContent = unreadCount;
        notificationCount.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
    
    // Mark notification as read
    markNotificationAsRead(id) {
        // In a real app, update on server
        console.log(`Marked notification ${id} as read`);
    }
    
    // Mark all notifications as read
    markAllNotificationsRead() {
        const notificationItems = document.querySelectorAll('.notification-item.unread');
        notificationItems.forEach(item => {
            item.classList.remove('unread');
            item.classList.add('read');
            item.querySelector('.unread-dot')?.remove();
        });
        
        this.updateNotificationCount();
        AppUtils.showNotification('All notifications marked as read', 'success');
    }
    
    // Show logout confirmation
    showLogoutConfirmation() {
        AppUtils.showModal('logoutModal');
    }
    
    // Logout
    logout() {
        // Clear session
        localStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('adminUsername');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('adminSessionTime');
        
        // Redirect to login page
        AppUtils.showNotification('Logged out successfully', 'success');
        
        setTimeout(() => {
            window.location.href = 'admin-login.html';
        }, 1000);
    }
    
    // Helper function to get time ago
    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        let interval = Math.floor(seconds / 31536000);
        if (interval >= 1) {
            return interval + ' year' + (interval === 1 ? '' : 's') + ' ago';
        }
        
        interval = Math.floor(seconds / 2592000);
        if (interval >= 1) {
            return interval + ' month' + (interval === 1 ? '' : 's') + ' ago';
        }
        
        interval = Math.floor(seconds / 86400);
        if (interval >= 1) {
            return interval + ' day' + (interval === 1 ? '' : 's') + ' ago';
        }
        
        interval = Math.floor(seconds / 3600);
        if (interval >= 1) {
            return interval + ' hour' + (interval === 1 ? '' : 's') + ' ago';
        }
        
        interval = Math.floor(seconds / 60);
        if (interval >= 1) {
            return interval + ' minute' + (interval === 1 ? '' : 's') + ' ago';
        }
        
        return Math.floor(seconds) + ' second' + (seconds === 1 ? '' : 's') + ' ago';
    }
    
    // Generate random IP (for demo purposes)
    generateRandomIP() {
        return `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    }
}

// Initialize authentication
const adminAuth = new AdminAuth();

// Export for use in other modules
window.adminAuth = adminAuth;