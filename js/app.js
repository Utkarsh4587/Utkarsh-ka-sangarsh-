// Study Record Management System
// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all modules
    initNavigation();
    initDashboard();
    initStudyRecords();
    initTimetable();
    initNotes();
    initGoals();
    initStatistics();
    initFAB();
    initModal();
    
    // Load data from localStorage
    loadAllData();
    
    // Set current date for date inputs
    setCurrentDate();
});

// Data structure for storing all records
let appData = {
    studyRecords: [],
    timetable: [],
    notes: [],
    goals: [],
    settings: {
        theme: 'dark',
        notifications: true
    }
};

// Navigation functionality
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    // Handle navigation clicks
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const targetId = this.getAttribute('href').substring(1);
            document.getElementById(targetId).classList.add('active');
            
            // Close mobile menu if open
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }
            
            // Update dashboard if navigating to it
            if (targetId === 'dashboard') {
                updateDashboard();
            }
            
            // Update statistics if navigating to it
            if (targetId === 'statistics') {
                updateCharts();
            }
        });
    });
    
    // Mobile menu toggle
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
}

// Dashboard functionality
function initDashboard() {
    const quickAddForm = document.getElementById('quickAddForm');
    
    if (quickAddForm) {
        quickAddForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const subject = document.getElementById('quickSubject').value;
            const duration = parseInt(document.getElementById('quickDuration').value);
            
            // Create a study record
            const now = new Date();
            const startTime = new Date(now.getTime() - duration * 60000);
            
            const record = {
                id: generateId(),
                subject: subject,
                topic: 'Quick Session',
                date: formatDate(now),
                startTime: formatTime(startTime),
                endTime: formatTime(now),
                duration: duration,
                type: 'practice',
                description: `Quick ${duration} minute study session`,
                timestamp: now.toISOString()
            };
            
            // Add to records
            appData.studyRecords.push(record);
            saveData('studyRecords', appData.studyRecords);
            
            // Reset form
            this.reset();
            
            // Show success message
            showToast(`Added ${duration} minute study session for ${subject}`, 'success');
            
            // Update dashboard
            updateDashboard();
            updateRecentSessions();
        });
    }
}

// Study Records functionality
function initStudyRecords() {
    const form = document.getElementById('studyRecordForm');
    const filterSubject = document.getElementById('filterSubject');
    const filterType = document.getElementById('filterType');
    const filterDate = document.getElementById('filterDate');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const record = {
                id: generateId(),
                subject: formData.get('subject'),
                topic: formData.get('topic'),
                date: formData.get('date'),
                startTime: formData.get('startTime'),
                endTime: formData.get('endTime'),
                type: formData.get('studyType'),
                description: formData.get('description'),
                duration: calculateDuration(formData.get('startTime'), formData.get('endTime')),
                timestamp: new Date().toISOString()
            };
            
            // Add to records
            appData.studyRecords.push(record);
            saveData('studyRecords', appData.studyRecords);
            
            // Reset form
            this.reset();
            setCurrentDate();
            
            // Update displays
            displayStudyRecords();
            updateSubjectFilter();
            showToast('Study record added successfully!', 'success');
        });
    }
    
    // Filter functionality
    if (filterSubject) {
        filterSubject.addEventListener('change', displayStudyRecords);
    }
    if (filterType) {
        filterType.addEventListener('change', displayStudyRecords);
    }
    if (filterDate) {
        filterDate.addEventListener('change', displayStudyRecords);
    }
}

// Timetable functionality
function initTimetable() {
    const form = document.getElementById('timetableForm');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const entry = {
                id: generateId(),
                day: document.getElementById('ttDay').value,
                subject: document.getElementById('ttSubject').value,
                startTime: document.getElementById('ttStartTime').value,
                endTime: document.getElementById('ttEndTime').value,
                room: document.getElementById('ttRoom').value,
                timestamp: new Date().toISOString()
            };
            
            // Add to timetable
            appData.timetable.push(entry);
            saveData('timetable', appData.timetable);
            
            // Reset form
            this.reset();
            
            // Update display
            displayTimetable();
            showToast('Timetable entry added!', 'success');
        });
    }
}

