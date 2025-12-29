// UniMate - Main Script
// Pure Vanilla JavaScript

// --- Global State ---
const defaultState = {
    plan: [],
    tasks: [],
    exams: [],
    theme: 'dark'
};

let appState = { ...defaultState };

// --- DOM Elements ---
const themeToggleBtn = document.getElementById('themeToggle');
const body = document.body;
const planForm = document.getElementById('planForm');
const planOutput = document.getElementById('planOutput');
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const examForm = document.getElementById('examForm');
const examsList = document.getElementById('examsList');
const sunIcon = document.querySelector('.sun-icon');
const moonIcon = document.querySelector('.moon-icon');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    applyTheme();
    renderAll();
    setupAnimations();
    setupAccordion();
    updateStats();
    
    // Check nearest exam timer
    setInterval(updateCountdown, 60000); // Update every minute
    updateCountdown();
});

// --- LocalStorage ---
function loadData() {
    const data = localStorage.getItem('unimateData');
    if (data) {
        appState = JSON.parse(data);
    }
}

function saveData() {
    localStorage.setItem('unimateData', JSON.stringify(appState));
    updateStats();
}

// --- Theme Management ---
themeToggleBtn.addEventListener('click', () => {
    appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveData();
});

function applyTheme() {
    body.setAttribute('data-theme', appState.theme);
    if (appState.theme === 'light') {
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    } else {
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    }
}

// --- Mobile Menu ---
menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// --- Study Plan ---
planForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = document.getElementById('planSubject').value;
    const chapters = parseInt(document.getElementById('planChapters').value);
    const days = parseInt(document.getElementById('planDays').value);

    if (days <= 0) return alert('يجب أن يكون عدد الأيام 1 على الأقل');

    // Simple Distribution Logic
    const perDay = Math.ceil(chapters / days);
    const planId = Date.now();
    
    const newPlan = {
        id: planId,
        subject,
        chapters,
        days,
        perDay
    };

    appState.plan.push(newPlan);
    saveData();
    renderPlan();
    planForm.reset();
});

function deletePlan(id) {
    appState.plan = appState.plan.filter(p => p.id !== id);
    saveData();
    renderPlan();
}

function renderPlan() {
    if (appState.plan.length === 0) {
        planOutput.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-muted);">لا توجد خطة حالية.</div>';
        return;
    }

    planOutput.innerHTML = appState.plan.map(p => `
        <div class="plan-item">
            <div>
                <strong>${p.subject}</strong>
                <div style="font-size: 0.85rem; color: var(--text-muted);">
                    ${p.chapters} دروس على ${p.days} أيام = ${p.perDay} درس/يوم
                </div>
            </div>
            <button class="btn btn-sm btn-danger" onclick="deletePlan(${p.id})">حذف 🗑️</button>
        </div>
    `).join('');
}

// --- Task Management ---
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('taskTitle').value;
    const type = document.getElementById('taskType').value;
    const priority = document.getElementById('taskPriority').value;
    const date = document.getElementById('taskDate').value;

    const newTask = {
        id: Date.now(),
        title,
        type,
        priority,
        date,
        completed: false
    };

    appState.tasks.push(newTask);
    saveData();
    renderTasks();
    taskForm.reset();
});

function toggleTask(id) {
    const task = appState.tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveData();
        renderTasks(); // Re-render to update classes
    }
}

function deleteTask(id) {
    appState.tasks = appState.tasks.filter(t => t.id !== id);
    saveData();
    renderTasks();
}

let currentFilter = 'all';
let currentSearch = '';

function filterTasks(filterType) {
    currentFilter = filterType;
    renderTasks();
}

function searchTasks(query) {
    currentSearch = query.toLowerCase();
    renderTasks();
}

