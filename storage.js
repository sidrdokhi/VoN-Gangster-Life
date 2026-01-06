// Storage Module - Simulates a database using localStorage

class StorageManager {
    constructor() {
        this.storageKeys = {
            APPLICATIONS: 'staffApplications',
            DRAFTS: 'staffApplicationDrafts',
            SETTINGS: 'adminSettings',
            ACTIVITY: 'adminActivityLogs'
        };
        
        this.init();
    }
    
    init() {
        // Initialize storage with default data if empty
        this.initializeDefaultData();
    }
    
    // Applications Management
    getApplications() {
        const data = localStorage.getItem(this.storageKeys.APPLICATIONS);
        return data ? JSON.parse(data) : [];
    }
    
    saveApplications(applications) {
        localStorage.setItem(this.storageKeys.APPLICATIONS, JSON.stringify(applications));
        this.logActivity('Applications updated', { count: applications.length });
    }
    
    getApplicationById(id) {
        const applications = this.getApplications();
        return applications.find(app => app.id === id);
    }
    
    addApplication(application) {
        const applications = this.getApplications();
        applications.push(application);
        this.saveApplications(applications);
        return application;
    }
    
    updateApplication(id, updates) {
        const applications = this.getApplications();
        const index = applications.findIndex(app => app.id === id);
        
        if (index !== -1) {
            applications[index] = { ...applications[index], ...updates };
            this.saveApplications(applications);
            return applications[index];
        }
        
        return null;
    }
    
    deleteApplication(id) {
        const applications = this.getApplications();
        const filtered = applications.filter(app => app.id !== id);
        this.saveApplications(filtered);
        return filtered.length !== applications.length;
    }
    
    // Drafts Management
    getDrafts() {
        const data = localStorage.getItem(this.storageKeys.DRAFTS);
        return data ? JSON.parse(data) : [];
    }
    
    saveDraft(draft) {
        const drafts = this.getDrafts();
        
        // Check if draft already exists
        const existingIndex = drafts.findIndex(d => d.draftId === draft.draftId);
        
        if (existingIndex !== -1) {
            drafts[existingIndex] = draft;
        } else {
            drafts.push(draft);
        }
        
        localStorage.setItem(this.storageKeys.DRAFTS, JSON.stringify(drafts));
        return draft;
    }
    
    deleteDraft(draftId) {
        const drafts = this.getDrafts();
        const filtered = drafts.filter(draft => draft.draftId !== draftId);
        localStorage.setItem(this.storageKeys.DRAFTS, JSON.stringify(filtered));
    }
    
    // Settings Management
    getSettings() {
        const data = localStorage.getItem(this.storageKeys.SETTINGS);
        const defaultSettings = {
            theme: 'dark',
            notifications: true,
            itemsPerPage: 10,
            autoSave: true,
            language: 'en'
        };
        
        return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
    }
    
    saveSettings(settings) {
        const currentSettings = this.getSettings();
        const updatedSettings = { ...currentSettings, ...settings };
        localStorage.setItem(this.storageKeys.SETTINGS, JSON.stringify(updatedSettings));
        this.logActivity('Settings updated', settings);
        return updatedSettings;
    }
    
    // Activity Logs
    getActivityLogs(limit = 50) {
        const data = localStorage.getItem(this.storageKeys.ACTIVITY);
        const logs = data ? JSON.parse(data) : [];
        return logs.slice(0, limit);
    }
    
    logActivity(action, details = {}) {
        const logs = this.getActivityLogs(1000); // Get all logs
        const logEntry = {
            id: this.generateId('ACT'),
            action,
            details,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };
        
        logs.unshift(logEntry);
        localStorage.setItem(this.storageKeys.ACTIVITY, JSON.stringify(logs));
        return logEntry;
    }
    
    // Statistics
    getStatistics() {
        const applications = this.getApplications();
        const total = applications.length;
        const pending = applications.filter(app => app.status === 'pending').length;
        const accepted = applications.filter(app => app.status === 'accepted').length;
        const rejected = applications.filter(app => app.status === 'rejected').length;
        
        return {
            total,
            pending,
            accepted,
            rejected,
            acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0
        };
    }
    