// Notes functionality
function initNotes() {
    const form = document.getElementById('notesForm');
    const searchInput = document.getElementById('searchNotes');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const note = {
                id: generateId(),
                title: document.getElementById('noteTitle').value,
                subject: document.getElementById('noteSubject').value,
                category: document.getElementById('noteCategory').value,
                content: document.getElementById('noteContent').value,
                tags: document.getElementById('noteTags').value.split(',').map(tag => tag.trim()).filter(tag => tag),
                timestamp: new Date().toISOString(),
                lastModified: new Date().toISOString()
            };
            
            // Add to notes
            appData.notes.push(note);
            saveData('notes', appData.notes);
            
            // Reset form
            this.reset();
            
            // Update display
            displayNotes();
            showToast('Note saved successfully!', 'success');
        });
    }
    
    // Search functionality
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            displayNotes(this.value);
        });
    }
}

// Goals functionality
function initGoals() {
    const form = document.getElementById('goalsForm');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const goal = {
                id: generateId(),
                title: document.getElementById('goalTitle').value,
                category: document.getElementById('goalCategory').value,
                target: document.getElementById('goalTarget').value,
                deadline: document.getElementById('goalDeadline').value,
                progress: 0,
                completed: false,
                timestamp: new Date().toISOString()
            };
            
            // Add to goals
            appData.goals.push(goal);
            saveData('goals', appData.goals);
            
            // Reset form
            this.reset();
            
            // Update display
            displayGoals();
            showToast('Goal set successfully!', 'success');
        });
    }
}

// Statistics functionality
function initStatistics() {
    // Charts will be initialized when the statistics section is viewed
}

// Floating Action Button functionality
function initFAB() {
    const fabMain = document.getElementById('fabMain');
    const fabContainer = document.querySelector('.fab-container');
    const fabItems = document.querySelectorAll('.fab-item');
    
    if (fabMain) {
        fabMain.addEventListener('click', function() {
            fabContainer.classList.toggle('active');
        });
    }
    
    fabItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            fabContainer.classList.remove('active');
            
            // Handle different FAB actions
            switch(index) {
                case 0: // Quick study session
                    document.querySelector('.nav-link[href="#dashboard"]').click();
                    document.getElementById('quickSubject').focus();
                    break;
                case 1: // Add note
                    document.querySelector('.nav-link[href="#notes"]').click();
                    document.getElementById('noteTitle').focus();
                    break;
                case 2: // Set goal
                    document.querySelector('.nav-link[href="#goals"]').click();
                    document.getElementById('goalTitle').focus();
                    break;
            }
        });
    });
}

// Modal functionality
function initModal() {
    const modal = document.getElementById('modal');
    const modalClose = document.querySelector('.modal-close');
    
    if (modalClose) {
        modalClose.addEventListener('click', function() {
            modal.classList.remove('show');
        });
    }
    
    // Close modal when clicking outside
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('show');
            }
        });
    }
}

