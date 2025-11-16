// Settings page functionality
let currentUser = null;

firebase.auth().onAuthStateChanged((user) => {
    if (!user) {
        window.location.href = '/login';
        return;
    }
    
    currentUser = user;
    loadSettings();
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
    e.preventDefault();
    await firebase.auth().signOut();
    window.location.href = '/login';
});

// Load saved settings
function loadSettings() {
    const voiceResponses = localStorage.getItem('voiceResponses') !== 'false';
    const cameraDetection = localStorage.getItem('cameraDetection') !== 'false';
    const saveChatHistory = localStorage.getItem('saveChatHistory') !== 'false';
    const dailyReminders = localStorage.getItem('dailyReminders') === 'true';
    
    document.getElementById('voiceResponses').checked = voiceResponses;
    document.getElementById('cameraDetection').checked = cameraDetection;
    document.getElementById('saveChatHistory').checked = saveChatHistory;
    document.getElementById('dailyReminders').checked = dailyReminders;
}

// Save settings when toggles change
document.getElementById('voiceResponses')?.addEventListener('change', (e) => {
    localStorage.setItem('voiceResponses', e.target.checked);
    showMessage('Voice responses ' + (e.target.checked ? 'enabled' : 'disabled'));
});

document.getElementById('cameraDetection')?.addEventListener('change', (e) => {
    localStorage.setItem('cameraDetection', e.target.checked);
    showMessage('Camera detection ' + (e.target.checked ? 'enabled' : 'disabled'));
});

document.getElementById('saveChatHistory')?.addEventListener('change', (e) => {
    localStorage.setItem('saveChatHistory', e.target.checked);
    showMessage('Chat history ' + (e.target.checked ? 'will be saved' : 'will not be saved'));
});

document.getElementById('dailyReminders')?.addEventListener('change', (e) => {
    localStorage.setItem('dailyReminders', e.target.checked);
    showMessage('Daily reminders ' + (e.target.checked ? 'enabled' : 'disabled'));
});

// Export data
document.getElementById('exportDataBtn')?.addEventListener('click', async () => {
    try {
        showMessage('Exporting your data...');
        
        const [chatsRes, emotionsRes] = await Promise.all([
            fetch(`/api/chats/${currentUser.uid}`),
            fetch(`/api/emotions/${currentUser.uid}`)
        ]);
        
        const chats = await chatsRes.json();
        const emotions = await emotionsRes.json();
        
        const exportData = {
            user: {
                email: currentUser.email,
                displayName: currentUser.displayName,
                createdAt: currentUser.metadata.creationTime
            },
            chats: chats.chats || [],
            emotions: emotions.emotions || [],
            exportedAt: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `emotion-coach-data-${Date.now()}.json`;
        a.click();
        
        showMessage('Data exported successfully!', 'success');
    } catch (error) {
        console.error('Export error:', error);
        showMessage('Error exporting data', 'error');
    }
});

// Delete account
document.getElementById('deleteAccountBtn')?.addEventListener('click', async () => {
    const confirmed = confirm('Are you sure you want to delete your account? This action cannot be undone!');
    
    if (!confirmed) return;
    
    const doubleConfirm = confirm('This will permanently delete all your data. Are you absolutely sure?');
    
    if (!doubleConfirm) return;
    
    try {
        showMessage('Deleting account...');
        
        // Delete user data from backend
        // Note: You should implement backend endpoints for this
        
        // Delete Firebase account
        await currentUser.delete();
        
        showMessage('Account deleted successfully', 'success');
        
        setTimeout(() => {
            window.location.href = '/';
        }, 2000);
        
    } catch (error) {
        console.error('Delete account error:', error);
        
        if (error.code === 'auth/requires-recent-login') {
            showMessage('Please log in again before deleting your account', 'error');
            setTimeout(() => {
                firebase.auth().signOut();
                window.location.href = '/login';
            }, 2000);
        } else {
            showMessage('Error deleting account', 'error');
        }
    }
});

// Show message
function showMessage(text, type = 'info') {
    const message = document.getElementById('message');
    message.textContent = text;
    message.style.display = 'block';
    
    message.className = 'message';
    if (type === 'success') {
        message.style.background = 'rgba(16, 185, 129, 0.2)';
        message.style.border = '1px solid #10b981';
        message.style.color = '#6ee7b7';
    } else if (type === 'error') {
        message.style.background = 'rgba(239, 68, 68, 0.2)';
        message.style.border = '1px solid #ef4444';
        message.style.color = '#fca5a5';
    } else {
        message.style.background = 'rgba(99, 102, 241, 0.2)';
        message.style.border = '1px solid #6366f1';
        message.style.color = '#a5b4fc';
    }
    
    setTimeout(() => {
        message.style.display = 'none';
    }, 3000);
}

// Add CSS for message
const style = document.createElement('style');
style.textContent = `
    .message {
        padding: 1rem;
        border-radius: 10px;
        margin-top: 1rem;
        text-align: center;
    }
`;
document.head.appendChild(style);
