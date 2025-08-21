// Mon FM Radio - Dashboard JavaScript
// Enhanced version with real-time clock, user status, and modern UI

class MonFMDashboard {
    constructor() {
        this.currentUser = this.loadCurrentUser();
        this.onlineUsers = this.loadOnlineUsers();
        this.mainMessages = this.loadMainMessages();
        this.userStatus = this.currentUser.status || 'available';
        this.typingTimeout = null;
        this.initialize();
    }

    initialize() {
        this.setupUI();
        this.setupEventListeners();
        this.startRealTimeClock();
        this.renderOnlineUsers();
        this.renderMainMessages();
        this.updateUserInfo();
        this.checkAdminPanelAccess();
        this.simulateOnlineUsers();
        this.startStatusUpdates();
        this.startPeriodicUpdates();
    }

    setupUI() {
        const userName = this.currentUser.username || 'Staff Member';
        const userRole = this.currentUser.role || 'Team Member';
        
        document.getElementById('dashboardUserName').textContent = userName;
        document.getElementById('dashboardUserRole').textContent = userRole;
        document.getElementById('userAvatar').textContent = this.getInitials(userName);
        
        // Set initial status
        const statusSelect = document.getElementById('statusSelect');
        if (statusSelect) {
            statusSelect.value = this.userStatus;
            this.updateUserStatusIndicator(this.userStatus);
        }
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Status change
        const statusSelect = document.getElementById('statusSelect');
        if (statusSelect) {
            statusSelect.addEventListener('change', (e) => {
                this.updateUserStatus(e.target.value);
            });
        }

        // Message sending
        const sendMainBtn = document.getElementById('sendMainBtn');
        if (sendMainBtn) {
            sendMainBtn.addEventListener('click', () => this.sendMainMessage());
        }
        
        const messageInput = document.getElementById('mainMessageText');
        if (messageInput) {
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMainMessage();
                } else {
                    this.showTypingIndicator();
                }
            });
        }

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Message deletion (for own messages)
        const mainMessages = document.getElementById('mainMessages');
        if (mainMessages) {
            mainMessages.addEventListener('click', (e) => {
                if (e.target.classList.contains('delete-message-btn')) {
                    const msgIdx = e.target.dataset.msgIdx;
                    this.deleteMainMessage(parseInt(msgIdx, 10));
                }
            });
        }
    }

    startRealTimeClock() {
        const updateClock = () => {
            const now = new Date();
            
            // Time display
            const timeString = now.toLocaleTimeString('en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            const liveTimeEl = document.getElementById('liveTime');
            if (liveTimeEl) {
                liveTimeEl.textContent = timeString;
            }
            
            // Date display
            const dateString = now.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            const dateDisplayEl = document.getElementById('dateDisplay');
            if (dateDisplayEl) {
                dateDisplayEl.textContent = dateString;
            }
        };
        
        updateClock();
        setInterval(updateClock, 1000);
    }

    updateUserStatus(status) {
        this.userStatus = status;
        this.currentUser.status = status;
        this.updateUserStatusIndicator(status);
        
        // Update in online users list
        this.onlineUsers.forEach(user => {
            if (user.username === this.currentUser.username) {
                user.status = status;
            }
        });
        
        // Save updated user data
        try {
            sessionStorage.setItem('monFM_currentUser', JSON.stringify(this.currentUser));
        } catch (error) {
            console.error('Failed to save user data:', error);
        }
        
        this.saveOnlineUsers();
        this.renderOnlineUsers();
        this.updateStats();
        
        // Show status change message
        this.addSystemMessage(`${this.currentUser.username} status changed to ${this.getStatusText(status)}`);
    }

    updateUserStatusIndicator(status) {
        const indicator = document.getElementById('userStatusIndicator');
        if (indicator) {
            indicator.className = `status-indicator ${status}`;
        }
    }

    simulateOnlineUsers() {
        const sampleUsers = [
            { username: 'Station Manager', role: 'Management', status: 'available' },
            { username: 'Morning DJ', role: 'Presenter', status: 'on-air' },
            { username: 'News Director', role: 'Journalism', status: 'busy' },
            { username: 'Tech Support', role: 'Technical', status: 'available' },
            { username: 'Marketing Head', role: 'Marketing', status: 'away' },
            { username: 'Program Coordinator', role: 'Programming', status: 'available' },
            { username: 'Sound Engineer', role: 'Technical', status: 'busy' },
            { username: 'Sales Executive', role: 'Marketing', status: 'available' },
            { username: 'Receptionist', role: 'Administration', status: 'available' },
            { username: 'Accountant', role: 'Finance', status: 'busy' }
        ];

        // Add current user if not already in list
        const currentUserExists = this.onlineUsers.some(user => 
            user.username === this.currentUser.username);
        
        if (!currentUserExists) {
            this.onlineUsers.push({
                username: this.currentUser.username,
                role: this.currentUser.role || 'Staff Member',
                status: this.userStatus
            });
        }

        // Add sample users if list is small
        if (this.onlineUsers.length < 5) {
            sampleUsers.forEach(user => {
                if (!this.onlineUsers.some(u => u.username === user.username)) {
                    this.onlineUsers.push(user);
                }
            });
        }

        this.saveOnlineUsers();
        this.renderOnlineUsers();
    }

    renderOnlineUsers() {
        const usersList = document.getElementById('usersList');
        if (!usersList) return;
        
        usersList.innerHTML = '';

        // Sort users: on-air first, then available, then busy, then away
        const sortedUsers = [...this.onlineUsers].sort((a, b) => {
            const statusPriority = { 'on-air': 0, 'available': 1, 'busy': 2, 'away': 3 };
            return statusPriority[a.status] - statusPriority[b.status];
        });

        sortedUsers.forEach(user => {
            const userDiv = document.createElement('div');
            userDiv.className = 'user-item';
            
            const statusEmoji = this.getStatusEmoji(user.status);
            
            userDiv.innerHTML = `
                <div class="user-item-avatar">
                    ${this.getInitials(user.username)}
                    <div class="user-status-dot ${user.status}"></div>
                </div>
                <div class="user-item-details">
                    <div class="user-item-name">${user.username}</div>
                    <div class="user-item-role">${statusEmoji} ${user.role}</div>
                </div>
                <div class="message-icon">💬</div>
            `;

            userDiv.addEventListener('click', () => {
                if (user.username !== this.currentUser.username) {
                    this.startPrivateChat(user.username);
                }
            });

            usersList.appendChild(userDiv);
        });

        this.updateStats();
    }

    updateStats() {
        const total = this.onlineUsers.length;
        const available = this.onlineUsers.filter(u => u.status === 'available').length;
        const busy = this.onlineUsers.filter(u => u.status === 'busy').length;
        const onAir = this.onlineUsers.filter(u => u.status === 'on-air').length;

        const onlineCountEl = document.getElementById('onlineCount');
        const totalUsersEl = document.getElementById('totalUsers');
        const availableUsersEl = document.getElementById('availableUsers');
        const busyUsersEl = document.getElementById('busyUsers');
        const onAirUsersEl = document.getElementById('onAirUsers');

        if (onlineCountEl) onlineCountEl.textContent = total;
        if (totalUsersEl) totalUsersEl.textContent = total;
        if (availableUsersEl) availableUsersEl.textContent = available;
        if (busyUsersEl) busyUsersEl.textContent = busy;
        if (onAirUsersEl) onAirUsersEl.textContent = onAir;
    }

    getStatusEmoji(status) {
        const statusEmojis = {
            'available': '🟢',
            'busy': '🟡',
            'away': '⚫',
            'on-air': '🔴'
        };
        return statusEmojis[status] || '⚪';
    }

    getStatusText(status) {
        const statusTexts = {
            'available': 'Available',
            'busy': 'Busy',
            'away': 'Away',
            'on-air': 'On Air'
        };
        return statusTexts[status] || 'Unknown';
    }

    startStatusUpdates() {
        // Simulate random status changes for demo
        setInterval(() => {
            if (Math.random() < 0.08) { // 8% chance every 10 seconds
                const randomUser = this.onlineUsers[Math.floor(Math.random() * this.onlineUsers.length)];
                if (randomUser.username !== this.currentUser.username) {
                    const statuses = ['available', 'busy', 'away'];
                    const currentStatus = randomUser.status;
                    const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
                    
                    if (newStatus !== currentStatus) {
                        randomUser.status = newStatus;
                        this.renderOnlineUsers();
                        this.addSystemMessage(`${randomUser.username} is now ${this.getStatusText(newStatus)}`);
                    }
                }
            }
        }, 10000);
    }

    startPeriodicUpdates() {
        // Update online users list every 30 seconds
        setInterval(() => {
            this.renderOnlineUsers();
        }, 30000);
    }

    switchTab(tabId) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        
        const tabBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
        const tabContent = document.getElementById(tabId);
        
        if (tabBtn) tabBtn.classList.add('active');
        if (tabContent) tabContent.classList.add('active');
    }

    sendMainMessage() {
        const input = document.getElementById('mainMessageText');
        if (!input) return;
        
        const text = input.value.trim();
        if (!this.isValidMessage(text)) return;

        const message = {
            sender: this.currentUser.username,
            role: this.currentUser.role || 'Staff Member',
            text,
            timestamp: new Date().toISOString(),
            id: Date.now(),
            system: false
        };

        this.mainMessages.push(message);
        this.saveMainMessages();
        this.renderMainMessages();
        input.value = '';
        this.hideTypingIndicator();
        
        // Simulate responses occasionally
        if (Math.random() < 0.25) {
            setTimeout(() => {
                this.simulateResponse();
            }, 1000 + Math.random() * 4000);
        }
    }

    simulateResponse() {
        const responses = [
            "Thanks for the update! 👍",
            "Copy that! 📻",
            "Will handle it right away. 🚀",
            "Good to know, thanks! 😊",
            "Understood. 👌",
            "Great work! 🌟",
            "Perfect timing! ⏰",
            "Thanks for keeping us informed. 📢",
            "Noted! 📝",
            "Sounds good! 👍",
            "On it! 💪",
            "Roger that! 📡"
        ];

        const activeUsers = this.onlineUsers.filter(u => 
            u.username !== this.currentUser.username && 
            u.status !== 'away' && 
            u.status !== 'on-air'
        );

        if (activeUsers.length > 0) {
            const randomUser = activeUsers[Math.floor(Math.random() * activeUsers.length)];
            const message = {
                sender: randomUser.username,
                role: randomUser.role,
                text: responses[Math.floor(Math.random() * responses.length)],
                timestamp: new Date().toISOString(),
                id: Date.now(),
                system: false
            };
            
            this.mainMessages.push(message);
            this.saveMainMessages();
            this.renderMainMessages();
        }
    }

    renderMainMessages() {
        const container = document.getElementById('mainMessages');
        if (!container) return;
        
        container.innerHTML = '';

        if (this.mainMessages.length === 0) {
            this.addWelcomeMessages();
        }

        this.mainMessages.forEach((msg, idx) => {
            const div = document.createElement('div');
            div.className = `message${msg.sender === this.currentUser.username ? ' own' : ''}${msg.system ? ' system' : ''}`;
            
            const time = this.formatTime(msg.timestamp);
            
            div.innerHTML = `
                <div class="message-avatar">${this.getInitials(msg.sender)}</div>
                <div class="message-content">
                    <div class="message-header">
                        <span class="message-sender">${msg.sender}</span>
                        <span class="message-role">${msg.role}</span>
                        <span class="message-time">${time}</span>
                        ${msg.sender === this.currentUser.username && !msg.system ? 
                            `<button class="delete-message-btn" data-msg-idx="${idx}" title="Delete message">×</button>` : ''}
                    </div>
                    <div class="message-text">${this.sanitizeHTML(msg.text)}</div>
                </div>
            `;
            container.appendChild(div);
        });
        
        container.scrollTop = container.scrollHeight;
    }

    addWelcomeMessages() {
        const welcomeMessages = [
            {
                sender: 'System',
                role: 'System',
                text: '🎙️ Welcome to Mon FM Internal Communication System!',
                timestamp: new Date().toISOString(),
                id: Date.now(),
                system: true
            },
            {
                sender: 'System',
                role: 'System',
                text: '📡 Stay connected with your team members in real-time. Your status is currently set to: ' + this.getStatusText(this.userStatus),
                timestamp: new Date(Date.now() + 1000).toISOString(),
                id: Date.now() + 1,
                system: true
            }
        ];

        welcomeMessages.forEach(msg => {
            this.mainMessages.push(msg);
        });
        this.saveMainMessages();
    }

    addSystemMessage(text) {
        const message = {
            sender: 'System',
            role: 'System',
            text,
            timestamp: new Date().toISOString(),
            id: Date.now(),
            system: true
        };
        
        this.mainMessages.push(message);
        this.saveMainMessages();
        this.renderMainMessages();
    }

    deleteMainMessage(idx) {
        if (this.mainMessages[idx] && this.mainMessages[idx].sender === this.currentUser.username) {
            this.mainMessages.splice(idx, 1);
            this.saveMainMessages();
            this.renderMainMessages();
        }
    }

    showTypingIndicator() {
        clearTimeout(this.typingTimeout);
        const indicator = document.getElementById('mainTypingIndicator');
        if (indicator) {
            indicator.textContent = `${this.currentUser.username} is typing...`;
            this.typingTimeout = setTimeout(() => this.hideTypingIndicator(), 2000);
        }
    }

    hideTypingIndicator() {
        const indicator = document.getElementById('mainTypingIndicator');
        if (indicator) {
            indicator.textContent = '';
        }
    }

    startPrivateChat(username) {
        this.switchTab('privateMessages');
        // Initialize private messages if available
        if (window.privateMessages) {
            window.privateMessages.startConversation(username);
        } else {
            this.addSystemMessage(`Starting private chat with ${username}...`);
        }
    }

    updateUserInfo() {
        const userName = this.currentUser.username || 'Staff Member';
        const userRole = this.currentUser.role || 'Team Member';
        
        const userNameEl = document.getElementById('dashboardUserName');
        const userRoleEl = document.getElementById('dashboardUserRole');
        
        if (userNameEl) userNameEl.textContent = userName;
        if (userRoleEl) userRoleEl.textContent = userRole;
    }

    checkAdminPanelAccess() {
        const adminTab = document.getElementById('adminPanelTab');
        const userRole = this.currentUser.role || '';
        
        if (adminTab) {
            if (["Director", "Station Manager"].includes(userRole)) {
                adminTab.style.display = 'inline-block';
            } else {
                adminTab.style.display = 'none';
            }
        }
    }

    logout() {
        if (confirm('Are you sure you want to logout from Mon FM Communication System?')) {
            // Update user status to offline before logging out
            this.onlineUsers = this.onlineUsers.filter(user => 
                user.username !== this.currentUser.username
            );
            this.saveOnlineUsers();
            
            // Clear session data
            try {
                sessionStorage.removeItem('monFM_currentUser');
            } catch (error) {
                console.error('Failed to clear session:', error);
            }
            
            window.location.href = 'index.html';
        }
    }

    // Utility functions
    getInitials(name) {
        if (!name) return 'UN';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }

    formatTime(ts) {
        const d = new Date(ts);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    isValidMessage(text) {
        return text && text.length > 0 && text.length <= 500;
    }

    sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    loadCurrentUser() {
        try {
            const user = sessionStorage.getItem('monFM_currentUser');
            return user ? JSON.parse(user) : { 
                username: 'Demo User', 
                role: 'Staff Member', 
                status: 'available' 
            };
        } catch (error) {
            console.error('Failed to load current user:', error);
            return { username: 'Demo User', role: 'Staff Member', status: 'available' };
        }
    }

    loadOnlineUsers() {
        try {
            const users = localStorage.getItem('monFM_onlineUsers');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Failed to load online users:', error);
            return [];
        }
    }

    saveOnlineUsers() {
        try {
            localStorage.setItem('monFM_onlineUsers', JSON.stringify(this.onlineUsers));
        } catch (error) {
            console.error('Failed to save online users:', error);
        }
    }

    loadMainMessages() {
        try {
            const msgs = localStorage.getItem('monFM_mainMessages');
            return msgs ? JSON.parse(msgs) : [];
        } catch (error) {
            console.error('Failed to load main messages:', error);
            return [];
        }
    }

    saveMainMessages() {
        try {
            localStorage.setItem('monFM_mainMessages', JSON.stringify(this.mainMessages));
        } catch (error) {
            console.error('Failed to save main messages:', error);
        }
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new MonFMDashboard();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MonFMDashboard;
}