function renderTasks() {
    let tasks = appState.tasks;

    if (currentFilter === 'active') tasks = tasks.filter(t => !t.completed);
    if (currentFilter === 'completed') tasks = tasks.filter(t => t.completed);
    
    if (currentSearch) tasks = tasks.filter(t => t.title.toLowerCase().includes(currentSearch));

    // Sort: Non-completed first, then by priority (High > Medium > Low)
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    tasks.sort((a, b) => {
        if (a.completed === b.completed) {
            return priorityWeight[b.priority] - priorityWeight[a.priority];
        }
        return a.completed ? 1 : -1;
    });

    if (tasks.length === 0) {
        taskList.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-muted);">لا توجد مهام مطابقة.</div>';
        return;
    }

    taskList.innerHTML = tasks.map(t => `
        <div class="task-card ${t.completed ? 'completed' : ''}">
            <div style="display: flex; align-items: center; gap: 10px;">
                <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleTask(${t.id})" style="width: 20px; height: 20px; cursor: pointer;">
                <div>
                    <div style="font-weight: bold;">${t.title}</div>
                    <div style="font-size: 0.85rem; color: var(--text-muted);">
                        ${t.type} | ${t.date}
                    </div>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px;">
                <span class="priority-badge priority-${t.priority}">
                    ${t.priority === 'high' ? 'عالية' : t.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                </span>
                <button class="btn btn-sm btn-danger" onclick="deleteTask(${t.id})">✕</button>
            </div>
        </div>
    `).join('');
}

// --- Exams Management ---
examForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = document.getElementById('examSubject').value;
    const date = document.getElementById('examDate').value;
    const time = document.getElementById('examTime').value;

    appState.exams.push({
        id: Date.now(),
        subject,
        date,
        time
    });

    saveData();
    renderExams();
    updateCountdown();
    examForm.reset();
});

function deleteExam(id) {
    appState.exams = appState.exams.filter(e => e.id !== id);
    saveData();
    renderExams();
    updateCountdown();
}

function renderExams() {
    examsList.innerHTML = appState.exams.map(e => `
        <div class="card" style="position: relative;">
            <button onclick="deleteExam(${e.id})" style="position: absolute; top: 10px; left: 10px; background:transparent; border:none; color:var(--danger); cursor:pointer; font-size: 1.2rem;">✕</button>
            <h3 style="margin-bottom: 10px;">${e.subject}</h3>
            <p>📅 ${e.date}</p>
            <p>⏰ ${e.time}</p>
        </div>
    `).join('');
}

function updateCountdown() {
    const nearestBox = document.getElementById('nearestExamBox');
    const now = new Date();
    
    // Find upcoming exams
    const upcoming = appState.exams
        .map(e => ({...e, dateTime: new Date(e.date + 'T' + e.time)}))
        .filter(e => e.dateTime > now)
        .sort((a, b) => a.dateTime - b.dateTime);

    if (upcoming.length > 0) {
        nearestBox.classList.remove('hidden');
        const next = upcoming[0];
        document.getElementById('nearestExamSubject').textContent = next.subject;
        
        const diff = next.dateTime - now;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        document.getElementById('countdownTimer').textContent = days;
    } else {
        nearestBox.classList.add('hidden');
    }
}

// --- Templates ---
const templates = {
    report: `عنوان التقرير: [اكتب العنوان]\nإعداد الطالب: [اسمك]\nالمادة: [المادة]\n\nالمقدمة:\n[مقدمة مختصرة عن الموضوع]\n\nالمحتوى:\n1. النقطة الأولى\n2. النقطة الثانية\n\nالخاتمة:\n[ملخص التقرير]\n`,
    proposal: `عنوان البحث: [عنوان مقترح]\n\nمشكلة البحث:\n[ما هي المشكلة التي يعالجها البحث؟]\n\nأهداف البحث:\n- هدف 1\n- هدف 2\n\nمنهجية البحث:\n[وصفي / تحليلي / تجريبي]`,
    references: `الاسم الأخير، الحرف الأول. (السنة). عنوان الكتاب (الطبعة). دار النشر.\n`,
    cover: `جامعة: [اسم الجامعة]\nكلية: [اسم الكلية]\n\nعنوان البحث/التقرير\n\nتاريخ التسليم: 2025/--/--\n`
};

