// Mon FM Radio - Admin Panel Module
// Enhanced system administration and user management

class AdminPanelManager {
    constructor() {
        this.registeredUsers = this.loadRegisteredUsers();
        this.pendingRegistrations = this.loadPendingRegistrations();
        this.currentUser = this.loadCurrentUser();
        this.initialize();
    }

    initialize() {
        this.setupEventListeners();
        this.renderUserLists();
        this.renderPendingRegistrations();
        this.updateAdminStats();
    }

    setupEventListeners() {
        // Approve/Reject registration
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('approve-btn')) {
                const regId = e.target.dataset.regId;
                this.approveRegistration(regId);
            }
            if (e.target.classList.contains('reject-btn')) {
                const regId = e.target.dataset.regId;
                this.rejectRegistration(regId);
            }
            if (e.target.classList.contains('suspend-btn')) {
                const userId = e.target.dataset.userId;
                this.suspendUser(userId);
            }
            if (e.target.classList.contains('unsuspend-btn')) {
                const userId = e.target.dataset.userId;
                this.unsuspendUser(userId);
            }
            if (e.target.classList.contains('delete-user-btn')) {
                const userId = e.target.dataset.userId;
                this.deleteUser(userId);
            }
        });
    }

    renderUserLists() {
        const userListContainer = document.getElementById('adminUserList');
        if (!userListContainer) return;
        
        userListContainer.innerHTML = '';

        if (this.registeredUsers.length === 0) {
            userListContainer.innerHTML = `
                <div class="empty-state">
                    <h3>👥 No Registered Users</h3>
                    <p>Approved users will appear here</p>
                </div>
            `;
            return;
        }

        this.registeredUsers.forEach(user => {
            const userDiv = document.createElement('div');
            userDiv.className = 'admin-user-item';
            
            const statusClass = user.suspended ? 'suspended' : 'active';
            const statusText = user.suspended ? 'Suspended' : 'Active';
            const statusIcon = user.suspended ? '🚫' : '✅';
            
            const canModify = this.currentUser.username !== user.fullName; // Can't modify own account
            
            userDiv.innerHTML = `
                <div class="user-info">
                    <div class="user-avatar">${this.getInitials(user.fullName)}</div>
                    <div class="user-details">
                        <span class="user-name">${user.fullName}</span>
                        <span class="user-role">${user.role}</span>
                        <span class="user-department">${user.department || 'N/A'}</span>
                    </div>
                    <div class="user-status ${statusClass}">
                        ${statusIcon} ${statusText}
                    </div>
                </div>
                <div class="admin-actions">
                    ${canModify ? `
                        <button class="suspend-btn ${user.suspended ? 'hidden' : ''}" 
                                data-user-id="${user.userId}" 
                                title="Suspend user">
                            🚫 Suspend
                        </button>
                        <button class="unsuspend-btn ${!user.suspended ? 'hidden' : ''}" 
                                data-user-id="${user.userId}" 
                                title="Unsuspend user">
                            ✅ Unsuspend
                        </button>
                        <button class="delete-user-btn" 
                                data-user-id="${user.userId}" 
                                title="Delete user">
                            🗑️ Delete
                        </button>
                    ` : `
                        <span class="current-user-badge">Current User</span>
                    `}
                </div>
            `;
            
            userListContainer.appendChild(userDiv);
        });
    }

    renderPendingRegistrations() {
        const pendingContainer = document.getElementById('pendingRegistrations');
        if (!pendingContainer) return;
        
        pendingContainer.innerHTML = '';

        if (this.pendingRegistrations.length === 0) {
            pendingContainer.innerHTML = `
                <div class="empty-state">
                    <h3>📋 No Pending Registrations</h3>
                    <p>New registration requests will appear here</p>
                </div>
            `;
            return;
        }

        this.pendingRegistrations.forEach(reg => {
            const regDiv = document.createElement('div');
            regDiv.className = 'pending-registration-item';
            
            const timeAgo = this.getTimeAgo(reg.registrationDate);
            
            regDiv.innerHTML = `
                <div class="registration-header">
                    <div class="registration-info">
                        <h4>${reg.fullName}</h4>
                        <span class="registration-id">ID: ${reg.id}</span>
                    </div>
                    <span class="time-ago">${timeAgo}</span>
                </div>
                <div class="registration-details">
                    <div class="detail-row">
                        <span class="label">Email:</span>
                        <span class="value">${reg.email}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Phone:</span>
                        <span class="value">${reg.phone || 'Not provided'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Role:</span>
                        <span class="value">${reg.role}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Department:</span>
                        <span class="value">${reg.department}</span>
                    </div>
                    ${reg.employeeId ? `
                        <div class="detail-row">
                            <span class="label">Employee ID:</span>
                            <span class="value">${reg.employeeId}</span>
                        </div>
                    ` : ''}
                    ${reg.bio ? `
                        <div class="detail-row">
                            <span class="label">Bio:</span>
                            <span class="value bio">${reg.bio}</span>
                        </div>
                    ` : ''}
                </div>
                <div class="registration-actions">
                    <button class="details-btn" onclick="this.closest('.pending-registration-item').classList.toggle('expanded')">
                        📋 Toggle Details
                    </button>
                    <button class="approve-btn" data-reg-id="${reg.id}">
                        ✅ Approve
                    </button>
                    <button class="reject-btn" data-reg-id="${reg.id}">
                        ❌ Reject
                    </button>
                </div>
            `;
            
            pendingContainer.appendChild(regDiv);
        });
    }

    updateAdminStats() {
        // Update stats in header if elements exist
        const totalUsersEl = document.querySelector('.stat-total-users');
        const activeUsersEl = document.querySelector('.stat-active-users');
        const pendingEl = document.querySelector('.stat-pending');
        
        if (totalUsersEl) totalUsersEl.textContent = this.registeredUsers.length;
        if (activeUsersEl) {
            activeUsersEl.textContent = this.registeredUsers.filter(u => !u.suspended).length;
        }
        if (pendingEl) pendingEl.textContent = this.pendingRegistrations.length;
    }

    approveRegistration(regId) {
        const regIndex = this.pendingRegistrations.findIndex(r => r.id === regId);
        if (regIndex === -1) {
            this.showNotification('Registration not found.', 'error');
            return;
        }

        const reg = this.pendingRegistrations[regIndex];
        
        // Check for duplicate email
        if (this.registeredUsers.some(u => u.email === reg.email)) {
            this.showNotification('Email already exists in system.', 'error');
            return;
        }

        const newUser = {
            fullName: reg.fullName,
            email: reg.email,
            phone: reg.phone,
            password: reg.password,
            role: reg.role,
            department: reg.department,
            employeeId: reg.employeeId,
            bio: reg.bio,
            status: 'approved',
            approvedBy: this.getCurrentAdminName(),
            approvalDate: new Date().toISOString(),
            userId: 'USER_' + Date.now(),
            suspended: false,
            joinDate: new Date().toISOString()
        };

        this.registeredUsers.push(newUser);
        this.pendingRegistrations.splice(regIndex, 1);
        
        this.saveRegisteredUsers();
        this.savePendingRegistrations();
        this.renderUserLists();
        this.renderPendingRegistrations();
        this.updateAdminStats();
        
        this.showNotification(`${newUser.fullName} approved and added to system! 🎉`, 'success');
    }

    rejectRegistration(regId) {
        if (!confirm('Are you sure you want to reject this registration?')) {
            return;
        }

        const regIndex = this.pendingRegistrations.findIndex(r => r.id === regId);
        if (regIndex === -1) {
            this.showNotification('Registration not found.', 'error');
            return;
        }

        const reg = this.pendingRegistrations[regIndex];
        this.pendingRegistrations.splice(regIndex, 1);
        
        this.savePendingRegistrations();
        this.renderPendingRegistrations();
        this.updateAdminStats();
        
        this.showNotification(`${reg.fullName}'s registration rejected.`, 'info');
    }

    suspendUser(userId) {
        const user = this.registeredUsers.find(u => u.userId === userId);
        if (!user || user.suspended) {
            this.showNotification('User not found or already suspended.', 'error');
            return;
        }

        if (!confirm(`Are you sure you want to suspend ${user.fullName}?`)) {
            return;
        }

        user.suspended = true;
        user.suspendedBy = this.getCurrentAdminName();
        user.suspendedDate = new Date().toISOString();
        
        this.saveRegisteredUsers();
        this.renderUserLists();
        this.updateAdminStats();
        
        this.showNotification(`${user.fullName} suspended. ⚠️`, 'warning');
    }

    unsuspendUser(userId) {
        const user = this.registeredUsers.find(u => u.userId === userId);
        if (!user || !user.suspended) {
            this.showNotification('User not found or not suspended.', 'error');
            return;
        }

        user.suspended = false;
        user.unsuspendedBy = this.getCurrentAdminName();
        user.unsuspendedDate = new Date().toISOString();
        
        this.saveRegisteredUsers();
        this.renderUserLists();
        this.updateAdminStats();
        
        this.showNotification(`${user.fullName} unsuspended. ✅`, 'success');
    }

    deleteUser(userId) {
        const user = this.registeredUsers.find(u => u.userId === userId);
        if (!user) {
            this.showNotification('User not found.', 'error');
            return;
        }

        const confirmMessage = `Are you sure you want to permanently delete ${user.fullName}?\n\nThis action cannot be undone!`;
        if (!confirm(confirmMessage)) {
            return;
        }

        const userIndex = this.registeredUsers.findIndex(u => u.userId === userId);
        this.registeredUsers.splice(userIndex, 1);
        
        this.saveRegisteredUsers();
        this.renderUserLists();
        this.updateAdminStats();
        
        this.showNotification(`${user.fullName} deleted from system. 🗑️`, 'info');
    }

    getTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diff = now - time;

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days} days ago`;
        return time.toLocaleDateString();
    }

    getInitials(name) {
        if (!name) return 'UN';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    loadCurrentUser() {
        try {
            const user = sessionStorage.getItem('monFM_currentUser');
            return user ? JSON.parse(user) : { username: 'admin', role: 'Administrator' };
        } catch (error) {
            console.error('Failed to load current user:', error);
            return { username: 'admin', role: 'Administrator' };
        }
    }

    loadRegisteredUsers() {
        try {
            const users = localStorage.getItem('monFM_registeredUsers');
            const loadedUsers = users ? JSON.parse(users) : [];
            
            // Ensure admin user exists
            const adminExists = loadedUsers.some(u => u.fullName === 'admin');
            if (!adminExists) {
                loadedUsers.unshift({
                    fullName: 'admin',
                    email: 'admin@monfm.local',
                    password: 'admin123',
                    role: 'Director',
                    department: 'Administration',
                    status: 'approved',
                    approvedBy: 'system',
                    approvalDate: new Date().toISOString(),
                    userId: 'ADMIN_001',
                    suspended: false,
                    joinDate: new Date().toISOString()
                });
            }
            
            return loadedUsers;
        } catch (error) {
            console.error('Failed to load registered users:', error);
            return [];
        }
    }

    saveRegisteredUsers() {
        try {
            localStorage.setItem('monFM_registeredUsers', JSON.stringify(this.registeredUsers));
        } catch (error) {
            console.error('Failed to save registered users:', error);
        }
    }

    loadPendingRegistrations() {
        try {
            const regs = localStorage.getItem('monFM_pendingRegistrations');
            const loadedRegs = regs ? JSON.parse(regs) : [];
            
            // Add sample pending registration for demo
            if (loadedRegs.length === 0) {
                const sampleReg = {
                    id: 'REG_SAMPLE_001',
                    fullName: 'Sarah Johnson',
                    email: 'sarah.johnson@email.com',
                    phone: '+255 123 456 789',
                    password: 'securepass123',
                    role: 'Journalist',
                    department: 'News',
                    employeeId: 'EMP_2024_001',
                    bio: 'Experienced journalist with 5 years in broadcast media. Excited to join the Mon FM team!',
                    registrationDate: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
                    status: 'pending'
                };
                loadedRegs.push(sampleReg);
                
                // Save sample data
                try {
                    localStorage.setItem('monFM_pendingRegistrations', JSON.stringify(loadedRegs));
                } catch (error) {
                    console.error('Failed to save sample registration:', error);
                }
            }
            
            return loadedRegs;
        } catch (error) {
            console.error('Failed to load pending registrations:', error);
            return [];
        }
    }

    savePendingRegistrations() {
        try {
            localStorage.setItem('monFM_pendingRegistrations', JSON.stringify(this.pendingRegistrations));
        } catch (error) {
            console.error('Failed to save pending registrations:', error);
        }
    }

    getCurrentAdminName() {
        return this.currentUser.username || 'admin';
    }

    // System maintenance functions
    exportUserData() {
        const data = {
            users: this.registeredUsers,
            pending: this.pendingRegistrations,
            exportDate: new Date().toISOString(),
            exportedBy: this.getCurrentAdminName()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `monFM_user_data_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('User data exported successfully! 📁', 'success');
    }

    clearAllData() {
        const confirmMessage = 'Are you sure you want to clear ALL user data?\n\nThis will:\n- Remove all registered users (except admin)\n- Clear all pending registrations\n- Clear all messages and conversations\n\nThis action CANNOT be undone!';
        
        if (!confirm(confirmMessage)) {
            return;
        }

        if (!confirm('This is your FINAL warning. Are you absolutely sure?')) {
            return;
        }

        try {
            // Keep only admin user
            this.registeredUsers = this.registeredUsers.filter(u => u.fullName === 'admin');
            this.pendingRegistrations = [];
            
            // Clear all related data
            localStorage.removeItem('monFM_mainMessages');
            localStorage.removeItem('monFM_privateMessages');
            localStorage.removeItem('monFM_conversations');
            localStorage.removeItem('monFM_notices');
            localStorage.removeItem('monFM_onlineUsers');
            
            this.saveRegisteredUsers();
            this.savePendingRegistrations();
            
            this.renderUserLists();
            this.renderPendingRegistrations();
            this.updateAdminStats();
            
            this.showNotification('All data cleared successfully! The system has been reset. 🔄', 'info');
            
            // Reload page after 2 seconds to refresh everything
            setTimeout(() => {
                window.location.reload();
            }, 2000);
            
        } catch (error) {
            console.error('Error clearing data:', error);
            this.showNotification('Error clearing data. Please try again.', 'error');
        }
    }

    // Add system control buttons if they don't exist
    addSystemControls() {
        const adminContainer = document.querySelector('.admin-panel-container');
        if (!adminContainer) return;

        const systemControlsId = 'systemControls';
        if (document.getElementById(systemControlsId)) return;

        const controlsDiv = document.createElement('div');
        controlsDiv.id = systemControlsId;
        controlsDiv.innerHTML = `
            <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid var(--primary-red);">
                <h4 style="color: var(--primary-white); margin-bottom: 15px;">🛠️ System Controls</h4>
                <div class="system-settings" style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button class="admin-btn" onclick="window.adminPanel.exportUserData()" style="background: var(--info-blue); color: var(--primary-white); border: none; padding: 12px 20px; border-radius: var(--border-radius); cursor: pointer; font-weight: bold; font-size: 14px; transition: var(--transition);">
                        📁 Export Data
                    </button>
                    <button class="admin-btn danger" onclick="window.adminPanel.clearAllData()" style="background: var(--primary-red); color: var(--primary-white); border: none; padding: 12px 20px; border-radius: var(--border-radius); cursor: pointer; font-weight: bold; font-size: 14px; transition: var(--transition);">
                        🗑️ Clear All Data
                    </button>
                </div>
            </div>
        `;
        
        adminContainer.appendChild(controlsDiv);
    }
}

// Initialize admin panel when document is ready
document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanelManager();
    
    // Add system controls after initialization
    setTimeout(() => {
        if (window.adminPanel) {
            window.adminPanel.addSystemControls();
        }
    }, 500);
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminPanelManager;
}