// Display functions
function displayStudyRecords() {
    const container = document.getElementById('studyRecordsList');
    if (!container) return;
    
    // Get filter values
    const filterSubject = document.getElementById('filterSubject').value;
    const filterType = document.getElementById('filterType').value;
    const filterDate = document.getElementById('filterDate').value;
    
    // Filter records
    let filteredRecords = appData.studyRecords.filter(record => {
        if (filterSubject && record.subject !== filterSubject) return false;
        if (filterType && record.type !== filterType) return false;
        if (filterDate && record.date !== filterDate) return false;
        return true;
    });
    
    // Sort by date and time (newest first)
    filteredRecords.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Display records
    if (filteredRecords.length === 0) {
        container.innerHTML = '<p class="no-data">No study records found</p>';
        return;
    }
    
    container.innerHTML = filteredRecords.map(record => `
        <div class="record-item">
            <div class="record-header">
                <span class="record-subject">${record.subject}</span>
                <span class="record-date">${formatDisplayDate(record.date)}</span>
            </div>
            <div class="record-topic">${record.topic}</div>
            <div class="record-details">
                <span class="record-detail"><i class="fas fa-clock"></i> ${record.startTime} - ${record.endTime}</span>
                <span class="record-detail"><i class="fas fa-hourglass-half"></i> ${record.duration} min</span>
                <span class="record-detail"><i class="fas fa-tag"></i> ${record.type}</span>
            </div>
            ${record.description ? `<div class="record-description">${record.description}</div>` : ''}
            <div class="record-actions">
                <button class="btn btn-sm btn-secondary" onclick="editRecord('${record.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteRecord('${record.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function displayTimetable() {
    const container = document.getElementById('weeklyTimetable');
    if (!container) return;
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const timeSlots = generateTimeSlots();
    
    // Create timetable grid
    let html = '<div class="timetable-cell timetable-header">Time</div>';
    
    // Add day headers
    days.forEach(day => {
        html += `<div class="timetable-cell timetable-header">${day}</div>`;
    });
    
    // Add time slots and entries
    timeSlots.forEach(slot => {
        html += `<div class="timetable-cell timetable-time">${slot}</div>`;
        
        days.forEach(day => {
            const entries = appData.timetable.filter(entry => 
                entry.day === day && 
                isTimeInSlot(entry.startTime, slot)
            );
            
            html += '<div class="timetable-cell">';
            entries.forEach(entry => {
                html += `
                    <div class="timetable-entry">
                        <div>${entry.subject}</div>
                        <small>${entry.startTime} - ${entry.endTime}</small>
                        ${entry.room ? `<small>${entry.room}</small>` : ''}
                    </div>
                `;
            });
            html += '</div>';
        });
    });
    
    container.innerHTML = html;
}

function displayNotes(searchTerm = '') {
    const container = document.getElementById('notesList');
    if (!container) return;
    
    // Filter notes based on search term
    let filteredNotes = appData.notes;
    if (searchTerm) {
        searchTerm = searchTerm.toLowerCase();
        filteredNotes = appData.notes.filter(note => 
            note.title.toLowerCase().includes(searchTerm) ||
            note.content.toLowerCase().includes(searchTerm) ||
            note.subject.toLowerCase().includes(searchTerm) ||
            note.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }
    
    // Sort by last modified (newest first)
    filteredNotes.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified));
    
    // Display notes
    if (filteredNotes.length === 0) {
        container.innerHTML = '<p class="no-data">No notes found</p>';
        return;
    }
    
    container.innerHTML = filteredNotes.map(note => `
        <div class="note-card" onclick="viewNote('${note.id}')">
            <div class="note-title">${note.title}</div>
            <div class="note-meta">
                <span>${note.subject}</span>
                <span>${note.category}</span>
            </div>
            <div class="note-content-preview">${note.content.substring(0, 150)}${note.content.length > 150 ? '...' : ''}</div>
            <div class="note-tags">
                ${note.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        </div>
    `).join('');
}

function displayGoals() {
    const container = document.getElementById('goalsList');
    if (!container) return;
    
    // Sort goals by deadline
    const sortedGoals = [...appData.goals].sort((a, b) => 
        new Date(a.deadline) - new Date(b.deadline)
    );
    
    // Separate active and completed goals
    const activeGoals = sortedGoals.filter(goal => !goal.completed);
    const completedGoals = sortedGoals.filter(goal => goal.completed);
    
    if (sortedGoals.length === 0) {
        container.innerHTML = '<p class="no-data">No goals set</p>';
        return;
    }
    
    let html = '';
    
    // Display active goals
    if (activeGoals.length > 0) {
        html += '<h4>Active Goals</h4>';
        html += activeGoals.map(goal => createGoalHTML(goal)).join('');
    }
    
    // Display completed goals
    if (completedGoals.length > 0) {
        html += '<h4 style="margin-top: 2rem;">Completed Goals</h4>';
        html += completedGoals.map(goal => createGoalHTML(goal)).join('');
    }
    
    container.innerHTML = html;
}

function createGoalHTML(goal) {
    const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    const isOverdue = daysLeft < 0;
    
    return `
        <div class="goal-item ${goal.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}">
            <div class="goal-header">
                <span class="goal-title">${goal.title}</span>
                <span class="goal-category">${goal.category}</span>
            </div>
            <div class="goal-target">${goal.target}</div>
            <div class="goal-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${goal.progress}%"></div>
                </div>
                <span>${goal.progress}% Complete</span>
            </div>
            <div class="goal-deadline">
                <i class="fas fa-calendar-alt"></i>
                ${formatDisplayDate(goal.deadline)}
                ${!goal.completed ? `(${isOverdue ? 'Overdue' : daysLeft + ' days left'})` : ''}
            </div>
            <div class="goal-actions">
                ${!goal.completed ? `
                    <button class="btn btn-sm btn-primary" onclick="updateGoalProgress('${goal.id}')">
                        <i class="fas fa-chart-line"></i> Update Progress
                    </button>
                    <button class="btn btn-sm btn-success" onclick="completeGoal('${goal.id}')">
                        <i class="fas fa-check"></i> Mark Complete
                    </button>
                ` : ''}
                <button class="btn btn-sm btn-danger" onclick="deleteGoal('${goal.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
}

// Update functions
function updateDashboard() {
    updateTodayStats();
    updateWeekStats();
    updateStreak();
    updateGoalsCompleted();
    updateRecentSessions();
}

function updateTodayStats() {
    const today = formatDate(new Date());
    const todayRecords = appData.studyRecords.filter(record => record.date === today);
    const totalMinutes = todayRecords.reduce((sum, record) => sum + record.duration, 0);
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    const element = document.getElementById('todayStudyTime');
    if (element) {
        element.textContent = `${hours}h ${minutes}m`;
    }
}

function updateWeekStats() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const weekRecords = appData.studyRecords.filter(record => 
        new Date(record.date) >= weekAgo
    );
    const totalMinutes = weekRecords.reduce((sum, record) => sum + record.duration, 0);
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    const element = document.getElementById('weekStudyTime');
    if (element) {
        element.textContent = `${hours}h ${minutes}m`;
    }
}

function updateStreak() {
    // Calculate study streak
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        const dateStr = formatDate(checkDate);
        
        const hasStudied = appData.studyRecords.some(record => record.date === dateStr);
        
        if (hasStudied) {
            streak++;
        } else if (i > 0) {
            break;
        }
    }
    
    const element = document.getElementById('studyStreak');
    if (element) {
        element.textContent = `${streak} days`;
    }
}

