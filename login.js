// Mon FM Radio - Login Page JavaScript
// Handles user authentication and redirection to dashboard

function ensureDefaultAdmin() {
    try {
        let users = JSON.parse(localStorage.getItem('monFM_registeredUsers') || '[]');
        const adminExists = users.some(u => u.fullName === 'admin');
        
        if (!adminExists) {
            users.push({
                fullName: 'admin',
                email: 'admin@monfm.local',
                password: 'admin123',
                role: 'Director',
                department: 'Administration',
                status: 'approved',
                approvedBy: 'system',
                approvalDate: new Date().toISOString(),
                userId: 'ADMIN_' + Date.now(),
                suspended: false
            });
            localStorage.setItem('monFM_registeredUsers', JSON.stringify(users));
            console.log('Default admin user created');
        }
    } catch (error) {
        console.error('Failed to ensure admin user:', error);
    }
}

class LoginManager {
    constructor() {
        this.registeredUsers = this.loadRegisteredUsers();
        this.initializeLogin();
    }

    initializeLogin() {
        this.setupEventListeners();
        this.checkExistingSession();
    }

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Add enter key support for all inputs
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleLogin();
                }
            });
        });
    }

    handleLogin() {
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        const roleSelect = document.getElementById('roleSelect');

        if (!usernameInput || !passwordInput || !roleSelect) {
            this.showError('Form elements not found. Please refresh the page.');
            return;
        }

        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        const role = roleSelect.value;

        if (!this.validateInputs(username, password, role)) {
            return;
        }

        // Only allow login for registered and approved users
        const registeredUser = this.registeredUsers.find(user =>
            user.fullName.toLowerCase() === username.toLowerCase() &&
            user.role === role &&
            user.password === password &&
            user.status === 'approved' &&
            !user.suspended
        );

        if (!registeredUser) {
            this.showError('Invalid credentials or account not approved. Please contact administrator or register first.');
            return;
        }

        const userData = {
            username: registeredUser.fullName,
            role: registeredUser.role,
            loginTime: new Date().toISOString(),
            status: 'available',
            sessionId: this.generateSessionId(),
            department: registeredUser.department || 'General'
        };

        try {
            sessionStorage.setItem('monFM_currentUser', JSON.stringify(userData));
            
            // Show success message briefly before redirect
            this.showSuccess('Login successful! Redirecting...');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
            
        } catch (error) {
            console.error('Failed to save user session:', error);
            this.showError('Failed to save login session. Please try again.');
        }
    }

    validateInputs(username, password, role) {
        let isValid = true;
        
        if (!username || username.length < 2) {
            this.showError('Please enter a valid name (minimum 2 characters).');
            isValid = false;
        }
        
        if (!password || password.length < 6) {
            this.showError('Password must be at least 6 characters.');
            isValid = false;
        }
        
        if (!role) {
            this.showError('Please select your role.');
            isValid = false;
        }
        
        return isValid;
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    showMessage(message, type = 'error') {
        // Remove existing messages
        const existingMessage = document.querySelector('.login-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `login-message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            padding: 10px 15px;
            margin: 15px 0;
            border-radius: 8px;
            text-align: center;
            font-size: 14px;
            font-weight: bold;
            animation: fadeInUp 0.3s ease;
            ${type === 'error' ? 
                'background: rgba(255, 0, 0, 0.1); border: 1px solid #FF0000; color: #FF0000;' : 
                'background: rgba(0, 255, 0, 0.1); border: 1px solid #00FF00; color: #00AA00;'
            }
        `;

        // Insert message after the form
        const form = document.getElementById('loginForm');
        if (form) {
            form.insertAdjacentElement('afterend', messageDiv);
            
            // Auto-remove error messages after 5 seconds
            if (type === 'error') {
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 5000);
            }
        } else {
            alert(message); // Fallback
        }
    }

    checkExistingSession() {
        try {
            const user = sessionStorage.getItem('monFM_currentUser');
            if (user) {
                const userData = JSON.parse(user);
                // Check if session is still valid (less than 24 hours old)
                const loginTime = new Date(userData.loginTime);
                const now = new Date();
                const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
                
                if (hoursDiff < 24) {
                    window.location.href = 'dashboard.html';
                } else {
                    // Clear expired session
                    sessionStorage.removeItem('monFM_currentUser');
                }
            }
        } catch (error) {
            console.error('Error checking existing session:', error);
            sessionStorage.removeItem('monFM_currentUser');
        }
    }

    generateSessionId() {
        return 'SID_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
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
}

// Initialize when document is ready
document.addEventListener('DOMContentLoaded', () => {
    // Ensure admin user exists
    ensureDefaultAdmin();
    
    // Initialize login manager
    window.loginManager = new LoginManager();
    
    // Add loading animation to login button
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            if (this.type !== 'button') return; // Only for button clicks, not form submits
            
            this.style.opacity = '0.7';
            this.textContent = 'Signing in...';
            this.disabled = true;
            
            setTimeout(() => {
                this.style.opacity = '1';
                this.textContent = 'Join Communication System';
                this.disabled = false;
            }, 3000);
        });
    }
    
    // Add demo credentials info
    const loginBox = document.querySelector('.login-box');
    if (loginBox) {
        const demoInfo = document.createElement('div');
        demoInfo.className = 'demo-info';
        demoInfo.style.cssText = `
            margin-top: 20px;
            padding: 15px;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 0, 0, 0.3);
            border-radius: 8px;
            font-size: 12px;
            color: rgba(255, 255, 255, 0.8);
            text-align: center;
        `;
        demoInfo.innerHTML = `
            <strong>Demo Credentials:</strong><br>
            Username: <strong>admin</strong><br>
            Password: <strong>admin123</strong><br>
            Role: <strong>Director</strong>
        `;
        
        const authOptions = document.querySelector('.auth-options');
        if (authOptions) {
            authOptions.insertAdjacentElement('afterend', demoInfo);
        }
    }
});

// Add global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    
    // Show user-friendly error for critical failures
    if (event.error && event.error.message) {
        const message = 'An error occurred. Please refresh the page and try again.';
        
        const errorDiv = document.createElement('div');
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 0, 0, 0.9);
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            font-weight: bold;
            z-index: 10000;
            animation: fadeInUp 0.3s ease;
        `;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
});

// Prevent form resubmission on page refresh
if (window.history.replaceState) {
    window.history.replaceState(null, null, window.location.href);
}