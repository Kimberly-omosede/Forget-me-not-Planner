/* ==========================================================================
   FORGET-ME-NOT PLANNER — ADVANCED TASK MANAGER
   Full CRUD, Views (Today, Upcoming, Completed, Overdue, All),
   Priorities, Categories, Deadlines, Reminders & Search
   ========================================================================== */

class TaskManager {
  constructor() {
    this.currentView = 'today'; // 'today', 'upcoming', 'completed', 'overdue', 'all'
    this.currentCategory = 'all';
    this.currentSearch = '';
    this.currentSort = 'dueDate';
    this.editingTaskId = null;

    this.init();
  }

  init() {
    this.render();
    window.Store.subscribe('tasks', () => {
      this.render();
      this.updateCounters();
    });
    this.updateCounters();
  }

  getTasks() {
    return window.Store.get('tasks') || [];
  }

  saveTasks(tasks) {
    window.Store.set('tasks', tasks);
  }

  getFilteredTasks() {
    const all = this.getTasks();
    const todayStr = new Date().toISOString().split('T')[0];

    return all.filter(task => {
      // 1. View Filter
      if (this.currentView === 'today') {
        if (task.completed) return false;
        if (task.dueDate !== todayStr) return false;
      } else if (this.currentView === 'upcoming') {
        if (task.completed) return false;
        if (!task.dueDate || task.dueDate <= todayStr) return false;
      } else if (this.currentView === 'completed') {
        if (!task.completed) return false;
      } else if (this.currentView === 'overdue') {
        if (task.completed) return false;
        if (!task.dueDate || task.dueDate >= todayStr) return false;
      }

      // 2. Category Filter
      if (this.currentCategory !== 'all' && task.category !== this.currentCategory) {
        return false;
      }

      // 3. Search Filter
      if (this.currentSearch) {
        const query = this.currentSearch.toLowerCase();
        const matchTitle = (task.title || '').toLowerCase().includes(query);
        const matchNotes = (task.notes || '').toLowerCase().includes(query);
        const matchCat = (task.category || '').toLowerCase().includes(query);
        if (!matchTitle && !matchNotes && !matchCat) return false;
      }

      return true;
    }).sort((a, b) => {
      // Sort logic
      if (this.currentSort === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      } else if (this.currentSort === 'priority') {
        const order = { urgent: 0, high: 1, medium: 2, low: 3 };
        return (order[a.priority] || 2) - (order[b.priority] || 2);
      } else if (this.currentSort === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return 0;
    });
  }

  updateCounters() {
    const all = this.getTasks();
    const todayStr = new Date().toISOString().split('T')[0];

    const todayCount = all.filter(t => !t.completed && t.dueDate === todayStr).length;
    const upcomingCount = all.filter(t => !t.completed && t.dueDate && t.dueDate > todayStr).length;
    const completedCount = all.filter(t => t.completed).length;
    const overdueCount = all.filter(t => !t.completed && t.dueDate && t.dueDate < todayStr).length;
    const allCount = all.length;

    const setBadge = (id, count) => {
      const el = document.getElementById(id);
      if (el) el.textContent = count;
    };

    setBadge('count-view-today', todayCount);
    setBadge('count-view-upcoming', upcomingCount);
    setBadge('count-view-completed', completedCount);
    setBadge('count-view-overdue', overdueCount);
    setBadge('count-view-all', allCount);

    // Sidebar urgent count
    const navOverdue = document.getElementById('sidebar-tasks-badge');
    if (navOverdue) {
      if (overdueCount > 0) {
        navOverdue.textContent = `${overdueCount} overdue`;
        navOverdue.className = 'nav-badge urgent';
        navOverdue.style.display = 'inline-block';
      } else if (todayCount > 0) {
        navOverdue.textContent = todayCount;
        navOverdue.className = 'nav-badge';
        navOverdue.style.display = 'inline-block';
      } else {
        navOverdue.style.display = 'none';
      }
    }
  }

  addTask(taskData) {
    if (!taskData.title || !taskData.title.trim()) {
      window.App.showToast('Please enter a task title', 'warning', 'Required');
      return false;
    }

    const newTask = {
      id: 't-' + Date.now(),
      title: taskData.title.trim(),
      notes: taskData.notes ? taskData.notes.trim() : '',
      category: taskData.category || 'Personal',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      dueTime: taskData.dueTime || '',
      reminder: !!taskData.reminder,
      completed: false,
      createdAt: new Date().toISOString()
    };

    const tasks = this.getTasks();
    tasks.unshift(newTask);
    this.saveTasks(tasks);

    // Gamification XP & First Task Badge
    window.Gamification && window.Gamification.addXP(15, 'Created a new task');
    window.Gamification && window.Gamification.unlockBadge('b-1');
    window.App.showToast(`Task "${newTask.title.slice(0, 24)}..." added!`, 'success', '🌸 Task Created');

    return true;
  }

  updateTask(id, updatedFields) {
    const tasks = this.getTasks();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx !== -1) {
      tasks[idx] = Object.assign({}, tasks[idx], updatedFields);
      this.saveTasks(tasks);
      window.App.showToast('Task updated successfully', 'success', 'Saved');
      return true;
    }
    return false;
  }

