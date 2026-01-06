// Form Validation Module
class FormValidator {
    constructor(formId, options = {}) {
        this.form = document.getElementById(formId);
        this.options = {
            showErrors: true,
            validateOnBlur: true,
            validateOnChange: true,
            ...options
        };
        
        this.rules = {};
        this.errors = {};
        this.init();
    }
    
    init() {
        if (!this.form) return;
        
        // Add validation rules based on input types and attributes
        this.setupDefaultRules();
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    setupDefaultRules() {
        const inputs = this.form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            const rules = [];
            
            // Required validation
            if (input.required) {
                rules.push({
                    rule: 'required',
                    message: input.dataset.requiredMessage || 'This field is required'
                });
            }
            
            // Email validation
            if (input.type === 'email') {
                rules.push({
                    rule: 'email',
                    message: 'Please enter a valid email address'
                });
            }
            
            // Number validation
            if (input.type === 'number') {
                if (input.min) {
                    rules.push({
                        rule: 'min',
                        value: parseInt(input.min),
                        message: `Minimum value is ${input.min}`
                    });
                }
                if (input.max) {
                    rules.push({
                        rule: 'max',
                        value: parseInt(input.max),
                        message: `Maximum value is ${input.max}`
                    });
                }
            }
            
            // Length validation
            if (input.minLength) {
                rules.push({
                    rule: 'minLength',
                    value: parseInt(input.minLength),
                    message: `Minimum ${input.minLength} characters required`
                });
            }
            
            if (input.maxLength) {
                rules.push({
                    rule: 'maxLength',
                    value: parseInt(input.maxLength),
                    message: `Maximum ${input.maxLength} characters allowed`
                });
            }
            
            // Pattern validation
            if (input.pattern) {
                rules.push({
                    rule: 'pattern',
                    value: new RegExp(input.pattern),
                    message: input.title || 'Please match the requested format'
                });
            }
            
            // Custom data attributes for validation
            if (input.dataset.validate) {
                const customRules = input.dataset.validate.split('|');
                customRules.forEach(rule => {
                    const [ruleName, ruleValue] = rule.split(':');
                    rules.push({
                        rule: ruleName,
                        value: ruleValue,
                        message: input.dataset[`${ruleName}Message`] || `Validation failed for ${ruleName}`
                    });
                });
            }
            
            if (rules.length > 0) {
                this.rules[input.name || input.id] = rules;
            }
        });
    }
    
    setupEventListeners() {
        if (this.options.validateOnBlur) {
            this.form.addEventListener('focusout', (e) => {
                if (e.target.matches('input, select, textarea')) {
                    this.validateField(e.target);
                }
            });
        }
        
        if (this.options.validateOnChange) {
            this.form.addEventListener('input', (e) => {
                if (e.target.matches('input, select, textarea')) {
                    this.validateField(e.target);
                }
            });
        }
        
        // Form submit validation
        this.form.addEventListener('submit', (e) => {
            if (!this.validateForm()) {
                e.preventDefault();
                
                // Scroll to first error
                const firstError = this.form.querySelector('.error');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    }
    
    validateField(field) {
        const fieldName = field.name || field.id;
        const value = field.value.trim();
        const fieldRules = this.rules[fieldName] || [];
        
        // Clear previous error
        this.clearFieldError(field);
        
        // Validate each rule
        for (const rule of fieldRules) {
            const isValid = this.checkRule(rule, value, field);
            
            if (!isValid) {
                this.showFieldError(field, rule.message);
                return false;
            }
        }
        
        // Mark as valid
        this.markFieldAsValid(field);
        return true;
    }
    
    checkRule(rule, value, field) {
        switch (rule.rule) {
            case 'required':
                return value.length > 0;
                
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return emailRegex.test(value);
                
            case 'min':
                return parseFloat(value) >= rule.value;
                
            case 'max':
                return parseFloat(value) <= rule.value;
                
            case 'minLength':
                return value.length >= rule.value;
                
            case 'maxLength':
                return value.length <= rule.value;
                
            case 'pattern':
                return rule.value.test(value);
                
            case 'match':
                const matchField = this.form.querySelector(`[name="${rule.value}"]`);
                return matchField && value === matchField.value;
                
            case 'discord':
                const discordRegex = /^.{3,32}#[0-9]{4}$/;
                return discordRegex.test(value);
                
            case 'age':
                const age = parseInt(value);
                return age >= 16 && age <= 70;
                
            default:
                return true;
        }
    }
    
    showFieldError(field, message) {
        // Remove any existing error
        this.clearFieldError(field);
        
        // Add error class to field
        field.classList.add('error');
        field.parentElement.classList.add('error');
        
        // Create error message element
        const errorId = `${field.name || field.id}-error`;
        let errorElement = document.getElementById(errorId);
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = errorId;
            errorElement.className = 'form-error';
            field.parentElement.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Store error
        this.errors[field.name || field.id] = message;
    }
    
    clearFieldError(field) {
        field.classList.remove('error');
        field.parentElement.classList.remove('error');
        
        const errorId = `${field.name || field.id}-error`;
        const errorElement = document.getElementById(errorId);
        
        if (errorElement) {
            errorElement.style.display = 'none';
        }
        
        delete this.errors[field.name || field.id];
    }
    
    markFieldAsValid(field) {
        field.classList.remove('error');
        field.classList.add('success');
        field.parentElement.classList.remove('error');
        
        // Remove success class after 2 seconds
        setTimeout(() => {
            field.classList.remove('success');
        }, 2000);
    }
    
    validateForm() {
        // Clear all errors
        this.errors = {};
        this.form.querySelectorAll('.form-error').forEach(el => {
            el.style.display = 'none';
        });
        
        // Validate all fields with rules
        let isValid = true;
        
        Object.keys(this.rules).forEach(fieldName => {
            const field = this.form.querySelector(`[name="${fieldName}"], #${fieldName}`);
            if (field) {
                if (!this.validateField(field)) {
                    isValid = false;
                }
            }
        });
        
        // Special validation for radio groups
        this.form.querySelectorAll('.radio-group').forEach(group => {
            const name = group.querySelector('input[type="radio"]')?.name;
            if (name && this.rules[name]) {
                const checked = group.querySelector('input[type="radio"]:checked');
                if (!checked) {
                    this.showRadioGroupError(group, 'Please select an option');
                    isValid = false;
                }
            }
        });
        
        // If there are errors, show notification
        if (!isValid && this.options.showErrors) {
            const errorCount = Object.keys(this.errors).length;
            AppUtils.showNotification(
                `Please fix ${errorCount} error${errorCount > 1 ? 's' : ''} in the form`,
                'error'
            );
        }
        
        return isValid;
    }
    
    showRadioGroupError(group, message) {
        const errorElement = document.createElement('div');
        errorElement.className = 'form-error';
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        group.parentElement.appendChild(errorElement);
        
        // Store error
        this.errors[group.id] = message;
    }
    
    addRule(fieldName, rule) {
        if (!this.rules[fieldName]) {
            this.rules[fieldName] = [];
        }
        this.rules[fieldName].push(rule);
    }
    
    removeRule(fieldName, ruleName) {
        if (this.rules[fieldName]) {
            this.rules[fieldName] = this.rules[fieldName].filter(r => r.rule !== ruleName);
        }
    }
    
    getErrors() {
        return this.errors;
    }
    
    reset() {
        this.errors = {};
        this.form.querySelectorAll('.form-error').forEach(el => {
            el.style.display = 'none';
        });
        this.form.querySelectorAll('.error, .success').forEach(el => {
            el.classList.remove('error', 'success');
        });
    }
}

// Character counter for textareas
class CharacterCounter {
    constructor(textareaId, options = {}) {
        this.textarea = document.getElementById(textareaId);
        this.options = {
            maxLength: this.textarea.maxLength || 1000,
            warningThreshold: 0.8, // 80%
            showCounter: true,
            ...options
        };
        
        this.counterElement = null;
        this.init();
    }
    
    init() {
        if (!this.textarea) return;
        
        // Create counter element
        if (this.options.showCounter) {
            this.counterElement = document.createElement('div');
            this.counterElement.className = 'char-counter';
            this.updateCounter();
            
            this.textarea.parentElement.appendChild(this.counterElement);
        }
        
        // Add event listeners
        this.textarea.addEventListener('input', () => this.updateCounter());
        this.textarea.addEventListener('focus', () => this.updateCounter());
        this.textarea.addEventListener('blur', () => this.updateCounter());
        
        // Initial update
        this.updateCounter();
    }
    
    updateCounter() {
        if (!this.counterElement) return;
        
        const currentLength = this.textarea.value.length;
        const maxLength = this.options.maxLength;
        const percentage = currentLength / maxLength;
        
        // Update counter text
        this.counterElement.textContent = `${currentLength} / ${maxLength}`;
        
        // Update classes based on length
        this.counterElement.classList.remove('warning', 'error');
        
        if (percentage >= 1) {
            this.counterElement.classList.add('error');
        } else if (percentage >= this.options.warningThreshold) {
            this.counterElement.classList.add('warning');
        }
    }
    
    destroy() {
        if (this.counterElement && this.counterElement.parentNode) {
            this.counterElement.parentNode.removeChild(this.counterElement);
        }
    }
}

// Initialize form validation on apply page
function initializeApplyPageValidation() {
    const form = document.getElementById('staffApplicationForm');
    if (!form) return;
    
    // Initialize form validator
    const validator = new FormValidator('staffApplicationForm', {
        validateOnBlur: true,
        validateOnChange: true,
        showErrors: true
    });
    
    // Add custom validation rules
    validator.addRule('fullName', {
        rule: 'minLength',
        value: 3,
        message: 'Full name must be at least 3 characters'
    });
    
    validator.addRule('gameName', {
        rule: 'minLength',
        value: 3,
        message: 'In-game name must be at least 3 characters'
    });
    
    validator.addRule('age', {
        rule: 'age',
        message: 'Age must be between 16 and 70'
    });
    
    validator.addRule('discord', {
        rule: 'discord',
        message: 'Please enter a valid Discord username (e.g., username#1234)'
    });
    
    validator.addRule('rpExperience', {
        rule: 'minLength',
        value: 50,
        message: 'Please provide at least 50 characters about your RP experience'
    });
    
    validator.addRule('motivation', {
        rule: 'minLength',
        value: 100,
        message: 'Please provide at least 100 characters about your motivation'
    });
    
    // Character counters for textareas
    const textareas = ['rpExperience', 'question1', 'question2', 'question3', 'motivation'];
    const counters = {};
    
    textareas.forEach(id => {
        const textarea = document.getElementById(id);
        if (textarea) {
            counters[id] = new CharacterCounter(id, {
                maxLength: 2000,
                warningThreshold: 0.9
            });
        }
    });
    
    // Show/hide staff experience details
    const staffYes = document.getElementById('staffYes');
    const staffNo = document.getElementById('staffNo');
    const experienceDetails = document.getElementById('experienceDetails');
    
    if (staffYes && staffNo && experienceDetails) {
        const toggleExperienceDetails = () => {
            if (staffYes.checked) {
                experienceDetails.style.display = 'block';
                document.getElementById('staffDetails').required = true;
            } else {
                experienceDetails.style.display = 'none';
                document.getElementById('staffDetails').required = false;
            }
        };
        
        staffYes.addEventListener('change', toggleExperienceDetails);
        staffNo.addEventListener('change', toggleExperienceDetails);
        
        // Initial state
        toggleExperienceDetails();
    }
    
    // Form submission with preview
    const previewModal = document.getElementById('previewModal');
    const successModal = document.getElementById('successModal');
    const submitBtn = form.querySelector('.btn-submit');
    
    if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (validator.validateForm()) {
                showApplicationPreview();
            }
        });
    }
    
    // Save draft functionality
    const saveDraftBtn = document.getElementById('saveDraftBtn');
    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', saveAsDraft);
    }
    
    return {
        validator,
        counters,
        saveAsDraft,
        showApplicationPreview
    };
}

