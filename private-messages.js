// Mon FM Radio - Private Messages Module
// Enhanced private messaging functionality with modern UI

class PrivateMessagesManager {
    constructor() {
        this.currentUser = this.loadCurrentUser();
        this.conversations = this.loadConversations();
        this.privateMessages = this.loadPrivateMessages();
        this.currentConversation = null;
        this.messageCounter = this.privateMessages.length
            ? Math.max(...this.privateMessages.map(m => m.id), 0)
            : 0;
        this.initialize();
    }

    initialize() {
        this.setupEventListeners();
        this.updateConversationsList();
    }

    setupEventListeners() {
        const newConversationBtn = document.getElementById('newConversationBtn');
        if (newConversationBtn) {
            newConversationBtn.addEventListener('click', () => this.showNewConversationModal());
        }

        const sendPrivateBtn = document.getElementById('sendPrivateBtn');
        if (sendPrivateBtn) {
            sendPrivateBtn.addEventListener('click', () => this.sendPrivateMessage());
        }

        const privateMessageText = document.getElementById('privateMessageText');
        if (privateMessageText) {
            privateMessageText.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendPrivateMessage();
            });
        }

        const closeChatBtn = document.getElementById('closeChatBtn');
        if (closeChatBtn) {
            closeChatBtn.addEventListener('click', () => this.closeCurrentConversation());
        }

        const closeNewConversationModal = document.getElementById('closeNewConversationModal');
        if (closeNewConversationModal) {
            closeNewConversationModal.addEventListener('click', () => this.hideNewConversationModal());
        }

        const newConversationModal = document.getElementById('newConversationModal');
        if (newConversationModal) {
            newConversationModal.addEventListener('click', (e) => {
                if (e.target === newConversationModal) {
                    this.hideNewConversationModal();
                }
            });
        }
    }

    startConversation(username) {
        if (!username || username === this.currentUser.username) return;

        const conversationId = this.getConversationId(this.currentUser.username, username);

        if (!this.conversations[conversationId]) {
            this.conversations[conversationId] = {
                id: conversationId,
                participants: [this.currentUser.username, username],
                lastMessage: null,
                lastActivity: new Date().toISOString(),
                unreadCount: 0
            };
            this.saveConversations();
        }

        this.openConversation(conversationId);
    }

    openConversation(conversationId) {
        const conversation = this.conversations[conversationId];
        if (!conversation) return;

        this.currentConversation = conversationId;
        this.updatePrivateChatHeader(conversation);
        this.loadConversationMessages(conversationId);
        this.markConversationAsRead(conversationId);
        this.showPrivateChatInterface();
        this.updateConversationsList();
    }

    updatePrivateChatHeader(conversation) {
        const header = document.getElementById('privateChatHeader');
        const avatar = document.getElementById('participantAvatar');
        const name = document.getElementById('participantName');
        const role = document.getElementById('participantRole');
        const otherUser = conversation.participants.find(u => u !== this.currentUser.username);

        if (header && avatar && name && role) {
            header.style.display = 'flex';
            if (avatar) avatar.textContent = this.getInitials(otherUser);
            if (name) name.textContent = otherUser;
            
            // Get user role from online users
            const userInfo = this.getOnlineUsers().find(u => u.username === otherUser);
            if (role) role.textContent = userInfo ? userInfo.role : 'Staff Member';
        }
    }

    showPrivateChatInterface() {
        const privateMessages = document.getElementById('privateMessages');
        const privateMessageInput = document.getElementById('privateMessageInput');
        const noConversation = privateMessages?.querySelector('.no-conversation');

        if (noConversation) noConversation.style.display = 'none';
        if (privateMessageInput) privateMessageInput.style.display = 'flex';
    }

    loadConversationMessages(conversationId) {
        const messagesContainer = document.getElementById('privateMessages');
        if (!messagesContainer) return;

        // Remove previous messages
        messagesContainer.querySelectorAll('.private-message').forEach(el => el.remove());

        // Get messages for this conversation
        const conversationMessages = this.privateMessages.filter(msg =>
            msg.conversationId === conversationId
        );

        conversationMessages.forEach(message => {
            this.displayPrivateMessage(message, messagesContainer);
        });

        this.scrollPrivateMessagesToBottom();
    }

    displayPrivateMessage(message, container) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message private-message ${message.sender === this.currentUser.username ? 'own' : ''}`;

        const time = this.formatTime(message.timestamp);

        messageDiv.innerHTML = `
            <div class="message-avatar">${this.getInitials(message.sender)}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">${message.sender}</span>
                    <span class="message-time">${time}</span>
                </div>
                <div class="message-text">${this.sanitizeHTML(message.text)}</div>
            </div>
        `;

        container.appendChild(messageDiv);
        
        // Add entrance animation
        setTimeout(() => {
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateY(0)';
        }, 10);
    }

    sendPrivateMessage() {
        const messageInput = document.getElementById('privateMessageText');
        const text = messageInput?.value.trim();

        if (!text || !this.currentConversation) return;
        if (text.length > 500) {
            this.showNotification('Message too long. Maximum 500 characters allowed.', 'warning');
            return;
        }

        const conversation = this.conversations[this.currentConversation];
        const recipient = conversation.participants.find(p => p !== this.currentUser.username);

        const message = {
            id: ++this.messageCounter,
            conversationId: this.currentConversation,
            sender: this.currentUser.username,
            recipient: recipient,
            text: text,
            timestamp: new Date().toISOString(),
            read: false
        };

        this.privateMessages.push(message);
        conversation.lastMessage = message;
        conversation.lastActivity = new Date().toISOString();

        this.savePrivateMessages();
        this.saveConversations();

        const messagesContainer = document.getElementById('privateMessages');
        if (messagesContainer) {
            this.displayPrivateMessage(message, messagesContainer);
        }

        messageInput.value = '';
        this.scrollPrivateMessagesToBottom();
        this.updateConversationsList();

        // Simulate response for demo
        this.simulatePrivateResponse(this.currentConversation, recipient);
    }

    simulatePrivateResponse(conversationId, sender) {
        if (Math.random() < 0.6) {
            const responses = [
                "Got it, thanks! 👍",
                "Sure thing! 😊",
                "Understood. 👌",
                "Thanks for the heads up. 📢",
                "Will do! 💪",
                "Copy that. 📻",
                "Noted. 📝",
                "Perfect, thank you! ⭐",
                "On it! 🚀",
                "Sounds good! 👍",
                "Roger that! 📡",
                "Thanks for letting me know! 🙏"
            ];

            setTimeout(() => {
                const response = {
                    id: ++this.messageCounter,
                    conversationId: conversationId,
                    sender: sender,
                    recipient: this.currentUser.username,
                    text: responses[Math.floor(Math.random() * responses.length)],
                    timestamp: new Date().toISOString(),
                    read: false
                };

                this.privateMessages.push(response);

                const conversation = this.conversations[conversationId];
                if (conversation) {
                    conversation.lastMessage = response;
                    conversation.lastActivity = new Date().toISOString();
                    if (this.currentConversation !== conversationId) {
                        conversation.unreadCount = (conversation.unreadCount || 0) + 1;
                    }
                }

                if (this.currentConversation === conversationId) {
                    const messagesContainer = document.getElementById('privateMessages');
                    if (messagesContainer) {
                        this.displayPrivateMessage(response, messagesContainer);
                        this.scrollPrivateMessagesToBottom();
                    }
                }

                this.savePrivateMessages();
                this.saveConversations();
                this.updateConversationsList();
            }, 1000 + Math.random() * 3000);
        }
    }

    closeCurrentConversation() {
        this.currentConversation = null;
        const privateChatHeader = document.getElementById('privateChatHeader');
        const privateMessageInput = document.getElementById('privateMessageInput');
        const privateMessages = document.getElementById('privateMessages');

        if (privateChatHeader) privateChatHeader.style.display = 'none';
        if (privateMessageInput) privateMessageInput.style.display = 'none';
        
        // Show no conversation message
        if (privateMessages) {
            privateMessages.innerHTML = `
                <div class="no-conversation">
                    <h3>💬 Private Conversations</h3>
                    <p>Select a staff member to start a private conversation</p>
                </div>
            `;
        }

        // Remove private message elements
        document.querySelectorAll('.private-message').forEach(el => el.remove());
    }

    updateConversationsList() {
        const conversationsList = document.getElementById('conversationsList');
        if (!conversationsList) return;

        conversationsList.innerHTML = '';

        // Sort by last activity
        const sortedConversations = Object.values(this.conversations)
            .sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));

        sortedConversations.forEach(conversation => {
            const otherParticipant = conversation.participants.find(p => p !== this.currentUser.username);

            const conversationDiv = document.createElement('div');
            conversationDiv.className = `conversation-item ${this.currentConversation === conversation.id ? 'active' : ''}`;
            conversationDiv.dataset.conversationId = conversation.id;

            const unreadBadge = conversation.unreadCount > 0 ?
                `<span class="unread-badge">${conversation.unreadCount}</span>` : '';

            const lastMessageText = conversation.lastMessage ?
                conversation.lastMessage.text.substring(0, 30) + (conversation.lastMessage.text.length > 30 ? '...' : '') :
                'No messages yet';

            const lastMessageTime = conversation.lastMessage ?
                this.formatTime(conversation.lastMessage.timestamp) : '';

            // Get user info for status indicator
            const userInfo = this.getOnlineUsers().find(u => u.username === otherParticipant);
            const statusDot = userInfo ? `<div class="user-status-dot ${userInfo.status}"></div>` : '';

            conversationDiv.innerHTML = `
                <div class="conversation-avatar">
                    ${this.getInitials(otherParticipant)}
                    ${statusDot}
                </div>
                <div class="conversation-details">
                    <div class="conversation-header">
                        <span class="participant-name">${otherParticipant}</span>
                        <span class="last-message-time">${lastMessageTime}</span>
                    </div>
                    <div class="conversation-preview">
                        <span class="last-message">${lastMessageText}</span>
                        ${unreadBadge}
                    </div>
                </div>
            `;

            conversationDiv.addEventListener('click', () => {
                this.openConversation(conversation.id);
            });

            conversationsList.appendChild(conversationDiv);
        });

        if (sortedConversations.length === 0) {
            conversationsList.innerHTML = `
                <div class="empty-state">
                    <h3>💬 No Conversations</h3>
                    <p>Start a conversation by clicking the + New button</p>
                </div>
            `;
        }
    }

    showNewConversationModal() {
        const modal = document.getElementById('newConversationModal');
        const availableUsers = document.getElementById('availableUsers');
        if (!modal || !availableUsers) return;

        availableUsers.innerHTML = '';

        // Get available users (exclude current user)
        const users = this.getOnlineUsers().filter(user => user.username !== this.currentUser.username);

        if (users.length === 0) {
            availableUsers.innerHTML = `
                <div class="empty-state">
                    <p>No other users are currently online</p>
                </div>
            `;
        } else {
            users.forEach(user => {
                const userDiv = document.createElement('div');
                userDiv.className = 'available-user';
                
                const statusEmoji = this.getStatusEmoji(user.status);
                
                userDiv.innerHTML = `
                    <div class="status-dot ${user.status}"></div>
                    <div class="user-avatar">${this.getInitials(user.username)}</div>
                    <div class="user-details">
                        <div class="user-name">${user.username}</div>
                        <div class="user-role">${statusEmoji} ${user.role}</div>
                    </div>
                `;

                userDiv.addEventListener('click', () => {
                    this.startConversation(user.username);
                    this.hideNewConversationModal();
                });

                availableUsers.appendChild(userDiv);
            });
        }

        modal.style.display = 'flex';
    }

    hideNewConversationModal() {
        const modal = document.getElementById('newConversationModal');
        if (modal) modal.style.display = 'none';
    }

    markConversationAsRead(conversationId) {
        const conversation = this.conversations[conversationId];
        if (conversation) {
            conversation.unreadCount = 0;
            this.privateMessages.forEach(msg => {
                if (msg.conversationId === conversationId &&
                    msg.recipient === this.currentUser.username) {
                    msg.read = true;
                }
            });
            this.savePrivateMessages();
            this.saveConversations();
        }
    }

    scrollPrivateMessagesToBottom() {
        const messagesContainer = document.getElementById('privateMessages');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }

    getConversationId(user1, user2) {
        const participants = [user1, user2].sort();
        return `conv_${participants[0]}_${participants[1]}`;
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
        }, 3000);
    }

    loadCurrentUser() {
        try {
            const user = sessionStorage.getItem('monFM_currentUser');
            return user ? JSON.parse(user) : { username: 'Demo User', role: 'Staff Member' };
        } catch (error) {
            console.error('Failed to load current user:', error);
            return { username: 'Demo User', role: 'Staff Member' };
        }
    }

    loadConversations() {
        try {
            const savedConversations = localStorage.getItem('monFM_conversations');
            return savedConversations ? JSON.parse(savedConversations) : {};
        } catch (error) {
            console.error('Failed to load conversations:', error);
            return {};
        }
    }

    saveConversations() {
        try {
            localStorage.setItem('monFM_conversations', JSON.stringify(this.conversations));
        } catch (error) {
            console.error('Failed to save conversations:', error);
        }
    }

    loadPrivateMessages() {
        try {
            const savedMessages = localStorage.getItem('monFM_privateMessages');
            return savedMessages ? JSON.parse(savedMessages) : [];
        } catch (error) {
            console.error('Failed to load private messages:', error);
            return [];
        }
    }

    savePrivateMessages() {
        try {
            localStorage.setItem('monFM_privateMessages', JSON.stringify(this.privateMessages));
        } catch (error) {
            console.error('Failed to save private messages:', error);
        }
    }

    getOnlineUsers() {
        try {
            const users = localStorage.getItem('monFM_onlineUsers');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Failed to load online users:', error);
            return [];
        }
    }

    getInitials(name) {
        if (!name) return 'UN';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }

    formatTime(ts) {
        const d = new Date(ts);
        const now = new Date();
        const diff = now - d;
        
        // If message is from today, show time
        if (diff < 24 * 60 * 60 * 1000) {
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        
        // If message is from this week, show day
        if (diff < 7 * 24 * 60 * 60 * 1000) {
            return d.toLocaleDateString([], { weekday: 'short' });
        }
        
        // Otherwise show date
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }

    sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// Initialize private messages when document is ready
document.addEventListener('DOMContentLoaded', () => {
    window.privateMessages = new PrivateMessagesManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PrivateMessagesManager;
}