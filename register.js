// Mon FM Radio - Registration Page JavaScript
// Handles user registration and validation

class RegistrationManager {
    constructor() {
        this.pendingRegistrations = this.loadPendingRegistrations();
        this.registeredUsers = this.loadRegisteredUsers();
        this.initializeRegistration();
    }

    initializeRegistration() {
        this.setupEventListeners();
        this.setupFormValidation();
    }

    setupEventListeners() {
        const registrationForm = document.getElementById('registrationForm');
        if (registrationForm) {
            registrationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration();
            });
        }

        // Real-time validation
        const inputs = document.querySelectorAll('#registrationForm input, #registrationForm select, #registrationForm textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });

        // Auto-resize textarea
        const bioTextarea = document.getElementById('bio');
        if (bioTextarea) {
            bioTextarea.addEventListener('input', function() {
                this.style.height = 'auto';
                this.style.height = this.scrollHeight + 'px';
            });
        }
    }

    setupFormValidation() {
        // Add visual feedback for required fields
        const requiredInputs = document.querySelectorAll('#registrationForm [required]');
        requiredInputs.forEach(input => {
            const label = document.createElement('span');
            label.textContent = '*';
            label.style.color = '#FF0000';
            label.style.marginLeft = '5px';
            
            if (input.placeholder) {
                input.placeholder += ' *';
            }
        });
    }

    handleRegistration() {
        const data = this.getFormData();
        
        if (!this.validateAllFields(data)) {
            this.showError('Please correct the errors and try again.');
            return;
        }
        
        if (this.isEmailTaken(data.email)) {
            this.showError('This email is already registered or pending approval.');
            return;
        }
        
        if (data.employeeId && this.isEmployeeIdTaken(data.employeeId)) {
            this.showError('This Employee ID is already in use.');
            return;
        }
        
        const registrationData = {
            id: 'REG_' + Date.now(),
            ...data,
            registrationDate: new Date().toISOString(),
            status: 'pending',
            approvedBy: null,
            approvalDate: null
        };
        
        this.pendingRegistrations.push(registrationData);
        this.savePendingRegistrations();
        this.showSuccessMessage();
        this.resetForm();
    }

    getFormData() {
        return {
            fullName: this.getFieldValue('fullName'),
            email: this.getFieldValue('email'),
            phone: this.getFieldValue('phone'),
            password: this.getFieldValue('password'),
            department: this.getFieldValue('department'),
            role: this.getFieldValue('roleRegister'),
            employeeId: this.getFieldValue('employeeId'),
            bio: this.getFieldValue('bio'),
            agreeTerms: document.getElementById('agreeTerms')?.checked || false
        };
    }

    getFieldValue(fieldId) {
        const field = document.getElementById(fieldId);
        return field ? field.value.trim() : '';
    }

    validateAllFields(data) {
        let isValid = true;
        const errors = [];

        // Name validation
        if (!data.fullName || data.fullName.length < 2) {
            errors.push('Full name must be at least 2 characters long.');
            this.showFieldError('fullName', 'Full name is required (min 2 characters)');
            isValid = false;
        }

        // Email validation
        if (!data.email || !this.isValidEmail(data.email)) {
            errors.push('Please enter a valid email address.');
            this.showFieldError('email', 'Valid email address is required');
            isValid = false;
        }

        // Phone validation
        if (!data.phone || !this.isValidPhone(data.phone)) {
            errors.push('Please enter a valid phone number.');
            this.showFieldError('phone', 'Valid phone number is required');
            isValid = false;
        }

        // Password validation
        if (!data.password || data.password.length < 6) {
            errors.push('Password must be at least 6 characters long.');
            this.showFieldError('password', 'Password must be at least 6 characters');
            isValid = false;
        }

        // Department validation
        if (!data.department) {
            errors.push('Please select your department.');
            this.showFieldError('department', 'Department selection is required');
            isValid = false;
        }

        // Role validation
        if (!data.role) {
            errors.push('Please select your role.');
            this.showFieldError('roleRegister', 'Role selection is required');
            isValid = false;
        }

        // Terms agreement
        if (!data.agreeTerms) {
            errors.push('You must agree to the terms and conditions.');
            this.showFieldError('agreeTerms', 'You must agree to the terms');
            isValid = false;
        }

        // Employee ID validation (if provided)
        if (data.employeeId && data.employeeId.length < 3) {
            errors.push('Employee ID must be at least 3 characters if provided.');
            this.showFieldError('employeeId', 'Employee ID must be at least 3 characters');
            isValid = false;
        }

        return isValid;
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        switch (field.id) {
            case 'fullName':
                if (value.length < 2) {
                    errorMessage = 'Name must be at least 2 characters';
                    isValid = false;
                }
                break;

            case 'email':
                if (!this.isValidEmail(value)) {
                    errorMessage = 'Please enter a valid email address';
                    isValid = false;
                } else if (this.isEmailTaken(value)) {
                    errorMessage = 'This email is already registered';
                    isValid = false;
                }
                break;

            case 'phone':
                if (!this.isValidPhone(value)) {
                    errorMessage = 'Please enter a valid phone number';
                    isValid = false;
                }
                break;

            case 'password':
                if (value.length < 6) {
                    errorMessage = 'Password must be at least 6 characters';
                    isValid = false;
                }
                break;

            case 'employeeId':
                if (value && value.length < 3) {
                    errorMessage = 'Employee ID must be at least 3 characters';
                    isValid = false;
                } else if (value && this.isEmployeeIdTaken(value)) {
                    errorMessage = 'This Employee ID is already in use';
                    isValid = false;
                }
                break;
        }

        if (isValid) {
            this.clearFieldError(field);
        } else {
            this.showFieldError(field.id, errorMessage);
        }

        return isValid;
    }

    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        if (!field) return;

        // Remove existing error
        this.clearFieldError(field);

        // Add error styling to field
        field.style.borderColor = '#FF0000';
        field.style.background = 'rgba(255, 0, 0, 0.05)';

        // Create error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #FF0000;
            font-size: 12px;
            margin-top: 5px;
            margin-bottom: 10px;
            padding: 5px;
            background: rgba(255, 0, 0, 0.1);
            border-radius: 4px;
            animation: fadeInUp 0.3s ease;
        `;

        // Insert error after field
        field.insertAdjacentElement('afterend', errorDiv);
    }

    clearFieldError(field) {
        if (!field) return;

        // Reset field styling
        field.style.borderColor = '';
        field.style.background = '';

        // Remove error message
        const existingError = field.nextElementSibling;
        if (existingError && existingError.classList.contains('field-error')) {
            existingError.remove();
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        // Remove all non-digits and check length
        const cleanPhone = phone.replace(/\D/g, '');
        return cleanPhone.length >= 7 && cleanPhone.length <= 15;
    }

    isEmailTaken(email) {
        const inPending = this.pendingRegistrations.some(u => 
            u.email.toLowerCase() === email.toLowerCase());
        const inRegistered = this.registeredUsers.some(u => 
            u.email.toLowerCase() === email.toLowerCase());
        return inPending || inRegistered;
    }

    isEmployeeIdTaken(employeeId) {
        if (!employeeId) return false;
        const inPending = this.pendingRegistrations.some(u => u.employeeId === employeeId);
        const inRegistered = this.registeredUsers.some(u => u.employeeId === employeeId);
        return inPending || inRegistered;
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showSuccessMessage() {
        this.showMessage('Registration submitted successfully! Please wait for admin approval.', 'success');
    }

    showMessage(message, type = 'error') {
        // Remove existing messages
        const existingMessage = document.querySelector('.registration-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `registration-message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            padding: 15px 20px;
            margin: 20px 0;
            border-radius: 8px;
            text-align: center;
            font-size: 14px;
            font-weight: bold;
            animation: fadeInUp 0.3s ease;
            ${type === 'error' ? 
                'background: rgba(255, 0, 0, 0.1); border: 2px solid #FF0000; color: #FF0000;' : 
                'background: rgba(0, 255, 0, 0.1); border: 2px solid #00FF00; color: #00AA00;'
            }
        `;

        // Insert message after the form
        const form = document.getElementById('registrationForm');
        if (form) {
            form.insertAdjacentElement('afterend', messageDiv);
            
            // Auto-remove messages after 8 seconds
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.style.animation = 'fadeOut 0.3s ease';
                    setTimeout(() => messageDiv.remove(), 300);
                }
            }, 8000);
        }
    }

    resetForm() {
        const form = document.getElementById('registrationForm');
        if (form) {
            form.reset();
            
            // Clear any field errors
            const errorMessages = form.querySelectorAll('.field-error');
            errorMessages.forEach(error => error.remove());
            
            // Reset field styling
            const fields = form.querySelectorAll('input, select, textarea');
            fields.forEach(field => {
                field.style.borderColor = '';
                field.style.background = '';
            });

            // Reset textarea height
            const bioTextarea = document.getElementById('bio');
            if (bioTextarea) {
                bioTextarea.style.height = 'auto';
            }
        }
    }

    loadPendingRegistrations() {
        try {
            const regs = localStorage.getItem('monFM_pendingRegistrations');
            return regs ? JSON.parse(regs) : [];
        } catch (error) {
            console.error('Failed to load pending registrations:', error);
            return [];
        }
    }

    loadRegisteredUsers() {
        try {
            const users = localStorage.getItem('monFM_registeredUsers');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Failed to load registered users:', error);
            return [];
        }
    }

    savePendingRegistrations() {
        try {
            localStorage.setItem('monFM_pendingRegistrations', JSON.stringify(this.pendingRegistrations));
        } catch (error) {
            console.error('Failed to save pending registrations:', error);
            this.showError('Failed to save registration. Please try again.');
        }
    }
}

// Initialize registration manager when document is ready
document.addEventListener('DOMContentLoaded', () => {
    window.registrationManager = new RegistrationManager();
    
    // Add loading animation to register button
    const registerBtn = document.querySelector('.register-btn');
    if (registerBtn) {
        const form = document.getElementById('registrationForm');
        form.addEventListener('submit', function() {
            registerBtn.style.opacity = '0.7';
            registerBtn.textContent = 'Submitting...';
            registerBtn.disabled = true;
            
            setTimeout(() => {
                registerBtn.style.opacity = '1';
                registerBtn.textContent = 'Register Account';
                registerBtn.disabled = false;
            }, 3000);
        });
    }
    
    // Add character counter for bio
    const bioTextarea = document.getElementById('bio');
    if (bioTextarea) {
        const counter = document.createElement('div');
        counter.style.cssText = `
            font-size: 12px;
            color: rgba(255, 255, 255, 0.6);
            text-align: right;
            margin-top: 5px;
        `;
        
        const updateCounter = () => {
            const remaining = 500 - bioTextarea.value.length;
            counter.textContent = `${remaining} characters remaining`;
            counter.style.color = remaining < 50 ? '#FF0000' : 'rgba(255, 255, 255, 0.6)';
        };
        
        bioTextarea.addEventListener('input', updateCounter);
        bioTextarea.insertAdjacentElement('afterend', counter);
        updateCounter();
    }
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
    
    .register-box input:focus, 
    .register-box select:focus, 
    .register-box textarea:focus {
        transform: scale(1.02);
        box-shadow: 0 0 20px rgba(255, 0, 0, 0.3);
    }
    
    .register-btn:active {
        transform: scale(0.98);
    }
`;
document.head.appendChild(style);