// Show application preview
function showApplicationPreview() {
    const form = document.getElementById('staffApplicationForm');
    const previewContent = document.getElementById('previewContent');
    
    if (!form || !previewContent) return;
    
    const formData = new FormData(form);
    const previewHTML = generatePreviewHTML(formData);
    
    previewContent.innerHTML = previewHTML;
    AppUtils.showModal('previewModal');
    
    // Setup preview modal buttons
    document.getElementById('editApplicationBtn')?.addEventListener('click', () => {
        AppUtils.hideModal('previewModal');
    });
    
    document.getElementById('confirmSubmitBtn')?.addEventListener('click', submitApplication);
}

// Generate preview HTML
function generatePreviewHTML(formData) {
    const sections = [
        {
            title: 'Personal Information',
            fields: [
                { label: 'Full Name', name: 'fullName' },
                { label: 'In-Game Name', name: 'gameName' },
                { label: 'Age', name: 'age' },
                { label: 'Discord', name: 'discord' }
            ]
        },
        {
            title: 'Experience',
            fields: [
                { label: 'RP Experience', name: 'rpExperience', type: 'textarea' },
                { label: 'Staff Experience', name: 'staffExperience' },
                { label: 'Experience Details', name: 'staffDetails', type: 'textarea', conditional: 'staffExperience' }
            ]
        },
        {
            title: 'Knowledge Test',
            fields: [
                { label: 'Question 1: Metagaming', name: 'question1', type: 'textarea' },
                { label: 'Question 2: Rule Breakers', name: 'question2', type: 'textarea' },
                { label: 'Question 3: Conflict Resolution', name: 'question3', type: 'textarea' }
            ]
        },
        {
            title: 'Admin Commands',
            fields: [
                { label: 'Bring Player Command', name: 'command1' },
                { label: 'Go to Player Command', name: 'command2' },
                { label: 'Temporary Ban Command', name: 'command3' }
            ]
        },
        {
            title: 'Motivation',
            fields: [
                { label: 'Why Join Staff Team', name: 'motivation', type: 'textarea' }
            ]
        }
    ];
    
    let html = '';
    
    sections.forEach(section => {
        html += `
            <div class="preview-section">
                <h4>${section.title}</h4>
                <div class="preview-content">
        `;
        
        section.fields.forEach(field => {
            const value = formData.get(field.name) || '';
            
            if (field.conditional) {
                const conditionalValue = formData.get(field.conditional);
                if (conditionalValue !== 'yes' && field.name === 'staffDetails') {
                    return;
                }
            }
            
            if (value) {
                html += `
                    <div class="preview-field">
                        <strong>${field.label}:</strong>
                        <div class="preview-value">${field.type === 'textarea' ? value.replace(/\n/g, '<br>') : value}</div>
                    </div>
                `;
            }
        });
        
        html += `
                </div>
            </div>
            <hr>
        `;
    });
    
    return html;
}