function updateGoalsCompleted() {
    const completed = appData.goals.filter(goal => goal.completed).length;
    const total = appData.goals.length;
    
    const element = document.getElementById('goalsCompleted');
    if (element) {
        element.textContent = `${completed}/${total}`;
    }
}

function updateRecentSessions() {
    const container = document.getElementById('recentSessions');
    if (!container) return;
    
    // Get last 5 study sessions
    const recentSessions = [...appData.studyRecords]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);
    
    if (recentSessions.length === 0) {
        container.innerHTML = '<p class="no-data">No recent sessions</p>';
        return;
    }
    
    container.innerHTML = recentSessions.map(session => `
        <div class="recent-session">
            <div class="session-info">
                <strong>${session.subject}</strong> - ${session.topic}
                <div class="session-meta">
                    <span><i class="fas fa-clock"></i> ${session.duration} min</span>
                    <span><i class="fas fa-calendar"></i> ${formatDisplayDate(session.date)}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function updateSubjectFilter() {
    const filterSubject = document.getElementById('filterSubject');
    if (!filterSubject) return;
    
    // Get unique subjects
    const subjects = [...new Set(appData.studyRecords.map(record => record.subject))];
    
    // Update filter options
    filterSubject.innerHTML = '<option value="">All Subjects</option>';
    subjects.forEach(subject => {
        filterSubject.innerHTML += `<option value="${subject}">${subject}</option>`;
    });
}

// Chart functions
function updateCharts() {
    updateSubjectChart();
    updateWeeklyChart();
    updateTypeChart();
    updateMonthlyChart();
    updateDetailedStats();
}

function updateSubjectChart() {
    const ctx = document.getElementById('subjectChart');
    if (!ctx) return;
    
    // Calculate study time by subject
    const subjectData = {};
    appData.studyRecords.forEach(record => {
        if (!subjectData[record.subject]) {
            subjectData[record.subject] = 0;
        }
        subjectData[record.subject] += record.duration;
    });
    
    // Convert to hours
    Object.keys(subjectData).forEach(subject => {
        subjectData[subject] = (subjectData[subject] / 60).toFixed(1);
    });
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(subjectData),
            datasets: [{
                data: Object.values(subjectData),
                backgroundColor: [
                    '#6c63ff',
                    '#ff6b6b',
                    '#4ecdc4',
                    '#45b7d1',
                    '#f9ca24',
                    '#f0932b',
                    '#eb4d4b',
                    '#6ab04c'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#ffffff'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + ' hours';
                        }
                    }
                }
            }
        }
    });
}

function updateWeeklyChart() {
    const ctx = document.getElementById('weeklyChart');
    if (!ctx) return;
    
    // Calculate study time by day of week
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekData = new Array(7).fill(0);
    
    // Get records from last 4 weeks
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    
    appData.studyRecords
        .filter(record => new Date(record.date) >= fourWeeksAgo)
        .forEach(record => {
            const dayIndex = new Date(record.date).getDay();
            weekData[dayIndex] += record.duration;
        });
    
    // Convert to hours and average over 4 weeks
    weekData.forEach((value, index) => {
        weekData[index] = (value / 60 / 4).toFixed(1);
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [{
                label: 'Average Study Hours',
                data: weekData,
                backgroundColor: '#6c63ff'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#b4b4b4'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#b4b4b4'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
}

function updateTypeChart() {
    const ctx = document.getElementById('typeChart');
    if (!ctx) return;
    
    // Calculate study time by type
    const typeData = {};
    appData.studyRecords.forEach(record => {
        if (!typeData[record.type]) {
            typeData[record.type] = 0;
        }
        typeData[record.type] += record.duration;
    });
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(typeData),
            datasets: [{
                data: Object.values(typeData),
                backgroundColor: [
                    '#6c63ff',
                    '#ff6b6b',
                    '#4ecdc4',
                    '#45b7d1',
                    '#f9ca24'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#ffffff'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return context.label + ': ' + percentage + '%';
                        }
                    }
                }
            }
        }
    });
}

function updateMonthlyChart() {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;
    
    // Get last 12 months
    const months = [];
    const monthData = [];
    
    for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        
        const monthName = date.toLocaleString('default', { month: 'short' });
        const year = date.getFullYear();
        const month = date.getMonth();
        
        months.push(monthName);
        
        // Calculate total study time for this month
        const monthTotal = appData.studyRecords
            .filter(record => {
                const recordDate = new Date(record.date);
                return recordDate.getMonth() === month && recordDate.getFullYear() === year;
            })
            .reduce((sum, record) => sum + record.duration, 0);
        
        monthData.push((monthTotal / 60).toFixed(1));
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Study Hours',
                data: monthData,
                borderColor: '#6c63ff',
                backgroundColor: 'rgba(108, 99, 255, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#b4b4b4'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#b4b4b4'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
}

function updateDetailedStats() {
    const container = document.getElementById('detailedStats');
    if (!container) return;
    
    // Calculate detailed statistics
    const totalSessions = appData.studyRecords.length;
    const totalMinutes = appData.studyRecords.reduce((sum, record) => sum + record.duration, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);
    const avgSessionLength = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;
    
    // Most productive day
    const dayStats = {};
    appData.studyRecords.forEach(record => {
        const day = new Date(record.date).toLocaleString('default', { weekday: 'long' });
        dayStats[day] = (dayStats[day] || 0) + record.duration;
    });
    const mostProductiveDay = Object.keys(dayStats).reduce((a, b) => 
        dayStats[a] > dayStats[b] ? a : b, 'N/A'
    );
    
    // Most studied subject
    const subjectStats = {};
    appData.studyRecords.forEach(record => {
        subjectStats[record.subject] = (subjectStats[record.subject] || 0) + record.duration;
    });
    const mostStudiedSubject = Object.keys(subjectStats).reduce((a, b) => 
        subjectStats[a] > subjectStats[b] ? a : b, 'N/A'
    );
    
    container.innerHTML = `
        <table>
            <tr>
                <th>Metric</th>
                <th>Value</th>
            </tr>
            <tr>
                <td>Total Study Sessions</td>
                <td>${totalSessions}</td>
            </tr>
            <tr>
                <td>Total Study Time</td>
                <td>${totalHours} hours</td>
            </tr>
            <tr>
                <td>Average Session Length</td>
                <td>${avgSessionLength} minutes</td>
            </tr>
            <tr>
                <td>Most Productive Day</td>
                <td>${mostProductiveDay}</td>
            </tr>
            <tr>
                <td>Most Studied Subject</td>
                <td>${mostStudiedSubject}</td>
            </tr>
            <tr>
                <td>Total Notes</td>
                <td>${appData.notes.length}</td>
            </tr>
            <tr>
                <td>Active Goals</td>
                <td>${appData.goals.filter(g => !g.completed).length}</td>
            </tr>
            <tr>
                <td>Completed Goals</td>
                <td>${appData.goals.filter(g => g.completed).length}</td>
            </tr>
        </table>
    `;
}

// Action functions
function editRecord(id) {
    const record = appData.studyRecords.find(r => r.id === id);
    if (!record) return;
    
    // Populate form with record data
    document.getElementById('subject').value = record.subject;
    document.getElementById('topic').value = record.topic;
    document.getElementById('date').value = record.date;
    document.getElementById('startTime').value = record.startTime;
    document.getElementById('endTime').value = record.endTime;
    document.getElementById('studyType').value = record.type;
    document.getElementById('description').value = record.description;
    
    // Delete the old record
    deleteRecord(id, false);
    
    // Scroll to form
    document.querySelector('.nav-link[href="#study-records"]').click();
    document.getElementById('studyRecordForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteRecord(id, confirm = true) {
    if (confirm && !window.confirm('Are you sure you want to delete this record?')) {
        return;
    }
    
    appData.studyRecords = appData.studyRecords.filter(r => r.id !== id);
    saveData('studyRecords', appData.studyRecords);
    displayStudyRecords();
    updateDashboard();
    
    if (confirm) {
        showToast('Record deleted', 'success');
    }
}

function viewNote(id) {
    const note = appData.notes.find(n => n.id === id);
    if (!note) return;
    
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <h2>${note.title}</h2>
        <div class="note-modal-meta">
            <span><i class="fas fa-book"></i> ${note.subject}</span>
            <span><i class="fas fa-folder"></i> ${note.category}</span>
            <span><i class="fas fa-clock"></i> ${formatDisplayDate(note.lastModified)}</span>
        </div>
        <div class="note-modal-content">${note.content.replace(/\n/g, '<br>')}</div>
        <div class="note-tags">
            ${note.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
        <div class="modal-actions">
            <button class="btn btn-primary" onclick="editNote('${note.id}')">
                <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn btn-danger" onclick="deleteNote('${note.id}')">
                <i class="fas fa-trash"></i> Delete
            </button>
        </div>
    `;
    
    modal.classList.add('show');
}

