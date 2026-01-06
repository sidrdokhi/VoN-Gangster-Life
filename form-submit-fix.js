/**
 * Fixed Form Submission System
 */

class FixedFormSubmitter {
    constructor() {
        this.form = document.getElementById('staffApplicationForm');
        this.init();
    }
    
    init() {
        if (!this.form) return;
        
        console.log('FixedFormSubmitter initialized');
        
        // Override the submit function
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
        
        // Add debug button
        this.addDebugButton();
    }
    
    handleSubmit() {
        console.log('=== FORM SUBMISSION STARTED ===');
        
        // Get form data
        const formData = new FormData(this.form);
        const applicationData = {};
        
        formData.forEach((value, key) => {
            applicationData[key] = value;
            console.log(`${key}: ${value}`);
        });
        
        // Validate required fields
        const required = ['fullName', 'gameName', 'age', 'discord', 'rpExperience', 'motivation'];
        const missing = required.filter(field => !applicationData[field] || applicationData[field].trim() === '');
        
        if (missing.length > 0) {
            alert(`Please fill in all required fields: ${missing.join(', ')}`);
            return;
        }
        
        // Show loading
        const submitBtn = this.form.querySelector('.btn-submit');
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
            submitBtn.disabled = true;
        }
        
        // Save application
        setTimeout(() => {
            const result = fixedStorage.saveApplication(applicationData);
            
            if (result.success) {
                console.log('✅ Application saved successfully!');
                this.showSuccess(result.applicationId);
            } else {
                console.log('❌ Failed to save application');
                alert('Failed to submit application. Please try again.\nError: ' + result.message);
                
                // Reset button
                if (submitBtn) {
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Application';
                    submitBtn.disabled = false;
                }
            }
        }, 1500);
    }
    
    showSuccess(applicationId) {
        // Create success modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3><i class="fas fa-check-circle" style="color: var(--success-green);"></i> Success!</h3>
                </div>
                <div class="modal-body">
                    <div style="text-align: center; padding: 20px;">
                        <i class="fas fa-envelope-open-text" style="font-size: 4rem; color: var(--accent-gold); margin-bottom: 20px;"></i>
                        <h3>Application Submitted!</h3>
                        <p>Your staff application has been submitted successfully.</p>
                        
                        <div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px; margin: 20px 0;">
                            <p><strong>Application ID:</strong></p>
                            <code style="font-size: 1.2rem; color: var(--accent-gold);">${applicationId}</code>
                            <p style="margin-top: 10px; font-size: 0.9em; color: var(--text-gray);">
                                <i class="fas fa-exclamation-triangle"></i> Save this ID to check your application status
                            </p>
                        </div>
                        
                        <div style="display: flex; gap: 10px; margin-top: 20px;">
                            <button onclick="copyToClipboard('${applicationId}')" class="btn-secondary" style="flex: 1;">
                                <i class="fas fa-copy"></i> Copy ID
                            </button>
                            <button onclick="window.location.href='status.html'" class="btn-primary" style="flex: 1;">
                                <i class="fas fa-search"></i> Check Status
                            </button>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button onclick="window.location.href='index.html'" class="btn-secondary">
                        <i class="fas fa-home"></i> Return Home
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Reset form
        this.form.reset();
        
        // Reset button
        const submitBtn = this.form.querySelector('.btn-submit');
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Application';
            submitBtn.disabled = false;
        }
    }
    
    addDebugButton() {
        const debugBtn = document.createElement('button');
        debugBtn.type = 'button';
        debugBtn.className = 'btn-secondary';
        debugBtn.innerHTML = '<i class="fas fa-bug"></i> Debug';
        debugBtn.style.marginLeft = '10px';
        debugBtn.onclick = this.runDebugTests;
        
        const submitSection = this.form.querySelector('.form-submit-section');
        if (submitSection) {
            submitSection.appendChild(debugBtn);
        }
    }
    
    runDebugTests() {
        console.log('=== DEBUG TESTS ===');
        
        // Test 1: Check form
        const form = document.getElementById('staffApplicationForm');
        console.log('Form found:', !!form);
        
        // Test 2: Check storage
        console.log('Fixed storage available:', !!fixedStorage);
        
        // Test 3: Check current applications
        const apps = fixedStorage.getApplications();
        console.log('Current applications:', apps.length);
        
        // Test 4: Test save
        const testData = {
            fullName: 'Debug Test',
            gameName: 'Debug_Player',
            age: '30',
            discord: 'debug#9999',
            rpExperience: 'Debug test application',
            motivation: 'Testing the system'
        };
        
        const result = fixedStorage.saveApplication(testData);
        console.log('Test save result:', result);
        
        alert(`Debug Results:\n\n` +
              `Form: ${form ? 'OK' : 'Missing'}\n` +
              `Storage: ${fixedStorage ? 'OK' : 'Missing'}\n` +
              `Applications: ${apps.length}\n` +
              `Test Save: ${result.success ? 'Success' : 'Failed'}\n\n` +
              `Check console for details.`);
    }
}

// Helper function
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Application ID copied to clipboard!');
    });
}

// Initialize when page loads
window.addEventListener('load', function() {
    new FixedFormSubmitter();
});