// Save form as draft
function saveAsDraft() {
    const form = document.getElementById('staffApplicationForm');
    if (!form) return;
    
    const formData = new FormData(form);
    const draftData = {};
    
    formData.forEach((value, key) => {
        draftData[key] = value;
    });
    
    draftData.savedAt = new Date().toISOString();
    draftData.draftId = `DRAFT-${Date.now()}`;
    
    // Save to localStorage
    const drafts = JSON.parse(localStorage.getItem('staffApplicationDrafts') || '[]');
    drafts.push(draftData);
    localStorage.setItem('staffApplicationDrafts', JSON.stringify(drafts));
    
    AppUtils.showNotification('Draft saved successfully', 'success');
}

// Submit application
function submitApplication() {
    const form = document.getElementById('staffApplicationForm');
    if (!form) return;
    
    // Show loading state
    const submitBtn = document.getElementById('confirmSubmitBtn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        submitBtn.disabled = true;
    }
    
    // Get form data
    const formData = new FormData(form);
    const applicationData = {};
    
    formData.forEach((value, key) => {
        applicationData[key] = value;
    });
    
    // Generate application ID
    const applicationId = AppUtils.generateId();
    
    // Create application object
    const application = {
        id: applicationId,
        ...applicationData,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        reviewedBy: null,
        decisionDate: null,
        rejectionReason: null,
        staffPosition: null
    };
    
    // Save application (in real app, this would be a server request)
    saveApplication(application);
    
    // Hide preview modal
    AppUtils.hideModal('previewModal');
    
    // Show success modal after delay
    setTimeout(() => {
        showSuccessModal(applicationId);
        
        // Reset submit button
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Confirm & Submit';
            submitBtn.disabled = false;
        }
    }, 1000);
}