function editNote(id) {
    const note = appData.notes.find(n => n.id === id);
    if (!note) return;
    
    // Close modal
    document.getElementById('modal').classList.remove('show');
    
    // Populate form
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteSubject').value = note.subject;
    document.getElementById('noteCategory').value = note.category;
    document.getElementById('noteContent').value = note.content;
    document.getElementById('noteTags').value = note.tags.join(', ');
    
    // Delete old note
    deleteNote(id, false);
    
    // Navigate to notes section
    document.querySelector('.nav-link[href="#notes"]').click();
    document.getElementById('notesForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteNote(id, confirm = true) {
    if (confirm && !window.confirm('Are you sure you want to delete this note?')) {
        return;
    }
    
    appData.notes = appData.notes.filter(n => n.id !== id);
    saveData('notes', appData.notes);
    displayNotes();
    
    // Close modal if open
    document.getElementById('modal').classList.remove('show');
    
    if (confirm) {
        showToast('Note deleted', 'success');
    }
}

function updateGoalProgress(id) {
    const goal = appData.goals.find(g => g.id === id);
    if (!goal) return;
    
    const newProgress = prompt('Enter progress percentage (0-100):', goal.progress);
    if (newProgress === null) return;
    
    const progress = Math.min(100, Math.max(0, parseInt(newProgress) || 0));
    goal.progress = progress;
    
    if (progress === 100) {
        goal.completed = true;
    }
    
    saveData('goals', appData.goals);
    displayGoals();
    updateDashboard();
    showToast('Goal progress updated', 'success');
}

function completeGoal(id) {
    const goal = appData.goals.find(g => g.id === id);
    if (!goal) return;
    
    goal.completed = true;
    goal.progress = 100;
    
    saveData('goals', appData.goals);
    displayGoals();
    updateDashboard();
    showToast('Goal completed! Congratulations!', 'success');
}

function deleteGoal(id) {
    if (!window.confirm('Are you sure you want to delete this goal?')) {
        return;
    }
    
    appData.goals = appData.goals.filter(g => g.id !== id);
    saveData('goals', appData.goals);
    displayGoals();
    updateDashboard();
    showToast('Goal deleted', 'success');
}

// Utility functions
function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatTime(date) {
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

function formatDisplayDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function calculateDuration(startTime, endTime) {
    const start = new Date(`2000-01-01 ${startTime}`);
    const end = new Date(`2000-01-01 ${endTime}`);
    const diff = end - start;
    return Math.round(diff / 60000); // Convert to minutes
}

function setCurrentDate() {
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.value = formatDate(new Date());
    }
}

function generateTimeSlots() {
    const slots = [];
    for (let hour = 6; hour < 23; hour++) {
        slots.push(`${String(hour).padStart(2, '0')}:00`);
    }
    return slots;
}

function isTimeInSlot(time, slot) {
    const timeHour = parseInt(time.split(':')[0]);
    const slotHour = parseInt(slot.split(':')[0]);
    return timeHour === slotHour;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Local Storage functions
function saveData(key, data) {
    localStorage.setItem(`utkarshkasangrash_${key}`, JSON.stringify(data));
}

function loadData(key) {
    const data = localStorage.getItem(`utkarshkasangrash_${key}`);
    return data ? JSON.parse(data) : null;
}

function loadAllData() {
    // Load all data from localStorage
    appData.studyRecords = loadData('studyRecords') || [];
    appData.timetable = loadData('timetable') || [];
    appData.notes = loadData('notes') || [];
    appData.goals = loadData('goals') || [];
    appData.settings = loadData('settings') || appData.settings;
    
    // Update all displays
    displayStudyRecords();
    displayTimetable();
    displayNotes();
    displayGoals();
    updateDashboard();
    updateSubjectFilter();
}

// Export data function (for backup)
function exportData() {
    const dataStr = JSON.stringify(appData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `utkarshkasangrash_backup_${formatDate(new Date())}.json`;
    link.click();
}

// Import data function (for restore)
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                
                // Validate and merge data
                if (importedData.studyRecords) appData.studyRecords = importedData.studyRecords;
                if (importedData.timetable) appData.timetable = importedData.timetable;
                if (importedData.notes) appData.notes = importedData.notes;
                if (importedData.goals) appData.goals = importedData.goals;
                if (importedData.settings) appData.settings = importedData.settings;
                
                // Save to localStorage
                saveData('studyRecords', appData.studyRecords);
                saveData('timetable', appData.timetable);
                saveData('notes', appData.notes);
                saveData('goals', appData.goals);
                saveData('settings', appData.settings);
                
                // Reload displays
                loadAllData();
                
                showToast('Data imported successfully!', 'success');
            } catch (error) {
                showToast('Error importing data', 'error');
                console.error('Import error:', error);
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + S to save (export data)
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        exportData();
        showToast('Data exported', 'success');
    }
    
    // Ctrl/Cmd + O to open (import data)
    if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        importData();
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        const modal = document.getElementById('modal');
        if (modal.classList.contains('show')) {
            modal.classList.remove('show');
        }
    }
});

