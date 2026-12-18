/* ==========================================================================
   FORGET-ME-NOT PLANNER — WEEKLY PLANNER MODULE
   7-Day Panoramic Spread (Mon-Sun), Weekly Intentions & Day Allocation
   ========================================================================== */

class WeeklyPlanner {
  constructor() {
    this.currentWeekStart = this.getMonday(new Date());
    this.init();
  }

  init() {
    this.render();
    window.Store.subscribe('tasks', () => this.render());
  }

  getMonday(d) {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(date.setDate(diff));
  }

  changeWeek(offsetWeeks) {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() + offsetWeeks * 7);
    this.render();
  }

  setToday() {
    this.currentWeekStart = this.getMonday(new Date());
    this.render();
  }

  saveWeeklyFocus(text) {
    window.Store.set('weeklyFocus', text);
    window.App.showToast('Weekly focus intention updated', 'success', 'Saved');
  }

  quickAddTaskForDay(dateStr) {
    const title = prompt(`Add task for ${dateStr}:`);
    if (!title || !title.trim()) return;

    window.TaskManager.addTask({
      title: title.trim(),
      category: 'Work',
      priority: 'medium',
      dueDate: dateStr
    });
  }

  render() {
    const container = document.getElementById('weekly-spread-container');
    if (!container) return;

    const focusBanner = document.getElementById('weekly-focus-input');
    if (focusBanner) {
      focusBanner.value = window.Store.get('weeklyFocus') || '';
    }

    const allTasks = window.Store.get('tasks') || [];
    const todayStr = new Date().toISOString().split('T')[0];

    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    let html = '';

    // Title label for the week range
    const weekEnd = new Date(this.currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const labelEl = document.getElementById('weekly-range-label');
    if (labelEl) {
      const opt = { month: 'short', day: 'numeric' };
      labelEl.textContent = `${this.currentWeekStart.toLocaleDateString(undefined, opt)} – ${weekEnd.toLocaleDateString(undefined, opt)}, ${weekEnd.getFullYear()}`;
    }

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(this.currentWeekStart);
      dayDate.setDate(dayDate.getDate() + i);
      const dayDateStr = dayDate.toISOString().split('T')[0];
      const isToday = dayDateStr === todayStr;

      // Filter tasks for this day
      const dayTasks = allTasks.filter(t => t.dueDate === dayDateStr);

      html += `
        <div class="weekly-day-column glass-panel">
          <div class="weekly-day-header ${isToday ? 'today' : ''}">
            <div class="weekly-day-name">${dayNames[i]}</div>
            <div class="weekly-day-date">${dayDate.getDate()}</div>
          </div>
          
          <div class="weekly-tasks-list">
            ${dayTasks.map(task => `
              <div class="weekly-task-pill ${task.completed ? 'done' : ''}" 
                   onclick="window.TaskManager.toggleComplete('${task.id}')"
                   title="Click to toggle: ${escapeHTML(task.title)}">
                <span>${task.completed ? '✓' : '○'}</span>
                <span style="margin-left: 4px;">${escapeHTML(task.title)}</span>
              </div>
            `).join('')}

            ${dayTasks.length === 0 ? `
              <div style="font-size: 0.75rem; color: var(--text-muted); font-style: italic; text-align: center; margin-top: 1rem;">
                No tasks scheduled
              </div>
            ` : ''}
          </div>

          <button class="btn btn-ghost btn-sm" 
                  style="border-top: 1px solid var(--surface-border-subtle); border-radius: 0; font-size: 0.75rem; color: var(--primary);"
                  onclick="window.WeeklyPlanner.quickAddTaskForDay('${dayDateStr}')">
            + Add Task
          </button>
        </div>
      `;
    }

    container.innerHTML = html;
  }
}

window.WeeklyPlanner = new WeeklyPlanner();
