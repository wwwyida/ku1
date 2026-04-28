const STORAGE_KEY = 'gan shen me ne_data';
const HISTORY_KEY = 'gan shen me ne_history';

let users = [];
let history = [];
let selfUserId = null;

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            users = JSON.parse(saved);
        } else {
            users = [
                { id: '1', username: '小明', status: '正在写代码', lastUpdate: Date.now() },
                { id: '2', username: '小红', status: '在喝咖啡', lastUpdate: Date.now() - 10000 },
                { id: '3', username: '大壮', status: '准备去吃饭', lastUpdate: Date.now() - 30000 },
            ];
        }
        
        const savedHistory = localStorage.getItem(HISTORY_KEY);
        if (savedHistory) {
            history = JSON.parse(savedHistory);
        }
        
        const selfId = localStorage.getItem('selfUserId');
        if (selfId) {
            selfUserId = selfId;
        } else {
            selfUserId = generateId();
            localStorage.setItem('selfUserId', selfUserId);
        }
    } catch (e) {
        console.error('加载数据失败:', e);
        users = [];
        history = [];
    }
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
        console.error('保存数据失败:', e);
    }
}

function formatTime(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) {
        return '刚刚';
    } else if (diff < 3600000) {
        return `${Math.floor(diff / 60000)}分钟前`;
    } else if (diff < 86400000) {
        return `${Math.floor(diff / 3600000)}小时前`;
    } else {
        const date = new Date(timestamp);
        return `${date.getMonth() + 1}/${date.getDate()}`;
    }
}

function updateCharCount() {
    const statusInput = document.getElementById('selfStatus');
    const charCount = document.getElementById('charCount');
    charCount.textContent = `${statusInput.value.length}/50`;
}

function renderUsers() {
    const usersList = document.getElementById('usersList');
    const onlineCount = document.getElementById('onlineCount');
    
    const otherUsers = users.filter(u => u.id !== selfUserId);
    
    if (otherUsers.length === 0) {
        usersList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🌍</span>
                <p>还没有其他用户</p>
                <p class="empty-hint">保存你的状态后，其他人就能看到你啦</p>
            </div>
        `;
        onlineCount.textContent = '0';
        return;
    }
    
    const sortedUsers = [...otherUsers].sort((a, b) => b.lastUpdate - a.lastUpdate);
    
    usersList.innerHTML = sortedUsers.map(user => `
        <div class="friend-card">
            <div class="friend-avatar">👤</div>
            <div class="friend-info">
                <div class="friend-name">${escapeHtml(user.username)}</div>
                <div class="friend-status">${escapeHtml(user.status)}</div>
            </div>
            <div class="friend-time">${formatTime(user.lastUpdate)}</div>
        </div>
    `).join('');
    
    onlineCount.textContent = otherUsers.length.toString();
}

function renderHistory() {
    const historyList = document.getElementById('historyList');
    
    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📝</span>
                <p>暂无历史记录</p>
            </div>
        `;
        return;
    }
    
    const sortedHistory = [...history].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
    
    historyList.innerHTML = sortedHistory.map(item => `
        <div class="history-item">
            <div class="history-avatar">👤</div>
            <div class="history-content">
                <div class="history-name">${escapeHtml(item.username)}</div>
                <div class="history-status">${escapeHtml(item.status)}</div>
            </div>
            <div class="history-time">${formatTime(item.timestamp)}</div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function saveStatus() {
    const username = document.getElementById('selfUsername').value.trim();
    const status = document.getElementById('selfStatus').value.trim();
    
    if (!username) {
        alert('请输入用户名');
        return;
    }
    if (!status) {
        alert('请输入状态');
        return;
    }
    
    const existingIndex = users.findIndex(u => u.id === selfUserId);
    
    if (existingIndex >= 0) {
        const oldStatus = users[existingIndex].status;
        if (oldStatus !== status) {
            history.push({
                id: generateId(),
                userId: selfUserId,
                username: username,
                status: status,
                timestamp: Date.now()
            });
            if (history.length > 50) {
                history = history.slice(-50);
            }
        }
        
        users[existingIndex] = {
            id: selfUserId,
            username: username,
            status: status,
            lastUpdate: Date.now()
        };
    } else {
        users.push({
            id: selfUserId,
            username: username,
            status: status,
            lastUpdate: Date.now()
        });
        
        history.push({
            id: generateId(),
            userId: selfUserId,
            username: username,
            status: status,
            timestamp: Date.now()
        });
    }
    
    saveData();
    renderUsers();
    renderHistory();
    
    alert('状态已保存！');
}

function simulateOtherUsers() {
    const statuses = [
        '正在开会',
        '喝咖啡中',
        '写代码呢',
        '休息一下',
        '浏览网页',
        '回复邮件',
        '思考人生',
        '看文档',
        '整理资料',
        '准备下班'
    ];
    
    const names = ['小明', '小红', '大壮', '小美', '阿强', '小丽'];
    
    users.forEach(user => {
        if (user.id !== selfUserId && Math.random() > 0.7) {
            const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
            if (user.status !== newStatus) {
                history.push({
                    id: generateId(),
                    userId: user.id,
                    username: user.username,
                    status: newStatus,
                    timestamp: Date.now()
                });
                if (history.length > 50) {
                    history = history.slice(-50);
                }
            }
            user.status = newStatus;
            user.lastUpdate = Date.now();
        }
    });
    
    saveData();
    renderUsers();
    renderHistory();
}

function init() {
    loadData();
    
    const selfUser = users.find(u => u.id === selfUserId);
    if (selfUser) {
        document.getElementById('selfUsername').value = selfUser.username;
        document.getElementById('selfStatus').value = selfUser.status;
    }
    
    updateCharCount();
    
    renderUsers();
    renderHistory();
    
    document.getElementById('saveBtn').addEventListener('click', saveStatus);
    document.getElementById('selfStatus').addEventListener('input', updateCharCount);
    
    setInterval(simulateOtherUsers, 15000);
}

document.addEventListener('DOMContentLoaded', init);