// Save application to localStorage
function saveApplication(application) {
    const applications = JSON.parse(localStorage.getItem('staffApplications') || '[]');
    applications.push(application);
    localStorage.setItem('staffApplications', JSON.stringify(applications));
    
    // Clear draft if exists
    const drafts = JSON.parse(localStorage.getItem('staffApplicationDrafts') || '[]');
    const filteredDrafts = drafts.filter(draft => draft.draftId !== application.draftId);
    localStorage.setItem('staffApplicationDrafts', JSON.stringify(filteredDrafts));
}

// Show success modal
function showSuccessModal(applicationId) {
    const successModal = document.getElementById('successModal');
    const applicationIdDisplay = document.getElementById('applicationIdDisplay');
    const applicationIdCode = document.getElementById('applicationIdCode');
    const copyIdBtn = document.getElementById('copyIdBtn');
    
    if (successModal && applicationIdDisplay && applicationIdCode) {
        applicationIdDisplay.textContent = applicationId;
        applicationIdCode.textContent = applicationId;
        
        // Setup copy button
        if (copyIdBtn) {
            copyIdBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(applicationId).then(() => {
                    AppUtils.showNotification('Application ID copied to clipboard', 'success');
                });
            });
        }
        
        AppUtils.showModal('successModal');
        
        // Reset form
        const form = document.getElementById('staffApplicationForm');
        if (form) {
            form.reset();
            
            // Hide staff experience details
            const experienceDetails = document.getElementById('experienceDetails');
            if (experienceDetails) {
                experienceDetails.style.display = 'none';
            }
        }
    }
}