  deleteTask(id) {
    const tasks = this.getTasks().filter(t => t.id !== id);
    this.saveTasks(tasks);
    window.App.showToast('Task deleted', 'info', 'Removed');
  }

  toggleComplete(id) {
    const tasks = this.getTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;

    if (task.completed) {
      // Audio Chime
      window.Sound && window.Sound.playBloomChime();
      // XP reward
      window.Gamification && window.Gamification.addXP(30, 'Completed task');
      // Toast celebration
      window.App.showToast(`"${task.title.slice(0, 28)}..." completed! +30 XP`, 'achievement', '🌸 Beautifully Done');
      // Check challenges
      window.Gamification && window.Gamification.checkChallengesOnTaskComplete(task);
    }

    this.saveTasks(tasks);
  }

  render() {
    const container = document.getElementById('tasks-list-container');
    if (!container) return;

    const filtered = this.getFilteredTasks();

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="glass-panel text-center" style="padding: 3rem 1.5rem; text-align: center;">
          <div style="font-size: 3rem; margin-bottom: 0.8rem;">🌸</div>
          <h3 style="font-family: var(--font-serif); margin-bottom: 0.4rem;">All Clear & Blooming</h3>
          <p style="font-size: 0.9rem; color: var(--text-muted); max-width: 400px; margin: 0 auto 1.4rem;">
            ${this.currentView === 'completed' ? 'No completed tasks yet in this view.' : 'No tasks found for this view. Enjoy this peaceful moment or add a new goal.'}
          </p>
          <button class="btn btn-primary" onclick="window.TaskManager.openTaskModal()">
            <span>✨</span> Add a New Task
          </button>
        </div>
      `;
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    const html = filtered.map(task => {
      let dateLabel = '';
      let dateClass = '';

      if (task.dueDate) {
        if (task.dueDate === todayStr) {
          dateLabel = `Today ${task.dueTime ? 'at ' + task.dueTime : ''}`;
          dateClass = 'today';
        } else if (task.dueDate < todayStr) {
          const diffDays = Math.round((new Date(todayStr) - new Date(task.dueDate)) / 86400000);
          dateLabel = `Overdue by ${diffDays} day${diffDays > 1 ? 's' : ''}`;
          dateClass = 'overdue';
        } else {
          const diffDays = Math.round((new Date(task.dueDate) - new Date(todayStr)) / 86400000);
          dateLabel = diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days (${task.dueDate})`;
        }
      }

      return `
        <div class="glass-card task-item-card priority-${task.priority} ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
          <button class="task-check-btn" onclick="window.TaskManager.toggleComplete('${task.id}')" title="${task.completed ? 'Mark incomplete' : 'Mark complete'}">
            ✓
          </button>
          
          <div class="task-info-content">
            <div class="task-title">${escapeHTML(task.title)}</div>
            ${task.notes ? `<div style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.4rem; line-height: 1.35;">${escapeHTML(task.notes)}</div>` : ''}
            
            <div class="task-meta-row">
              <span class="badge badge-${task.priority}">${task.priority.toUpperCase()}</span>
              <span class="badge badge-category">📁 ${escapeHTML(task.category)}</span>
              ${dateLabel ? `<span class="task-due-date ${dateClass}">📅 ${dateLabel}</span>` : ''}
              ${task.reminder ? `<span title="Reminder Active" style="color: var(--gold); font-size: 0.8rem;">🔔</span>` : ''}
            </div>
          </div>

          <div class="task-actions-group">
            <button class="task-action-btn" onclick="window.TaskManager.editTask('${task.id}')" title="Edit Task">
              ✏️
            </button>
            <button class="task-action-btn delete" onclick="window.TaskManager.deleteTask('${task.id}')" title="Delete Task">
              🗑️
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  openTaskModal(existingTask = null) {
    const modal = document.getElementById('task-modal-backdrop');
    if (!modal) return;

    this.editingTaskId = existingTask ? existingTask.id : null;
    document.getElementById('task-modal-title').textContent = existingTask ? 'Edit Task' : 'Create New Task';

    document.getElementById('modal-task-title').value = existingTask ? existingTask.title : '';
    document.getElementById('modal-task-notes').value = existingTask ? existingTask.notes : '';
    document.getElementById('modal-task-category').value = existingTask ? existingTask.category : 'Work';
    document.getElementById('modal-task-priority').value = existingTask ? existingTask.priority : 'medium';
    document.getElementById('modal-task-date').value = existingTask ? existingTask.dueDate : new Date().toISOString().split('T')[0];
    document.getElementById('modal-task-time').value = existingTask ? existingTask.dueTime : '';
    document.getElementById('modal-task-reminder').checked = existingTask ? !!existingTask.reminder : false;

    modal.classList.add('show');
  }

  closeTaskModal() {
    const modal = document.getElementById('task-modal-backdrop');
    if (modal) modal.classList.remove('show');
    this.editingTaskId = null;
  }

  saveModalTask() {
    const title = document.getElementById('modal-task-title').value;
    const notes = document.getElementById('modal-task-notes').value;
    const category = document.getElementById('modal-task-category').value;
    const priority = document.getElementById('modal-task-priority').value;
    const dueDate = document.getElementById('modal-task-date').value;
    const dueTime = document.getElementById('modal-task-time').value;
    const reminder = document.getElementById('modal-task-reminder').checked;

    if (!title.trim()) {
      window.App.showToast('Please enter a task title', 'warning', 'Missing Title');
      return;
    }

    if (this.editingTaskId) {
      this.updateTask(this.editingTaskId, {
        title: title.trim(),
        notes: notes.trim(),
        category,
        priority,
        dueDate,
        dueTime,
        reminder
      });
    } else {
      this.addTask({
        title,
        notes,
        category,
        priority,
        dueDate,
        dueTime,
        reminder
      });
    }

    this.closeTaskModal();
  }

  editTask(id) {
    const task = this.getTasks().find(t => t.id === id);
    if (task) {
      this.openTaskModal(task);
    }
  }

  setView(viewName) {
    this.currentView = viewName;
    document.querySelectorAll('.view-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
    });
    this.render();
  }

  setCategory(cat) {
    this.currentCategory = cat;
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.classList.toggle('active', chip.getAttribute('data-cat') === cat);
    });
    this.render();
  }

  setSearch(q) {
    this.currentSearch = q;
    this.render();
  }

  setSort(sortField) {
    this.currentSort = sortField;
    this.render();
  }
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

window.TaskManager = new TaskManager();
