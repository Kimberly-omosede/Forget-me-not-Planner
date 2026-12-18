/* ==========================================================================
   FORGET-ME-NOT PLANNER — MONTHLY CALENDAR MODULE
   Full Interactive Calendar, Event Dots, Day Detail Inspector
   & Mini Dashboard Calendar
   ========================================================================== */

class CalendarModule {
  constructor() {
    this.currentDate = new Date();
    this.selectedDateStr = new Date().toISOString().split('T')[0];
    this.init();
  }

  init() {
    this.render();
    this.renderMini();
    window.Store.subscribe('tasks', () => {
      this.render();
      this.renderMini();
    });
    window.Store.subscribe('assignments', () => {
      this.render();
      this.renderMini();
    });
  }

  prevMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() - 1);
    this.render();
    this.renderMini();
  }

  nextMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() + 1);
    this.render();
    this.renderMini();
  }

  goToToday() {
    this.currentDate = new Date();
    this.selectedDateStr = new Date().toISOString().split('T')[0];
    this.render();
    this.renderMini();
  }

  getEventsForDate(dateStr) {
    const events = [];
    const tasks = window.Store.get('tasks') || [];
    const assignments = window.Store.get('assignments') || [];

    tasks.forEach(t => {
      if (t.dueDate === dateStr) {
        events.push({
          id: t.id,
          title: t.title,
          type: 'task',
          priority: t.priority,
          category: t.category,
          completed: t.completed
        });
      }
    });

    assignments.forEach(a => {
      if (a.dueDate === dateStr) {
        events.push({
          id: a.id,
          title: `[${a.course}] ${a.title}`,
          type: 'assignment',
          priority: a.priority,
          category: 'Academic',
          completed: a.status === 'Graded' || a.status === 'Submitted'
        });
      }
    });

    return events;
  }

  inspectDay(dateStr) {
    this.selectedDateStr = dateStr;
    const events = this.getEventsForDate(dateStr);

    const dateObj = new Date(dateStr + 'T00:00:00');
    const titleDate = dateObj.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const modal = document.getElementById('day-detail-modal-backdrop');
    if (!modal) return;

    document.getElementById('day-modal-title').textContent = titleDate;
    const listContainer = document.getElementById('day-modal-events-list');

    if (events.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <div style="font-size: 2.2rem; margin-bottom: 0.5rem;">🌸</div>
          <p>No items scheduled for this date.</p>
        </div>
      `;
    } else {
      listContainer.innerHTML = events.map(e => `
        <div class="glass-card" style="padding: 0.85rem 1.1rem; margin-bottom: 0.6rem; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-weight: 600; font-size: 0.92rem; ${e.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
              ${escapeHTML(e.title)}
            </div>
            <div style="display: flex; gap: 0.5rem; margin-top: 0.25rem;">
              <span class="badge badge-${e.priority}">${e.priority.toUpperCase()}</span>
              <span class="badge badge-category">${e.type === 'assignment' ? '🎓 Assignment' : '✓ Task'}</span>
            </div>
          </div>
          ${e.type === 'task' ? `
            <button class="btn btn-secondary btn-sm" onclick="window.TaskManager.toggleComplete('${e.id}'); window.CalendarModule.inspectDay('${dateStr}');">
              ${e.completed ? 'Undo' : 'Complete'}
            </button>
          ` : ''}
        </div>
      `).join('');
    }

    modal.classList.add('show');
  }

  closeDayModal() {
    const modal = document.getElementById('day-detail-modal-backdrop');
    if (modal) modal.classList.remove('show');
  }

  addEventOnSelectedDay() {
    this.closeDayModal();
    window.TaskManager.openTaskModal();
    const dateInput = document.getElementById('modal-task-date');
    if (dateInput) dateInput.value = this.selectedDateStr;
  }

  render() {
    const grid = document.getElementById('calendar-cells-grid');
    const titleEl = document.getElementById('calendar-month-title');
    if (!grid) return;

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    if (titleEl) {
      titleEl.textContent = this.currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    }

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const todayStr = new Date().toISOString().split('T')[0];
    let cellsHtml = '';

    // Prev month padding cells
    for (let i = firstDay - 1; i >= 0; i--) {
      const prevDate = daysInPrevMonth - i;
      const mStr = String(month === 0 ? 12 : month).padStart(2, '0');
      const yStr = month === 0 ? year - 1 : year;
      const fullDate = `${yStr}-${mStr}-${String(prevDate).padStart(2, '0')}`;

      cellsHtml += `
        <div class="calendar-day-box other-month" onclick="window.CalendarModule.inspectDay('${fullDate}')">
          <div class="cal-date-number">${prevDate}</div>
        </div>
      `;
    }

    // Current month cells
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const fullDate = `${year}-${mStr}-${dStr}`;
      const isToday = fullDate === todayStr;

      const events = this.getEventsForDate(fullDate);

      cellsHtml += `
        <div class="calendar-day-box ${isToday ? 'today' : ''}" onclick="window.CalendarModule.inspectDay('${fullDate}')">
          <div class="cal-date-number">${d}</div>
          <div class="cal-events-strip">
            ${events.slice(0, 3).map(e => `
              <div class="cal-event-chip ${e.priority === 'urgent' ? 'urgent' : ''}" title="${escapeHTML(e.title)}">
                ${escapeHTML(e.title)}
              </div>
            `).join('')}
            ${events.length > 3 ? `<div style="font-size: 0.65rem; color: var(--gold); font-weight: 700;">+${events.length - 3} more</div>` : ''}
          </div>
        </div>
      `;
    }

    // Next month padding cells
    const totalRendered = firstDay + daysInMonth;
    const remaining = (7 - (totalRendered % 7)) % 7;
    for (let j = 1; j <= remaining; j++) {
      const mStr = String(month + 2 > 12 ? 1 : month + 2).padStart(2, '0');
      const yStr = month + 2 > 12 ? year + 1 : year;
      const fullDate = `${yStr}-${mStr}-${String(j).padStart(2, '0')}`;

      cellsHtml += `
        <div class="calendar-day-box other-month" onclick="window.CalendarModule.inspectDay('${fullDate}')">
          <div class="cal-date-number">${j}</div>
        </div>
      `;
    }

    grid.innerHTML = cellsHtml;
  }

  renderMini() {
    const grid = document.getElementById('dashboard-mini-calendar-grid');
    const titleEl = document.getElementById('dashboard-mini-cal-month');
    if (!grid) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    if (titleEl) {
      titleEl.textContent = now.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    }

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayStr = now.toISOString().split('T')[0];

    let html = '';

    // Day labels
    ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(d => {
      html += `<div class="mini-cal-day-label">${d}</div>`;
    });

    for (let i = 0; i < firstDay; i++) {
      html += `<div class="mini-cal-cell other-month"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const fullDate = `${year}-${mStr}-${dStr}`;
      const isToday = fullDate === todayStr;

      const events = this.getEventsForDate(fullDate);
      const hasEvents = events.length > 0;

      html += `
        <div class="mini-cal-cell ${isToday ? 'today' : ''}" 
             onclick="window.App.navigateTo('calendar'); window.CalendarModule.inspectDay('${fullDate}');"
             title="${events.length} event(s)">
          <span>${d}</span>
          ${hasEvents ? '<div class="mini-cal-dot"></div>' : ''}
        </div>
      `;
    }

    grid.innerHTML = html;
  }
}

window.CalendarModule = new CalendarModule();
