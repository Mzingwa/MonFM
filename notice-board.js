// Mon FM Radio - Notice Board Module
// Enhanced notice board with priority system and acknowledgments

class NoticeBoardManager {
    constructor() {
        this.currentUser = this.loadCurrentUser();
        this.notices = this.loadNotices();
        this.initialize();
    }

    initialize() {
        this.setupEventListeners();
        this.renderNotices();
    }

    setupEventListeners() {
        const sendNoticeBtn = document.getElementById('sendNoticeBtn');
        const noticeText = document.getElementById('noticeText');
        
        if (sendNoticeBtn && noticeText) {
            sendNoticeBtn.addEventListener('click', () => this.postNotice());
            noticeText.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                    e.preventDefault();
                    this.postNotice();
                }
            });

            // Auto-resize textarea
            noticeText.addEventListener('input', () => {
                noticeText.style.height = 'auto';
                noticeText.style.height = noticeText.scrollHeight + 'px';
            });
        }
    }

    postNotice() {
        const noticeInput = document.getElementById('noticeText');
        if (!noticeInput) return;
        
        const text = noticeInput.value.trim();
        
        if (!this.isValidNotice(text)) {
            this.showNotification('Notice must be between 1 and 1000 characters.', 'warning');
            return;
        }

        const notice = {
            id: Date.now(),
            author: this.currentUser.username,
            role: this.currentUser.role || 'Staff Member',
            text,
            timestamp: new Date().toISOString(),
            priority: this.determinePriority(text),
            category: this.determineCategory(text),
            views: 0,
            acknowledged: []
        };

        this.notices.unshift(notice); // Add to beginning for newest first
        this.saveNotices();
        this.renderNotices();
        noticeInput.value = '';
        noticeInput.style.height = 'auto';
        
        this.showNotification('Notice posted successfully! 📢', 'success');
    }

    determinePriority(text) {
        const urgentKeywords = ['urgent', 'emergency', 'asap', 'immediately', 'critical', 'important'];
        const textLower = text.toLowerCase();
        
        if (urgentKeywords.some(keyword => textLower.includes(keyword))) {
            return 'high';
        }
        return 'normal';
    }

    determineCategory(text) {
        const textLower = text.toLowerCase();
        
        if (textLower.includes('meeting') || textLower.includes('conference')) return 'meeting';
        if (textLower.includes('schedule') || textLower.includes('shift')) return 'schedule';
        if (textLower.includes('technical') || textLower.includes('equipment')) return 'technical';
        if (textLower.includes('policy') || textLower.includes('procedure')) return 'policy';
        if (textLower.includes('event') || textLower.includes('program')) return 'event';
        
        return 'general';
    }

    renderNotices() {
        const noticeList = document.getElementById('noticeList');
        if (!noticeList) return;

        noticeList.innerHTML = '';

        if (this.notices.length === 0) {
            noticeList.innerHTML = `
                <div class="empty-state">
                    <h3>📋 No Notices Posted</h3>
                    <p>Official notices and announcements will appear here</p>
                </div>
            `;
            return;
        }

        this.notices.forEach((notice, index) => {
            const div = document.createElement('div');
            div.className = `notice-item ${notice.priority === 'high' ? 'high-priority' : ''}`;
            
            const categoryIcon = this.getCategoryIcon(notice.category);
            const priorityBadge = notice.priority === 'high' ? 
                '<span class="priority-badge">🔥 URGENT</span>' : '';
            
            const canDelete = notice.author === this.currentUser.username || 
                             ['Director', 'Station Manager'].includes(this.currentUser.role);
            
            div.innerHTML = `
                <div class="notice-header">
                    <div class="notice-title-section">
                        <span class="notice-category-icon">${categoryIcon}</span>
                        <h4 class="notice-title">${this.getNoticeTitle(notice)}</h4>
                        ${priorityBadge}
                    </div>
                    <div class="notice-controls">
                        <span class="notice-timestamp">${this.formatTime(notice.timestamp)}</span>
                        ${canDelete ? 
                            `<button class="delete-notice-btn" data-notice-id="${notice.id}" title="Delete notice">×</button>` : ''}
                    </div>
                </div>
                <div class="notice-text">${this.sanitizeHTML(notice.text)}</div>
                <div class="notice-footer">
                    <div class="notice-author">
                        <span class="author-name">${notice.author}</span>
                        <span class="author-role">${notice.role}</span>
                    </div>
                    <div class="notice-stats">
                        <span class="notice-views">${notice.views || 0} views</span>
                        <button class="acknowledge-btn" data-notice-id="${notice.id}">
                            ${this.hasAcknowledged(notice) ? '✅ Acknowledged' : '👍 Acknowledge'}
                        </button>
                    </div>
                </div>
            `;

            // Add click event for acknowledgment
            const ackBtn = div.querySelector('.acknowledge-btn');
            if (ackBtn) {
                ackBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleAcknowledgment(notice.id);
                });
            }

            // Add click event for deletion
            const deleteBtn = div.querySelector('.delete-notice-btn');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.deleteNotice(notice.id);
                });
            }

            // Increment view count when notice is rendered
            notice.views = (notice.views || 0) + 1;

            noticeList.appendChild(div);
        });

        this.saveNotices();
    }

    getCategoryIcon(category) {
        const icons = {
            'meeting': '👥',
            'schedule': '📅',
            'technical': '⚙️',
            'policy': '📋',
            'event': '🎉',
            'general': '📢'
        };
        return icons[category] || '📢';
    }

    getNoticeTitle(notice) {
        const text = notice.text;
        
        // Extract first sentence or first 50 characters as title
        const firstSentence = text.split(/[.!?]/)[0];
        if (firstSentence.length > 50) {
            return firstSentence.substring(0, 50) + '...';
        }
        return firstSentence;
    }

    hasAcknowledged(notice) {
        return notice.acknowledged && notice.acknowledged.includes(this.currentUser.username);
    }

    toggleAcknowledgment(noticeId) {
        const notice = this.notices.find(n => n.id === noticeId);
        if (!notice) return;

        if (!notice.acknowledged) {
            notice.acknowledged = [];
        }

        const userIndex = notice.acknowledged.indexOf(this.currentUser.username);
        if (userIndex === -1) {
            notice.acknowledged.push(this.currentUser.username);
            this.showNotification('Notice acknowledged! ✅', 'success');
        } else {
            notice.acknowledged.splice(userIndex, 1);
            this.showNotification('Acknowledgment removed.', 'info');
        }

        this.saveNotices();
        this.renderNotices();
    }

    deleteNotice(noticeId) {
        if (!confirm('Are you sure you want to delete this notice?')) {
            return;
        }

        const noticeIndex = this.notices.findIndex(n => n.id === noticeId);
        if (noticeIndex === -1) return;

        const notice = this.notices[noticeIndex];
        
        // Check permissions
        const canDelete = notice.author === this.currentUser.username || 
                         ['Director', 'Station Manager'].includes(this.currentUser.role);
        
        if (!canDelete) {
            this.showNotification('You do not have permission to delete this notice.', 'error');
            return;
        }

        this.notices.splice(noticeIndex, 1);
        this.saveNotices();
        this.renderNotices();
        this.showNotification('Notice deleted successfully.', 'success');
    }

    isValidNotice(text) {
        return text && text.length > 0 && text.length <= 1000;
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

    loadNotices() {
        try {
            const notices = localStorage.getItem('monFM_notices');
            const loadedNotices = notices ? JSON.parse(notices) : [];
            
            // Add sample notices if empty
            if (loadedNotices.length === 0) {
                return this.createSampleNotices();
            }
            
            return loadedNotices;
        } catch (error) {
            console.error('Failed to load notices:', error);
            return this.createSampleNotices();
        }
    }

    createSampleNotices() {
        const sampleNotices = [
            {
                id: Date.now() - 86400000,
                author: 'Station Manager',
                role: 'Management',
                text: '🔥 URGENT: Monthly staff meeting scheduled for tomorrow at 2:00 PM in the main conference room. All departments must attend. Agenda will include quarterly review, new programming schedule, and equipment updates.',
                timestamp: new Date(Date.now() - 86400000).toISOString(),
                priority: 'high',
                category: 'meeting',
                views: 25,
                acknowledged: ['Morning DJ', 'News Director']
            },
            {
                id: Date.now() - 172800000,
                author: 'Technical Team',
                role: 'Technical',
                text: 'Scheduled maintenance on the main transmitter will occur this Saturday from 6:00 AM to 8:00 AM. Backup systems will be active during this time. Please coordinate with the technical team for any special requirements.',
                timestamp: new Date(Date.now() - 172800000).toISOString(),
                priority: 'normal',
                category: 'technical',
                views: 18,
                acknowledged: ['Station Manager', 'Sound Engineer']
            },
            {
                id: Date.now() - 259200000,
                author: 'Program Director',
                role: 'Programming',
                text: 'New community outreach program launching next week! We\'ll be featuring local artists and community leaders. Please review the updated programming schedule and prepare accordingly.',
                timestamp: new Date(Date.now() - 259200000).toISOString(),
                priority: 'normal',
                category: 'event',
                views: 32,
                acknowledged: ['Morning DJ', 'Marketing Head', 'News Director']
            }
        ];
        
        // Save sample notices
        try {
            localStorage.setItem('monFM_notices', JSON.stringify(sampleNotices));
        } catch (error) {
            console.error('Failed to save sample notices:', error);
        }
        
        return sampleNotices;
    }

    saveNotices() {
        try {
            localStorage.setItem('monFM_notices', JSON.stringify(this.notices));
        } catch (error) {
            console.error('Failed to save notices:', error);
        }
    }

    formatTime(ts) {
        const d = new Date(ts);
        const now = new Date();
        const diff = now - d;
        
        // Less than 1 hour ago
        if (diff < 60 * 60 * 1000) {
            const minutes = Math.floor(diff / (60 * 1000));
            return minutes <= 0 ? 'Just now' : `${minutes}m ago`;
        }
        
        // Less than 24 hours ago
        if (diff < 24 * 60 * 60 * 1000) {
            const hours = Math.floor(diff / (60 * 60 * 1000));
            return `${hours}h ago`;
        }
        
        // Less than 7 days ago
        if (diff < 7 * 24 * 60 * 60 * 1000) {
            const days = Math.floor(diff / (24 * 60 * 60 * 1000));
            return `${days}d ago`;
        }
        
        // More than a week ago
        return d.toLocaleDateString();
    }

    sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML.replace(/\n/g, '<br>');
    }
}

// Initialize notice board when document is ready
document.addEventListener('DOMContentLoaded', () => {
    window.noticeBoard = new NoticeBoardManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NoticeBoardManager;
}