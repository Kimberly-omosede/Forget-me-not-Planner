/* ==========================================================================
   FORGET-ME-NOT PLANNER — HABIT TRACKER MODULE
   Habit Streaks, 30-day visual dot grid, Completion % & Dashboard Widget
   ========================================================================== */

class HabitTracker {
  constructor() {
    this.init();
  }

  init() {
    this.render();
    this.renderDashboardHabits();
    window.Store.subscribe('habits', () => {
      this.render();
      this.renderDashboardHabits();
    });
  }

  getHabits() {
    return window.Store.get('habits') || [];
  }

  saveHabits(habits) {
    window.Store.set('habits', habits);
  }

  toggleDay(habitId, dateStr) {
    const habits = this.getHabits();
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    if (!habit.history) habit.history = {};
    const isNowDone = !habit.history[dateStr];
    habit.history[dateStr] = isNowDone;

    // Recalculate streak
    let streak = 0;
    const checkDate = new Date();
    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (habit.history[dStr]) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // If today is not checked yet, look at yesterday before breaking
        const todayStr = new Date().toISOString().split('T')[0];
        if (dStr === todayStr) {
          checkDate.setDate(checkDate.getDate() - 1);
          continue;
        }
        break;
      }
    }
    habit.streak = streak;
    if (streak > (habit.bestStreak || 0)) {
      habit.bestStreak = streak;
    }

    if (isNowDone) {
      window.Sound && window.Sound.playBloomChime();
      window.Gamification && window.Gamification.addXP(20, 'Habit completed');
      window.App.showToast(`Habit "${habit.name}" marked! +20 XP 🌸`, 'success', 'Habit Blooming');
    }

    this.saveHabits(habits);
  }

  addHabit(data) {
    if (!data.name || !data.name.trim()) {
      window.App.showToast('Please enter a habit name', 'warning', 'Missing Name');
      return;
    }

    const habits = this.getHabits();
    const newHabit = {
      id: 'h-' + Date.now(),
      name: data.name.trim(),
      category: data.category || 'Mindfulness',
      icon: data.icon || '🌸',
      streak: 0,
      bestStreak: 0,
      history: {}
    };

    habits.push(newHabit);
    this.saveHabits(habits);

    window.Gamification && window.Gamification.addXP(15, 'Created new habit');
    window.App.showToast(`Habit "${newHabit.name}" added!`, 'success', 'Habit Created');
  }

  deleteHabit(id) {
    const habits = this.getHabits().filter(h => h.id !== id);
    this.saveHabits(habits);
    window.App.showToast('Habit removed', 'info', 'Removed');
  }

  render() {
    const container = document.getElementById('habits-list-container');
    if (!container) return;

    const habits = this.getHabits();
    const todayStr = new Date().toISOString().split('T')[0];

    // Compute overall today's completion rate
    const todayCompletedCount = habits.filter(h => h.history && h.history[todayStr]).length;
    const overallRate = habits.length > 0 ? Math.round((todayCompletedCount / habits.length) * 100) : 0;

    const rateEl = document.getElementById('habits-today-rate');
    if (rateEl) rateEl.textContent = `${overallRate}%`;

    const activeEl = document.getElementById('habits-active-count');
    if (activeEl) activeEl.textContent = habits.length;

    // Generate last 14 days dates for the grid
    const daysArr = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      daysArr.push({
        dateStr: d.toISOString().split('T')[0],
        dayNum: d.getDate(),
        dayLetter: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()]
      });
    }

    let html = '';
    habits.forEach(habit => {
      html += `
        <div class="habit-row-item">
          <div class="habit-info-side">
            <div class="habit-icon-pill">${habit.icon || '🌸'}</div>
            <div class="habit-details">
              <h4>${escapeHTML(habit.name)}</h4>
              <div class="habit-streak-badge">
                <span>🔥 ${habit.streak || 0} day streak</span>
                <span style="color: var(--text-muted); font-size: 0.7rem; margin-left: 6px;">(Best: ${habit.bestStreak || 0})</span>
              </div>
            </div>
          </div>

          <div class="habit-days-grid">
            ${daysArr.map(day => {
              const isDone = habit.history && habit.history[day.dateStr];
              const isToday = day.dateStr === todayStr;
              return `
                <button class="habit-day-dot ${isDone ? 'completed' : ''} ${isToday ? 'today' : ''}" 
                        onclick="window.HabitTracker.toggleDay('${habit.id}', '${day.dateStr}')"
                        title="${day.dateStr}: ${isDone ? 'Completed' : 'Tap to mark'}">
                  ${day.dayLetter}
                </button>
              `;
            }).join('')}
          </div>

          <button class="btn-ghost" style="color: var(--text-muted); padding: 4px 8px;" onclick="window.HabitTracker.deleteHabit('${habit.id}')" title="Delete habit">
            🗑️
          </button>
        </div>
      `;
    });

    if (habits.length === 0) {
      html = `
        <div class="glass-panel text-center" style="padding: 3rem; text-align: center;">
          <div style="font-size: 3rem; margin-bottom: 0.8rem;">🌱</div>
          <h3>Build Meaningful Habits</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.2rem;">Cultivate morning meditation, hydration, reading, or movement.</p>
          <button class="btn btn-primary" onclick="window.HabitTracker.openAddHabitModal()">+ Add Your First Habit</button>
        </div>
      `;
    }

    container.innerHTML = html;
  }

  renderDashboardHabits() {
    const container = document.getElementById('dashboard-habits-quick-list');
    if (!container) return;

    const habits = this.getHabits();
    const todayStr = new Date().toISOString().split('T')[0];

    container.innerHTML = habits.slice(0, 4).map(h => {
      const isDone = h.history && h.history[todayStr];
      return `
        <div class="glass-card flex-between" style="padding: 0.75rem 1rem; margin-bottom: 0.5rem;">
          <div class="flex" style="align-items: center; gap: 0.75rem;">
            <span style="font-size: 1.2rem;">${h.icon || '🌸'}</span>
            <div>
              <div style="font-weight: 600; font-size: 0.88rem; color: var(--text-primary); ${isDone ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
                ${escapeHTML(h.name)}
              </div>
              <div style="font-size: 0.72rem; color: var(--gold); font-weight: 600;">🔥 ${h.streak || 0} days</div>
            </div>
          </div>
          <button class="task-check-btn ${isDone ? 'completed' : ''}" 
                  onclick="window.HabitTracker.toggleDay('${h.id}', '${todayStr}')"
                  style="width: 26px; height: 26px;">
            ${isDone ? '✓' : ''}
          </button>
        </div>
      `;
    }).join('');
  }

  openAddHabitModal() {
    const name = prompt('Enter habit name (e.g. 15m Morning Meditation):');
    if (!name || !name.trim()) return;

    const icon = prompt('Choose an emoji icon (e.g. 🧘‍♀️, 📖, 💧, 🌿, ✍️):', '🌸');
    const category = prompt('Category (Mindfulness, Wellness, Learning, Productivity, Fitness):', 'Mindfulness');

    this.addHabit({
      name,
      icon,
      category
    });
  }
}

window.HabitTracker = new HabitTracker();