    // Search and Filter
    searchApplications(query, filters = {}) {
        let applications = this.getApplications();
        
        // Apply search query
        if (query && query.trim()) {
            const searchTerms = query.toLowerCase().split(' ');
            applications = applications.filter(app => {
                const searchString = [
                    app.fullName,
                    app.gameName,
                    app.id,
                    app.discord,
                    app.status,
                    app.rpExperience,
                    app.motivation
                ].join(' ').toLowerCase();
                
                return searchTerms.every(term => searchString.includes(term));
            });
        }
        
        // Apply filters
        if (filters.status) {
            applications = applications.filter(app => app.status === filters.status);
        }
        
        if (filters.startDate) {
            const start = new Date(filters.startDate);
            applications = applications.filter(app => new Date(app.submittedAt) >= start);
        }
        
        if (filters.endDate) {
            const end = new Date(filters.endDate);
            end.setHours(23, 59, 59, 999);
            applications = applications.filter(app => new Date(app.submittedAt) <= end);
        }
        
        if (filters.minAge) {
            applications = applications.filter(app => parseInt(app.age) >= parseInt(filters.minAge));
        }
        
        if (filters.maxAge) {
            applications = applications.filter(app => parseInt(app.age) <= parseInt(filters.maxAge));
        }
        
        if (filters.staffExperience) {
            applications = applications.filter(app => app.staffExperience === filters.staffExperience);
        }
        
        // Sort
        const sortBy = filters.sortBy || 'submittedAt';
        const sortOrder = filters.sortOrder || 'desc';
        
        applications.sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];
            
