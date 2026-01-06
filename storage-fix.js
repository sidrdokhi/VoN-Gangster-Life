/**
 * Fixed Storage System for VoN Gangster Life
 * Ensures applications are saved and retrieved correctly
 */

class FixedStorageManager {
    constructor() {
        this.STORAGE_KEY = 'von_staff_applications';
        this.DRAFTS_KEY = 'von_application_drafts';
        this.init();
    }
    
    init() {
        console.log('FixedStorageManager initialized');
        this.ensureStorageStructure();
    }
    
    // Ensure storage has proper structure
    ensureStorageStructure() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
            console.log('Created empty applications array');
        }
        
        if (!localStorage.getItem(this.DRAFTS_KEY)) {
            localStorage.setItem(this.DRAFTS_KEY, JSON.stringify([]));
        }
    }
    
    // Save application with verification
    saveApplication(applicationData) {
        try {
            console.log('=== SAVING APPLICATION ===');
            console.log('Application data:', applicationData);
            
            // Generate ID if not present
            if (!applicationData.id) {
                applicationData.id = this.generateApplicationId();
                console.log('Generated ID:', applicationData.id);
            }
            
            // Ensure required fields
            const application = {
                id: applicationData.id,
                fullName: applicationData.fullName || 'Unknown',
                gameName: applicationData.gameName || 'Unknown',
                age: applicationData.age || '0',
                discord: applicationData.discord || 'Unknown#0000',
                rpExperience: applicationData.rpExperience || '',
                staffExperience: applicationData.staffExperience || 'no',
                staffDetails: applicationData.staffDetails || '',
                question1: applicationData.question1 || '',
                question2: applicationData.question2 || '',
                question3: applicationData.question3 || '',
                command1: applicationData.command1 || '',
                command2: applicationData.command2 || '',
                command3: applicationData.command3 || '',
                motivation: applicationData.motivation || '',
                status: 'pending',
                submittedAt: new Date().toISOString(),
                reviewedBy: null,
                decisionDate: null,
                rejectionReason: null,
                staffPosition: null
            };
            
            console.log('Final application object:', application);
            
            // Get existing applications
            const existing = this.getApplications();
            console.log('Existing applications:', existing.length);
            
            // Add new application
            existing.push(application);
            
            // Save to localStorage
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existing));
            
            // Verify save
            const verify = this.getApplications();
            console.log('Verification - saved applications:', verify.length);
            
            if (verify.length > existing.length - 1) {
                console.log('✅ Application saved successfully!');
                return {
                    success: true,
                    applicationId: application.id,
                    message: 'Application submitted successfully'
                };
            } else {
                console.log('❌ Application may not have been saved');
                return {
                    success: false,
                    message: 'Failed to save application'
                };
            }
            
        } catch (error) {
            console.error('Error saving application:', error);
            return {
                success: false,
                message: 'Error saving application: ' + error.message
            };
        }
    }
    
    // Get all applications
    getApplications() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            if (!data) return [];
            
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('Error getting applications:', error);
            return [];
        }
    }
    
    // Get applications by status
    getApplicationsByStatus(status) {
        const allApps = this.getApplications();
        return allApps.filter(app => app.status === status);
    }
    
    // Get application by ID
    getApplicationById(id) {
        const allApps = this.getApplications();
        return allApps.find(app => app.id === id);
    }
    
    // Update application status
    updateApplicationStatus(id, status, options = {}) {
        try {
            const allApps = this.getApplications();
            const index = allApps.findIndex(app => app.id === id);
            
            if (index === -1) {
                console.log('Application not found:', id);
                return false;
            }
            
            // Update application
            allApps[index].status = status;
            allApps[index].decisionDate = new Date().toISOString();
            allApps[index].reviewedBy = options.reviewedBy || 'Admin';
            
            if (status === 'rejected' && options.rejectionReason) {
                allApps[index].rejectionReason = options.rejectionReason;
            }
            
            if (status === 'accepted' && options.staffPosition) {
                allApps[index].staffPosition = options.staffPosition;
            }
            
            // Save back
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allApps));
            console.log(`✅ Application ${id} updated to ${status}`);
            return true;
            
        } catch (error) {
            console.error('Error updating application:', error);
            return false;
        }
    }
    
    // Get statistics
    getStatistics() {
        const allApps = this.getApplications();
        const pending = this.getApplicationsByStatus('pending').length;
        const accepted = this.getApplicationsByStatus('accepted').length;
        const rejected = this.getApplicationsByStatus('rejected').length;
        
        return {
            total: allApps.length,
            pending,
            accepted,
            rejected,
            acceptanceRate: allApps.length > 0 ? Math.round((accepted / allApps.length) * 100) : 0
        };
    }
    
    // Clear all applications (for testing)
    clearAllApplications() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
        console.log('All applications cleared');
        return true;
    }
    
    // Generate application ID
    generateApplicationId() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        return `VON-${timestamp}-${random}`;
    }
    
    // Test function
    testStorage() {
        console.log('=== STORAGE TEST ===');
        
        // Test 1: Check if storage works
        const testObj = { test: 'data', time: new Date().toISOString() };
        localStorage.setItem('von_test', JSON.stringify(testObj));
        const retrieved = localStorage.getItem('von_test');
        console.log('Basic storage test:', retrieved ? '✅ PASS' : '❌ FAIL');
        
        // Test 2: Check applications storage
        const apps = this.getApplications();
        console.log('Applications count:', apps.length);
        
        // Test 3: Create test application
        const testApp = {
            fullName: 'Test User',
            gameName: 'Test_Player',
            age: '25',
            discord: 'test#1234',
            rpExperience: 'Test experience for debugging',
            motivation: 'Testing the system'
        };
        
        const result = this.saveApplication(testApp);
        console.log('Save test:', result.success ? '✅ PASS' : '❌ FAIL');
        
        // Cleanup
        localStorage.removeItem('von_test');
        
        return {
            basicStorage: retrieved ? true : false,
            applicationsCount: apps.length,
            saveTest: result.success
        };
    }
}

// Initialize and make globally available
const fixedStorage = new FixedStorageManager();
window.fixedStorage = fixedStorage;

// Run test on load
window.addEventListener('load', function() {
    console.log('Fixed Storage System loaded');
    fixedStorage.testStorage();
});