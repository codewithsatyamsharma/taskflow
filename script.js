// TaskFlow Premium Task Manager - JavaScript

class TaskFlowApp {
    constructor() {
        this.tasks = [];
        this.projects = ['Work', 'Personal', 'Design'];
        this.shelfTasks = [];
        this.currentView = 'today';
        this.currentSort = 'dueDate';
        this.focusMode = false;
        this.selectedTask = null;
        this.streak = 0;
        this.completedTotal = 0;
        
        this.initializeElements();
        this.loadData();
        this.attachEventListeners();
        this.initializeSampleData();
        this.render();
    }
    
    initializeElements() {
        this.elements = {
            themeToggle: document.getElementById('themeToggle'),
            fab: document.getElementById('fab'),
            magicInput: document.getElementById('magicInput'),
            taskInput: document.getElementById('taskInput'),
            addTaskBtn: document.getElementById('addTaskBtn'),
            closeInputBtn: document.getElementById('closeInputBtn'),
            taskList: document.getElementById('taskList'),
            emptyState: document.getElementById('emptyState'),
            progressCircle: document.getElementById('progressCircle'),
            progressPercent: document.getElementById('progressPercent'),
            pageTitle: document.getElementById('pageTitle'),
            pageSubtitle: document.getElementById('pageSubtitle'),
            focusBtn: document.getElementById('focusBtn'),
            sidebar: document.getElementById('sidebar'),
            detailPanel: document.getElementById('detailPanel'),
            detailContent: document.getElementById('detailContent'),
            closeDetailBtn: document.getElementById('closeDetailBtn'),
            searchBtn: document.getElementById('searchBtn'),
            searchModal: document.getElementById('searchModal'),
            searchInput: document.getElementById('searchInput'),
            searchResults: document.getElementById('searchResults'),
            sortBtn: document.getElementById('sortBtn'),
            sortMenu: document.getElementById('sortMenu'),
            projectPills: document.getElementById('projectPills'),
            addProjectBtn: document.getElementById('addProjectBtn'),
            todayCount: document.getElementById('todayCount'),
            upcomingCount: document.getElementById('upcomingCount'),
            shelfCount: document.getElementById('shelfCount'),
            streakCount: document.getElementById('streakCount'),
            completedCount: document.getElementById('completedCount')
        };
    }
    
