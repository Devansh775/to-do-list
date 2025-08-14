// DOM Elements
const input = document.getElementById("input");
const addBtn = document.getElementById("add");
const list = document.getElementById("list");
const prioritySelect = document.getElementById("priority");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompleted");
const clearAllBtn = document.getElementById("clearAll");
const exportBtn = document.getElementById("exportTasks");
const notification = document.getElementById("notification");

// Stats elements
const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const pendingTasksEl = document.getElementById("pendingTasks");

// State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Initialize app ..
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
    updateStats();
    showNotification('Welcome to your aesthetic to-do app! ✨', 'info');
});

// Add task functionality ...   
function addTask() {
    const taskText = input.value.trim();
    const priority = prioritySelect.value;
    
    if (taskText === '') {
        showNotification('Please enter a task!', 'error');
        return;
    }
    
    const task = {
        id: Date.now(),
        text: taskText,
        priority: priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(task);
    saveTasks();
    renderTasks();
    updateStats();
    
    input.value = '';
    showNotification('Task added successfully! 🎉', 'success');
    
    // Add animation
    const newTask = list.lastElementChild;
    if (newTask) {
        newTask.style.animation = 'slideInItem 0.3s ease-out';
    }
}

// Render tasks
function renderTasks() {
    list.innerHTML = '';
    
    const filteredTasks = filterTasks();
    
    filteredTasks.forEach(task => {
        const li = createTaskElement(task);
        list.appendChild(li);
    });
}

// Create task element
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority}-priority`;
    li.dataset.id = task.id;
    
    li.innerHTML = `
        <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})"></div>
        <div class="task-content">
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="task-meta">
                <span class="priority-badge ${task.priority}">${task.priority}</span>
                <span class="task-date">${formatDate(task.createdAt)}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="action-icon edit-btn" onclick="editTask(${task.id})" title="Edit task">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-icon delete-btn" onclick="deleteTask(${task.id})" title="Delete task">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    return li;
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
        
        const message = task.completed ? 'Task completed! 🎉' : 'Task marked as pending';
        showNotification(message, 'success');
    }
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        const newText = prompt('Edit task:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            saveTasks();
            renderTasks();
            showNotification('Task updated successfully! ✏️', 'success');
        }
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
        showNotification('Task deleted! 🗑️', 'info');
    }
}

// Filter tasks
function filterTasks() {
    switch (currentFilter) {
        case 'completed':
            return tasks.filter(task => task.completed);
        case 'pending':
            return tasks.filter(task => !task.completed);
        case 'high':
            return tasks.filter(task => task.priority === 'high');
        default:
            return tasks;
    }
}

// Update filter
function updateFilter(filter) {
    currentFilter = filter;
    
    // Update active filter button
    filterBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });
    
    renderTasks();
}

// Clear completed tasks
function clearCompleted() {
    const completedCount = tasks.filter(task => task.completed).length;
    if (completedCount === 0) {
        showNotification('No completed tasks to clear!', 'info');
        return;
    }
    
    if (confirm(`Are you sure you want to delete ${completedCount} completed task(s)?`)) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
        updateStats();
        showNotification(`${completedCount} completed task(s) cleared! 🧹`, 'success');
    }
}

// Clear all tasks
function clearAll() {
    if (tasks.length === 0) {
        showNotification('No tasks to clear!', 'info');
        return;
    }
    
    if (confirm(`Are you sure you want to delete all ${tasks.length} task(s)?`)) {
        tasks = [];
        saveTasks();
        renderTasks();
        updateStats();
        showNotification('All tasks cleared! 🗑️', 'success');
    }
}

// Export tasks
function exportTasks() {
    if (tasks.length === 0) {
        showNotification('No tasks to export!', 'info');
        return;
    }
    
    const exportData = {
        tasks: tasks,
        exportDate: new Date().toISOString(),
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.completed).length,
        pendingTasks: tasks.filter(t => !t.completed).length
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `todo-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('Tasks exported successfully! 📁', 'success');
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
    
    // Add animation to stats
    [totalTasksEl, completedTasksEl, pendingTasksEl].forEach(el => {
        el.style.transform = 'scale(1.2)';
        setTimeout(() => {
            el.style.transform = 'scale(1)';
        }, 200);
    });
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Show notification
function showNotification(message, type = 'info') {
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
        return 'Today';
    } else if (diffDays === 2) {
        return 'Yesterday';
    } else if (diffDays <= 7) {
        return `${diffDays - 1} days ago`;
    } else {
        return date.toLocaleDateString();
    }
}

// Event listeners
addBtn.addEventListener('click', addTask);

input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        updateFilter(btn.dataset.filter);
    });
});

clearCompletedBtn.addEventListener('click', clearCompleted);
clearAllBtn.addEventListener('click', clearAll);
exportBtn.addEventListener('click', exportTasks);

// Add some sample tasks on first load
if (tasks.length === 0) {
    const sampleTasks = [
        { id: Date.now() - 3, text: 'Welcome to your new to-do app! ✨', priority: 'high', completed: false, createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: Date.now() - 2, text: 'Try adding a new task above', priority: 'medium', completed: false, createdAt: new Date(Date.now() - 43200000).toISOString() },
        { id: Date.now() - 1, text: 'Click the checkbox to mark as complete', priority: 'low', completed: true, createdAt: new Date(Date.now() - 21600000).toISOString() }
    ];
    tasks = sampleTasks;
    saveTasks();
    renderTasks();
    updateStats();
}