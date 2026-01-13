// 心情日记应用

const STORAGE_KEY = 'mood_diary_entries';

// DOM 元素
const moodButtons = document.querySelectorAll('.mood-btn');
const noteInput = document.getElementById('note-input');
const saveBtn = document.getElementById('save-btn');
const historyList = document.getElementById('history-list');

// 当前选中的心情
let selectedMood = null;
let selectedMoodLabel = null;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    setupEventListeners();
});

// 设置事件监听器
function setupEventListeners() {
    // 心情选择
    moodButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // 移除其他按钮的选中状态
            moodButtons.forEach(b => b.classList.remove('selected'));
            // 添加当前按钮的选中状态
            btn.classList.add('selected');
            // 保存选中的心情
            selectedMood = btn.dataset.mood;
            selectedMoodLabel = btn.dataset.label;
            // 启用保存按钮
            saveBtn.disabled = false;
        });
    });

    // 保存按钮
    saveBtn.addEventListener('click', saveEntry);
}

// 保存记录
function saveEntry() {
    if (!selectedMood) return;

    const entry = {
        id: Date.now(),
        mood: selectedMood,
        moodLabel: selectedMoodLabel,
        note: noteInput.value.trim(),
        date: new Date().toISOString()
    };

    // 获取现有记录
    const entries = getEntries();
    // 将新记录添加到开头
    entries.unshift(entry);
    // 保存到 localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));

    // 重置表单
    resetForm();
    // 重新加载历史记录
    loadHistory();
}

// 获取所有记录
function getEntries() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// 删除记录
function deleteEntry(id) {
    const entries = getEntries().filter(entry => entry.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    loadHistory();
}

// 重置表单
function resetForm() {
    moodButtons.forEach(btn => btn.classList.remove('selected'));
    noteInput.value = '';
    selectedMood = null;
    selectedMoodLabel = null;
    saveBtn.disabled = true;
}

// 加载历史记录
function loadHistory() {
    const entries = getEntries();

    if (entries.length === 0) {
        historyList.innerHTML = '<div class="empty-state">还没有记录，开始记录你的心情吧！</div>';
        return;
    }

    historyList.innerHTML = entries.map(entry => `
        <div class="history-item" data-id="${entry.id}">
            <div class="mood-icon">${entry.mood}</div>
            <div class="content">
                <div class="meta">
                    <span class="mood-label">${entry.moodLabel}</span>
                    <span class="date">${formatDate(entry.date)}</span>
                </div>
                ${entry.note ? `<div class="note">${escapeHtml(entry.note)}</div>` : ''}
            </div>
            <button class="delete-btn" onclick="deleteEntry(${entry.id})" title="删除">×</button>
        </div>
    `).join('');
}

// 格式化日期
function formatDate(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const entryDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const diffDays = Math.floor((today - entryDate) / (1000 * 60 * 60 * 24));

    const timeStr = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    if (diffDays === 0) {
        return `今天 ${timeStr}`;
    } else if (diffDays === 1) {
        return `昨天 ${timeStr}`;
    } else {
        return date.toLocaleDateString('zh-CN', {
            month: 'long',
            day: 'numeric'
        }) + ' ' + timeStr;
    }
}

// HTML 转义，防止 XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