    attachEventListeners() {
        // Theme toggle
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // FAB
        this.elements.fab.addEventListener('click', () => this.showMagicInput());
        
        // Magic Input
        this.elements.closeInputBtn.addEventListener('click', () => this.hideMagicInput());
        this.elements.addTaskBtn.addEventListener('click', () => this.addTask());
        this.elements.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        this.elements.taskInput.addEventListener('input', (e) => this.handleInputChange(e));
        
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                if (view === 'analytics') {
                    this.showAnalytics();
                } else {
                    this.switchView(view);
                }
            });
        });
        
        // Focus Mode
        this.elements.focusBtn.addEventListener('click', () => this.toggleFocusMode());
        
        // Detail Panel
        this.elements.closeDetailBtn.addEventListener('click', () => this.closeDetailPanel());
        
        // Search
        this.elements.searchBtn.addEventListener('click', () => this.showSearch());
        this.elements.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        this.elements.searchModal.addEventListener('click', (e) => {
            if (e.target === this.elements.searchModal) this.closeSearch();
        });
        
        // Sort
        this.elements.sortBtn.addEventListener('click', (e) => this.toggleSortMenu(e));
        document.querySelectorAll('.dropdown-item[data-sort]').forEach(item => {
            item.addEventListener('click', (e) => {
                this.currentSort = e.target.dataset.sort;
                this.elements.sortMenu.classList.remove('show');
                this.render();
            });
        });
        
        // Add Project
        this.elements.addProjectBtn.addEventListener('click', () => this.addProject());
        
        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown-menu') && !e.target.closest('#sortBtn')) {
                this.elements.sortMenu.classList.remove('show');
            }
        });
    }
    
    initializeSampleData() {
        // Only add sample data if no tasks exist
        if (this.tasks.length > 0) return;
        
        const now = new Date();
        const tomorrow = new Date(now.getTime() + 86400000);
        const yesterday = new Date(now.getTime() - 86400000);
        
        this.tasks = [
            {
                id: this.generateId(),
                content: 'Review marketing budget',
                description: 'Analyze Q4 spending and prepare report',
                status: 'pending',
                priority: 'high',
                dueDate: now.toISOString(),
                contextTags: ['Work'],
                assignee: 'John',
                createdAt: yesterday.toISOString()
            },
            {
                id: this.generateId(),
                content: 'Design new landing page',
                description: 'Homepage redesign with modern aesthetic',
                status: 'pending',
                priority: 'medium',
                dueDate: tomorrow.toISOString(),
                contextTags: ['Design'],
                assignee: null,
                createdAt: yesterday.toISOString()
            },
            {
                id: this.generateId(),
                content: 'Team standup meeting',
                description: '',
                status: 'pending',
                priority: 'high',
                dueDate: now.toISOString(),
                contextTags: ['Work'],
                assignee: null,
                createdAt: now.toISOString()
            },
            {
                id: this.generateId(),
                content: 'Buy groceries',
                description: 'Milk, eggs, bread, vegetables',
                status: 'pending',
                priority: 'low',
                dueDate: yesterday.toISOString(),
                contextTags: ['Personal'],
                assignee: null,
                createdAt: new Date(now.getTime() - 172800000).toISOString()
            }
        ];
        
        this.saveData();
    }
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    loadData() {
        const saved = localStorage.getItem('taskflow_data');
        if (saved) {
            const data = JSON.parse(saved);
            this.tasks = data.tasks || [];
            this.projects = data.projects || ['Work', 'Personal', 'Design'];
            this.shelfTasks = data.shelfTasks || [];
            this.streak = data.streak || 0;
            this.completedTotal = data.completedTotal || 0;
        }
    }
    
    saveData() {
        const data = {
            tasks: this.tasks,
            projects: this.projects,
            shelfTasks: this.shelfTasks,
            streak: this.streak,
            completedTotal: this.completedTotal
        };
        localStorage.setItem('taskflow_data', JSON.stringify(data));
    }
    
    parseInput(text) {
        const task = {
            id: this.generateId(),
            content: text,
            description: '',
            status: 'pending',
            priority: 'none',
            dueDate: new Date().toISOString(),
            contextTags: [],
            assignee: null,
            createdAt: new Date().toISOString()
        };
        
        // Parse tags
        const tagMatches = text.match(/#(\w+)/g);
        if (tagMatches) {
            task.contextTags = tagMatches.map(t => t.slice(1));
            task.content = task.content.replace(/#\w+/g, '').trim();
        }
        
        // Parse assignee
        const assigneeMatch = text.match(/@(\w+)/);
        if (assigneeMatch) {
            task.assignee = assigneeMatch[1];
            task.content = task.content.replace(/@\w+/g, '').trim();
        }
        
        // Parse priority
        const priorityMatch = text.match(/priority:(high|medium|low)/i);
        if (priorityMatch) {
            task.priority = priorityMatch[1].toLowerCase();
            task.content = task.content.replace(/priority:(high|medium|low)/gi, '').trim();
        }
        
        // Parse time
        const timeMatch = text.match(/at (\d{1,2})(:\d{2})?\s*(am|pm)?/i);
        if (timeMatch) {
            task.content = task.content.replace(/at \d{1,2}(:\d{2})?\s*(am|pm)?/gi, '').trim();
        }
        
        // Parse date
        const now = new Date();
        if (text.toLowerCase().includes('tomorrow')) {
            task.dueDate = new Date(now.getTime() + 86400000).toISOString();
            task.content = task.content.replace(/tomorrow/gi, '').trim();
        } else if (text.toLowerCase().includes('today')) {
            task.dueDate = now.toISOString();
            task.content = task.content.replace(/today/gi, '').trim();
        } else if (text.toLowerCase().includes('next week')) {
            task.dueDate = new Date(now.getTime() + 604800000).toISOString();
            task.content = task.content.replace(/next week/gi, '').trim();
        }
        
        // Clean up content
        task.content = task.content.replace(/\s+/g, ' ').trim();
        
        return task;
    }
    
    addTask() {
        const input = this.elements.taskInput.value.trim();
        if (!input) return;
        
        const task = this.parseInput(input);
        this.tasks.unshift(task);
        this.saveData();
        this.elements.taskInput.value = '';
        this.hideMagicInput();
        this.render();
        
        // Show success feedback
        this.showToast('Task added successfully! ✨');
    }
    
    completeTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
        this.completedTotal++;
        this.saveData();
        
        // Remove with animation
        setTimeout(() => {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveData();
            this.render();
        }, 2000);
        
        this.render();
        this.showToast('Great job! Task completed 🎉');
    }
    
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveData();
        this.closeDetailPanel();
        this.render();
        this.showToast('Task deleted');
    }
    
    moveToShelf(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        this.shelfTasks.push(task);
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveData();
        this.closeDetailPanel();
        this.render();
        this.showToast('Moved to shelf 📚');
    }
    
    restoreFromShelf(id) {
        const task = this.shelfTasks.find(t => t.id === id);
        if (!task) return;
        
        this.tasks.unshift(task);
        this.shelfTasks = this.shelfTasks.filter(t => t.id !== id);
        this.saveData();
        this.closeDetailPanel();
        this.render();
        this.showToast('Task restored ✨');
    }
    
    updateTask(id, updates) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            Object.assign(task, updates);
            this.saveData();
            this.selectedTask = task;
            this.render();
            this.renderDetailPanel();
        }
    }
    
    showMagicInput() {
        this.elements.magicInput.classList.add('show');
        this.elements.taskInput.focus();
    }
    
    hideMagicInput() {
        this.elements.magicInput.classList.remove('show');
        this.elements.taskInput.value = '';
    }
    
    handleInputChange(e) {
        const value = e.target.value;
        // Could add autocomplete suggestions here
    }
    
    toggleTheme() {
        const html = document.documentElement;
        const current = html.getAttribute('data-theme');
        const newTheme = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        this.elements.themeToggle.querySelector('.theme-icon').textContent = newTheme === 'dark' ? '☀️' : '🌙';
        localStorage.setItem('theme', newTheme);
    }
    
    toggleFocusMode() {
        this.focusMode = !this.focusMode;
        this.elements.focusBtn.classList.toggle('active');
        this.elements.sidebar.classList.toggle('collapsed');
        this.render();
    }
    
    switchView(view) {
        this.currentView = view;
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.view === view);
        });
        this.updatePageHeader();
        this.render();
    }
    
    updatePageHeader() {
        const titles = {
            today: 'Today',
            upcoming: 'Upcoming',
            projects: 'Projects',
            shelf: 'The Shelf'
        };
        
        this.elements.pageTitle.textContent = titles[this.currentView] || 'Today';
        
        const now = new Date();
        this.elements.pageSubtitle.textContent = now.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric'
        });
    }
    
    showDetailPanel(task) {
        this.selectedTask = task;
        this.elements.detailPanel.classList.add('show');
        this.renderDetailPanel();
    }
    
    closeDetailPanel() {
        this.elements.detailPanel.classList.remove('show');
        this.selectedTask = null;
    }
    
    renderDetailPanel() {
        if (!this.selectedTask) return;
        
        const task = this.selectedTask;
        const isShelf = this.currentView === 'shelf';
        
        this.elements.detailContent.innerHTML = `
            <div class="detail-section">
                <input 
                    type="text" 
                    class="detail-input" 
                    value="${this.escapeHtml(task.content)}"
                    onchange="app.updateTask('${task.id}', {content: this.value})"
                />
            </div>
            
            <div class="detail-section">
                <label>Description</label>
                <textarea 
                    class="detail-input detail-textarea" 
                    onchange="app.updateTask('${task.id}', {description: this.value})"
                >${this.escapeHtml(task.description || '')}</textarea>
            </div>
            
            <div class="detail-section">
                <label>Due Date</label>
                <input 
                    type="datetime-local" 
                    class="detail-input" 
                    value="${new Date(task.dueDate).toISOString().slice(0, 16)}"
                    onchange="app.updateTask('${task.id}', {dueDate: new Date(this.value).toISOString()})"
                />
            </div>
            
            <div class="detail-section">
                <label>Priority</label>
                <select 
                    class="detail-input"
                    onchange="app.updateTask('${task.id}', {priority: this.value})"
                >
                    <option value="none" ${task.priority === 'none' ? 'selected' : ''}>None</option>
                    <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low</option>
                    <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium</option>
                    <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High</option>
                </select>
            </div>
            
            <div class="detail-section">
                <label>Tags</label>
                <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
                    ${task.contextTags.map(tag => `
                        <span class="tag-pill">#${this.escapeHtml(tag)}</span>
                    `).join('')}
                </div>
                <input 
                    type="text" 
                    class="detail-input" 
                    placeholder="Add tags (comma separated)"
                    value="${task.contextTags.join(', ')}"
                    onchange="app.updateTask('${task.id}', {contextTags: this.value.split(',').map(t => t.trim()).filter(Boolean)})"
                />
            </div>
            
            ${isShelf ? `
                <button class="detail-btn detail-btn-primary" onclick="app.restoreFromShelf('${task.id}')">
                    Restore Task
                </button>
            ` : `
                <button class="detail-btn detail-btn-primary" onclick="app.completeTask('${task.id}')">
                    Complete Task
                </button>
                <button class="detail-btn detail-btn-secondary" onclick="app.moveToShelf('${task.id}')">
                    Move to Shelf
                </button>
            `}
            
            <button class="detail-btn detail-btn-secondary" onclick="app.deleteTask('${task.id}')" style="margin-top: 16px; color: var(--danger);">
                Delete Task
            </button>
        `;
    }
    
    showSearch() {
        this.elements.searchModal.classList.add('show');
        this.elements.searchInput.focus();
    }
    
    closeSearch() {
        this.elements.searchModal.classList.remove('show');
        this.elements.searchInput.value = '';
        this.elements.searchResults.innerHTML = '';
    }
    
    handleSearch(e) {
        const query = e.target.value.toLowerCase();
        if (!query) {
            this.elements.searchResults.innerHTML = '';
            return;
        }
        
        const results = this.tasks.filter(task => 
            task.content.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query) ||
            task.contextTags.some(tag => tag.toLowerCase().includes(query))
        );
        
        this.elements.searchResults.innerHTML = results.map(task => `
            <div class="search-result-item" onclick='app.showDetailPanel(${JSON.stringify(task)}); app.closeSearch();'>
                <div style="font-weight: 600; margin-bottom: 4px;">${this.escapeHtml(task.content)}</div>
                <div style="font-size: 12px; color: var(--text-tertiary);">
                    ${task.contextTags.map(t => `#${this.escapeHtml(t)}`).join(' ')}
                </div>
            </div>
        `).join('');
    }
    
    toggleSortMenu(e) {
        const rect = e.target.getBoundingClientRect();
        this.elements.sortMenu.style.top = `${rect.bottom + 8}px`;
        this.elements.sortMenu.style.right = `${window.innerWidth - rect.right}px`;
        this.elements.sortMenu.classList.toggle('show');
    }
    
    addProject() {
        const name = prompt('Enter project name:');
        if (name && !this.projects.includes(name)) {
            this.projects.push(name);
            this.saveData();
            this.renderProjects();
        }
    }
    
    renderProjects() {
        this.elements.projectPills.innerHTML = this.projects.map(proj => `
            <button class="project-pill" onclick="app.filterByProject('${this.escapeHtml(proj)}')">
                #${this.escapeHtml(proj)}
            </button>
        `).join('');
    }
    
    filterByProject(project) {
        this.currentView = 'projects';
        this.selectedProject = project;
        this.render();
    }
    
    getFilteredTasks() {
        let filtered = [...this.tasks];
        
        if (this.currentView === 'shelf') {
            return this.shelfTasks;
        }
        
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const tomorrow = new Date(today.getTime() + 86400000);
        
        if (this.currentView === 'today') {
            filtered = filtered.filter(t => {
                const taskDate = new Date(t.dueDate);
                return taskDate <= tomorrow;
            });
        } else if (this.currentView === 'upcoming') {
            filtered = filtered.filter(t => {
                const taskDate = new Date(t.dueDate);
                return taskDate > tomorrow;
            });
        } else if (this.currentView === 'projects' && this.selectedProject) {
            filtered = filtered.filter(t => t.contextTags.includes(this.selectedProject));
        }
        
        if (this.focusMode && this.currentView === 'today') {
            filtered = filtered
                .filter(t => new Date(t.dueDate).toDateString() === today.toDateString())
                .slice(0, 3);
        }
        
        return this.sortTasks(filtered);
    }
    
    sortTasks(tasks) {
        const sortFn = {
            dueDate: (a, b) => new Date(a.dueDate) - new Date(b.dueDate),
            priority: (a, b) => {
                const priority = { high: 0, medium: 1, low: 2, none: 3 };
                return priority[a.priority] - priority[b.priority];
            },
            project: (a, b) => (a.contextTags[0] || '').localeCompare(b.contextTags[0] || ''),
            created: (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        };
        
        return tasks.sort(sortFn[this.currentSort] || sortFn.dueDate);
    }
    
    formatDate(dateStr) {
        const date = new Date(dateStr);
        const today = new Date();
        const tomorrow = new Date(today.getTime() + 86400000);
        
        const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const tomorrowOnly = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());
        
        if (dateOnly.getTime() === todayOnly.getTime()) return 'Today';
        if (dateOnly.getTime() === tomorrowOnly.getTime()) return 'Tomorrow';
        
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    
    isOverdue(dateStr) {
        const date = new Date(dateStr);
        const today = new Date();
        return date < today && date.toDateString() !== today.toDateString();
    }
    
    updateProgress() {
        const today = new Date().toDateString();
        const todayTasks = this.tasks.filter(t => new Date(t.dueDate).toDateString() === today);
        const completed = todayTasks.filter(t => t.status === 'completed').length;
        const total = todayTasks.length;
        const percent = total > 0 ? (completed / total) * 100 : 0;
        
        const circumference = 2 * Math.PI * 60;
        const offset = circumference - (percent / 100) * circumference;
        
        this.elements.progressCircle.style.strokeDashoffset = offset;
        this.elements.progressPercent.textContent = `${Math.round(percent)}%`;
    }
    
    updateCounts() {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const tomorrow = new Date(today.getTime() + 86400000);
        
        const todayCount = this.tasks.filter(t => new Date(t.dueDate) <= tomorrow).length;
        const upcomingCount = this.tasks.filter(t => new Date(t.dueDate) > tomorrow).length;
        
        this.elements.todayCount.textContent = todayCount;
        this.elements.upcomingCount.textContent = upcomingCount;
        this.elements.shelfCount.textContent = this.shelfTasks.length;
        this.elements.streakCount.textContent = this.streak;
        this.elements.completedCount.textContent = this.completedTotal;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    renderTasks() {
        const tasks = this.getFilteredTasks();
        
        if (tasks.length === 0) {
            this.elements.taskList.style.display = 'none';
            this.elements.emptyState.classList.add('show');
            return;
        }
        
        this.elements.taskList.style.display = 'flex';
        this.elements.emptyState.classList.remove('show');
        
        this.elements.taskList.innerHTML = tasks.map(task => `
            <div class="task-item fade-in ${task.status === 'completed' ? 'completed' : ''} ${this.isOverdue(task.dueDate) ? 'overdue' : ''}"
                 onclick='app.showDetailPanel(${JSON.stringify(task)})'>
                <div class="drag-handle">⋮⋮</div>
                
                <div class="task-checkbox ${task.status === 'completed' ? 'checked' : ''}"
                     onclick="event.stopPropagation(); app.completeTask('${task.id}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                
                <div class="task-body">
                    <div class="task-content">${this.escapeHtml(task.content)}</div>
                    ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                </div>
                
                <div class="task-meta">
                    <div class="priority-dot priority-${task.priority}"></div>
                    <span class="date-pill ${this.isOverdue(task.dueDate) ? 'overdue' : ''}">
                        ${this.formatDate(task.dueDate)}
                    </span>
                    ${task.contextTags.map(tag => `<span class="tag-pill">#${this.escapeHtml(tag)}</span>`).join('')}
                    ${task.assignee ? `<span class="assignee-pill">@${this.escapeHtml(task.assignee)}</span>` : ''}
                </div>
            </div>
        `).join('');
    }
    
    render() {
        this.renderTasks();
        this.renderProjects();
        this.updateProgress();
        this.updateCounts();
        this.updatePageHeader();
    }
    
    showAnalytics() {
        const modal = document.getElementById('analyticsModal');
        modal.classList.add('show');
        
        const total = this.tasks.length + this.completedTotal;
        const completed = this.completedTotal;
        const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('productivityRate').textContent = rate + '%';
        document.getElementById('avgCompletionTime').textContent = '2.3h';
    }
    
    showToast(message) {
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            right: 32px;
            background: var(--text-primary);
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: var(--shadow-xl);
            z-index: 10000;
            animation: fadeIn 0.3s ease-out;
        `;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            toast.style.transition = 'all 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
}

// Close modals
function closeModal(id) {
    document.getElementById(id).classList.remove('show');
}

// Initialize app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TaskFlowApp();
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.getElementById('themeToggle').querySelector('.theme-icon').textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    
    // Add SVG gradient
    const svg = document.querySelector('.progress-ring');
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.setAttribute('id', 'gradient');
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '0%');
    
    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('stop-color', '#4CAF50');
    
    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('stop-color', '#81C784');
    
    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);
    svg.appendChild(defs);
});