function copyTemplate(type) {
    if (templates[type]) {
        navigator.clipboard.writeText(templates[type]).then(() => {
            alert('تم نسخ القالب للحافظة! ✅');
        });
    }
}

// --- Mini Tools ---
function calculateGPA() {
    // Simple Logic for demo
    // Assuming 4.0 or 5.0 scale, this is just a weighted average demo
    const hours = parseFloat(document.getElementById('gpaHours').value) || 0;
    const points = parseFloat(document.getElementById('gpaPoints').value) || 0;
    const currentCredits = parseFloat(document.getElementById('gpaCurrentCredits').value) || 0;
    const currentPoints = parseFloat(document.getElementById('gpaCurrentPoints').value) || 0;

    const totalHours = hours + currentCredits;
    const totalPoints = points + currentPoints;

    if (totalHours > 0) {
        const gpa = (totalPoints / totalHours).toFixed(2);
        document.getElementById('gpaResult').innerText = `المعدل التراكمي: ${gpa}`;
    } else {
        document.getElementById('gpaResult').innerText = "البيانات غير كافية";
    }
}

let pomodoroInterval;
let timeLeft = 25 * 60;
let isRunning = false;

function updateTimerDisplay() {
    const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const s = (timeLeft % 60).toString().padStart(2, '0');
    document.getElementById('pomodoroTimer').innerText = `${m}:${s}`;
}

function startPomodoro() {
    if (isRunning) return;
    isRunning = true;
    pomodoroInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(pomodoroInterval);
            isRunning = false;
            alert('انتهى الوقت! خذ قسطًا من الراحة. ☕');
        }
    }, 1000);
}

function pausePomodoro() {
    clearInterval(pomodoroInterval);
    isRunning = false;
}

function resetPomodoro() {
    pausePomodoro();
    timeLeft = 25 * 60;
    updateTimerDisplay();
}

function cleanText() {
    const input = document.getElementById('textToolInput');
    input.value = input.value.replace(/\s+/g, ' ').trim();
}

function textToUpper() {
    const input = document.getElementById('textToolInput');
    input.value = input.value.toUpperCase();
}

function textToLower() {
    const input = document.getElementById('textToolInput');
    input.value = input.value.toLowerCase();
}

// --- Import/Export ---
document.getElementById('exportBtn').addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "unimate_backup.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
});

document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            if (data.plan && data.tasks) {
                appState = data;
                saveData();
                applyTheme();
                renderAll();
                alert('تم استيراد البيانات بنجاح! ✅');
            } else {
                throw new Error('Invalid format');
            }
        } catch (err) {
            alert('خطأ في ملف البيانات ❌');
        }
    };
    reader.readAsText(file);
});

// --- UI Helpers ---
function renderAll() {
    renderPlan();
    renderTasks();
    renderExams();
    updateCountdown();
}

function updateStats() {
    const completedTasks = appState.tasks.filter(t => t.completed).length;
    // Example logic for hours (mock) or sum of something if we tracked hours
    const hours = appState.plan.reduce((acc, curr) => acc + (curr.chapters * 1), 0); // Mock: 1 hour per chapter
    
    document.getElementById('stats-tasks').innerText = completedTasks;
    document.getElementById('stats-hours').innerText = hours;
}

function setupAccordion() {
    const acc = document.getElementsByClassName("accordion-header");
    for (let i = 0; i < acc.length; i++) {
        acc[i].addEventListener("click", function() {
            this.parentElement.classList.toggle("active");
            const icon = this.querySelector('span');
            icon.innerText = this.parentElement.classList.contains("active") ? "-" : "+";
        });
    }
}

function setupAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in-section').forEach(section => {
        observer.observe(section);
    });
}