            // Handle dates
            if (sortBy.includes('At') || sortBy.includes('Date')) {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
            }
            
            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });
        
        // Pagination
        const page = parseInt(filters.page) || 1;
        const limit = parseInt(filters.limit) || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        
        const paginated = applications.slice(startIndex, endIndex);
        
        return {
            applications: paginated,
            total: applications.length,
            page,
            limit,
            totalPages: Math.ceil(applications.length / limit)
        };
    }
    
    // Export Data
    exportData(format = 'json', filters = {}) {
        const { applications } = this.searchApplications('', filters);
        
        switch (format) {
            case 'json':
                return JSON.stringify(applications, null, 2);
                
            case 'csv':
                return this.convertToCSV(applications);
                
            case 'excel':
                // For Excel, we'll return CSV (real Excel would require a library)
                return this.convertToCSV(applications);
                
            default:
                return JSON.stringify(applications);
        }
    }
    
    convertToCSV(data) {
        if (data.length === 0) return '';
        
        const headers = Object.keys(data[0]);
        const rows = data.map(obj => 
            headers.map(header => {
                const value = obj[header];
                // Handle values with commas or quotes
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            })
        );
        
        return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    }
    
    // Backup and Restore
    backupData() {
        const backup = {
            applications: this.getApplications(),
            drafts: this.getDrafts(),
            settings: this.getSettings(),
            activityLogs: this.getActivityLogs(1000),
            timestamp: new Date().toISOString(),
            version: '1.0.0'
        };
        
        return JSON.stringify(backup, null, 2);
    }
    
    restoreData(backupData) {
        try {
            const backup = JSON.parse(backupData);
            
            if (backup.applications) {
                localStorage.setItem(this.storageKeys.APPLICATIONS, JSON.stringify(backup.applications));
            }
            
            if (backup.drafts) {
                localStorage.setItem(this.storageKeys.DRAFTS, JSON.stringify(backup.drafts));
            }
            
            if (backup.settings) {
                localStorage.setItem(this.storageKeys.SETTINGS, JSON.stringify(backup.settings));
            }
            
            if (backup.activityLogs) {
                localStorage.setItem(this.storageKeys.ACTIVITY, JSON.stringify(backup.activityLogs));
            }
            
            this.logActivity('Data restored from backup', { timestamp: backup.timestamp });
            return true;
        } catch (error) {
            console.error('Failed to restore data:', error);
            return false;
        }
    }
    
    // Clear all data
    clearAllData() {
        localStorage.removeItem(this.storageKeys.APPLICATIONS);
        localStorage.removeItem(this.storageKeys.DRAFTS);
        localStorage.removeItem(this.storageKeys.SETTINGS);
        localStorage.removeItem(this.storageKeys.ACTIVITY);
        this.logActivity('All data cleared', {});
    }
    
    // Initialize with default data
    initializeDefaultData() {
        const applications = this.getApplications();
        
        if (applications.length === 0) {
            const sampleApplications = this.generateSampleApplications();
            this.saveApplications(sampleApplications);
            this.logActivity('Initialized with sample data', { count: sampleApplications.length });
        }
    }
    
    generateSampleApplications() {
        return [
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
            },
            {
                id: 'APP-2023-004',
                fullName: 'Alice Brown',
                gameName: 'Alice_RP',
                age: '28',
                discord: 'aliceb#3456',
                rpExperience: '5 years of serious RP experience across multiple servers. I have experience with gang RP, business RP, and LEO roleplay.',
                staffExperience: 'yes',
                staffDetails: 'Senior Admin on "San Andreas Roleplay" for 1 year, Moderator on "Liberty City Life" for 6 months.',
                question1: 'Metagaming is using information that your character would not have access to in-game. This breaks immersion and gives unfair advantages.',
                question2: 'First, I would warn the player and explain the rule they are breaking. If they continue, I would issue a temporary ban based on server rules. For serious offenses, I would gather evidence and consult with senior staff.',
                question3: 'I would separate the players, talk to each individually to understand their perspective, review any evidence (chat logs, recordings), and make a fair decision based on server rules. I would also document the entire process.',
                command1: '/bring [ID/Name]',
                command2: '/goto [ID/Name]',
                command3: '/tempban [ID/Name] [duration] [reason]',
                motivation: 'I want to contribute to maintaining a fair and enjoyable RP environment. I have extensive experience and believe I can help new players while ensuring rules are followed consistently.',
                status: 'pending',
                submittedAt: '2023-10-20T11:20:00Z',
                reviewedBy: null,
                decisionDate: null,
                rejectionReason: null,
                staffPosition: null
            }
        ];
    }
    
    // Utility Methods
    generateId(prefix = 'APP') {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `${prefix}-${timestamp}-${random}`.toUpperCase();
    }
    
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // Data Validation
    validateApplication(application) {
        const errors = [];
        
        // Required fields
        const requiredFields = ['fullName', 'gameName', 'age', 'discord', 'rpExperience', 'motivation'];
        requiredFields.forEach(field => {
            if (!application[field] || application[field].trim() === '') {
                errors.push(`${field} is required`);
            }
        });
        
        // Age validation
        const age = parseInt(application.age);
        if (isNaN(age) || age < 16 || age > 70) {
            errors.push('Age must be between 16 and 70');
        }
        
        // Discord format validation
        const discordRegex = /^.{3,32}#[0-9]{4}$/;
        if (!discordRegex.test(application.discord)) {
            errors.push('Discord username must be in format: username#1234');
        }
        
        // Minimum length validations
        if (application.rpExperience.length < 50) {
            errors.push('RP experience must be at least 50 characters');
        }
        
        if (application.motivation.length < 100) {
            errors.push('Motivation must be at least 100 characters');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    
    // Data Cleanup
    cleanupOldData(daysToKeep = 90) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        // Clean old applications
        const applications = this.getApplications();
        const recentApplications = applications.filter(app => 
            new Date(app.submittedAt) > cutoffDate
        );
        
        if (recentApplications.length !== applications.length) {
            this.saveApplications(recentApplications);
            this.logActivity('Cleaned up old applications', {
                removed: applications.length - recentApplications.length,
                kept: recentApplications.length
            });
        }
        
        // Clean old activity logs
        const activityLogs = this.getActivityLogs(1000);
        const recentLogs = activityLogs.filter(log =>
            new Date(log.timestamp) > cutoffDate
        );
        
        if (recentLogs.length !== activityLogs.length) {
            localStorage.setItem(this.storageKeys.ACTIVITY, JSON.stringify(recentLogs));
        }
        
        // Clean old drafts (older than 30 days)
        const draftCutoff = new Date();
        draftCutoff.setDate(draftCutoff.getDate() - 30);
        
        const drafts = this.getDrafts();
        const recentDrafts = drafts.filter(draft =>
            new Date(draft.savedAt || draft.submittedAt) > draftCutoff
        );
        
        if (recentDrafts.length !== drafts.length) {
            localStorage.setItem(this.storageKeys.DRAFTS, JSON.stringify(recentDrafts));
        }
        
        return {
            applicationsRemoved: applications.length - recentApplications.length,
            logsRemoved: activityLogs.length - recentLogs.length,
            draftsRemoved: drafts.length - recentDrafts.length
        };
    }
}

// Initialize Storage Manager
const storageManager = new StorageManager();

// Export for use in other modules
window.storageManager = storageManager;
window.applicationsManager = storageManager; // Backward compatibility

// Polyfill for older browsers
if (!localStorage) {
    console.warn('localStorage is not available. Using in-memory storage instead.');
    
    const memoryStorage = {};
    
    Storage.prototype.setItem = function(key, value) {
        memoryStorage[key] = value;
    };
    
    Storage.prototype.getItem = function(key) {
        return memoryStorage[key] || null;
    };
    
    Storage.prototype.removeItem = function(key) {
        delete memoryStorage[key];
    };
    
    Storage.prototype.clear = function() {
        Object.keys(memoryStorage).forEach(key => delete memoryStorage[key]);
    };
}