// Add CSS for additional styles not in main CSS
const style = document.createElement('style');
style.textContent = `
    .no-data {
        text-align: center;
        color: var(--text-secondary);
        padding: 2rem;
        font-style: italic;
    }
    
    .btn-sm {
        padding: 0.5rem 1rem;
        font-size: 0.85rem;
    }
    
    .record-actions,
    .goal-actions {
        margin-top: 1rem;
        display: flex;
        gap: 0.5rem;
    }
    
    .recent-session {
        padding: 1rem;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 8px;
        margin-bottom: 0.75rem;
    }
    
    .session-info {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    
    .session-meta {
        display: flex;
        gap: 1rem;
        color: var(--text-secondary);
        font-size: 0.85rem;
    }
    
    .note-modal-meta {
        display: flex;
        gap: 1rem;
        margin: 1rem 0;
        color: var(--text-secondary);
    }
    
    .note-modal-content {
        margin: 1.5rem 0;
        line-height: 1.6;
        white-space: pre-wrap;
    }
    
    .modal-actions {
        margin-top: 2rem;
        display: flex;
        gap: 1rem;
    }
    
    .goal-item.completed {
        opacity: 0.7;
    }
    
    .goal-item.completed .goal-title {
        text-decoration: line-through;
    }
    
    .goal-item.overdue {
        border-left-color: var(--danger-color);
    }
    
    .goal-target {
        color: var(--text-secondary);
        margin: 0.5rem 0;
    }
    
    .goal-actions {
        margin-top: 1rem;
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
`;
document.head.appendChild(style);

// Log successful initialization
console.log('Utkarsh Kasangrash Study Record System initialized successfully!');