// Export functions
window.FormValidator = FormValidator;
window.CharacterCounter = CharacterCounter;
window.initializeApplyPageValidation = initializeApplyPageValidation;
// Submit application - UPDATED VERSION
function submitApplication() {
    console.log('=== SUBMIT APPLICATION DEBUG ===');
    
    const form = document.getElementById('staffApplicationForm');
    if (!form) {
        console.error('Form not found!');
        return;
    }
    
    // Show loading state
    const submitBtn = document.getElementById('confirmSubmitBtn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        submitBtn.disabled = true;
    }
    
    // Get form data
    const formData = new FormData(form);
    const applicationData = {};
    
    formData.forEach((value, key) => {
        applicationData[key] = value;
        console.log(`Form field ${key}:`, value);
    });
    
    // Generate application ID
    const applicationId = AppUtils.generateId();
    console.log('Generated Application ID:', applicationId);
    
    // Create application object
    const application = {
        id: applicationId,
        ...applicationData,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        reviewedBy: null,
        decisionDate: null,
        rejectionReason: null,
        staffPosition: null
    };
    
    console.log('Final application object:', application);
    
    // Save application
    const saveResult = saveApplication(application);
    
    if (saveResult) {
        console.log('Application saved successfully');
        
        // Hide preview modal
        AppUtils.hideModal('previewModal');
        
        // Show success modal after delay
        setTimeout(() => {
            showSuccessModal(applicationId);
            
            // Reset submit button
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-check"></i> Confirm & Submit';
                submitBtn.disabled = false;
            }
            
            // Force refresh admin panel if open
            if (typeof loadApplicationsTable === 'function') {
                console.log('Refreshing admin panel...');
                // This will update the admin panel if it's open
            }
        }, 1000);
    } else {
        console.error('Failed to save application');
        
        // Reset submit button
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Confirm & Submit';
            submitBtn.disabled = false;
        }
        
        AppUtils.showNotification('Failed to submit application. Please try again.', 'error');
    }
}