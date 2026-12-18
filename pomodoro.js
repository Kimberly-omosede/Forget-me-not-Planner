/* ==========================================================================
   FORGET-ME-NOT PLANNER — POMODORO FOCUS TIMER MODULE
   Circular SVG Timer, Task Integration, Ambient Soundscapes & Focus Stats
   ========================================================================== */

class PomodoroTimer {
  constructor() {
    this.mode = 'focus'; // 'focus', 'shortBreak', 'longBreak'
    this.totalSeconds = 25 * 60;
    this.remainingSeconds = 25 * 60;
    this.isRunning = false;
    this.timerInterval = null;
    this.selectedTaskId = null;
    this.currentAmbient = null;

    this.init();
  }

  init() {
    this.updateTaskSelector();
    this.updateDisplay();
    this.renderStats();

    window.Store.subscribe('tasks', () => this.updateTaskSelector());
    window.Store.subscribe('pomodoroStats', () => this.renderStats());
  }

  getDurationForMode(m) {
    const s = window.Store.get('settings') || {};
    if (m === 'focus') return (s.pomodoroWork || 25) * 60;
    if (m === 'shortBreak') return (s.pomodoroShort || 5) * 60;
    if (m === 'longBreak') return (s.pomodoroLong || 15) * 60;
    return 25 * 60;
  }

  setMode(newMode) {
    this.pause();
    this.mode = newMode;
    this.totalSeconds = this.getDurationForMode(newMode);
    this.remainingSeconds = this.totalSeconds;

    document.querySelectorAll('.pomodoro-mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === newMode);
    });

    const phaseLabel = document.getElementById('timer-phase-label');
    if (phaseLabel) {
      if (newMode === 'focus') phaseLabel.textContent = 'Deep Focus';
      else if (newMode === 'shortBreak') phaseLabel.textContent = 'Gentle Rest';
      else phaseLabel.textContent = 'Long Restoration';
    }

    this.updateDisplay();
  }

  toggleStart() {
    if (this.isRunning) {
      this.pause();
    } else {
      this.start();
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;

    const startBtn = document.getElementById('timer-start-btn');
    if (startBtn) {
      startBtn.innerHTML = '<span>⏸</span> Pause';
      startBtn.classList.remove('btn-primary');
      startBtn.classList.add('btn-secondary');
    }

    this.timerInterval = setInterval(() => {
      this.tick();
    }, 1000);
  }

  pause() {
    this.isRunning = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    const startBtn = document.getElementById('timer-start-btn');
    if (startBtn) {
      startBtn.innerHTML = '<span>▶</span> Begin Focus';
      startBtn.classList.remove('btn-secondary');
      startBtn.classList.add('btn-primary');
    }
  }

  reset() {
    this.pause();
    this.remainingSeconds = this.totalSeconds;
    this.updateDisplay();
  }

  skip() {
    this.pause();
    if (this.mode === 'focus') {
      this.setMode('shortBreak');
    } else {
      this.setMode('focus');
    }
  }

  tick() {
    if (this.remainingSeconds > 0) {
      this.remainingSeconds--;
      this.updateDisplay();
    } else {
      this.completeSession();
    }
  }

  completeSession() {
    this.pause();
    window.Sound && window.Sound.playZenBowl();

    if (this.mode === 'focus') {
      // Log session
      const stats = window.Store.get('pomodoroStats') || { todaySessions: 0, todayMinutes: 0, totalSessions: 0, totalMinutes: 0 };
      const minutesFocused = Math.round(this.totalSeconds / 60);

      stats.todaySessions = (stats.todaySessions || 0) + 1;
      stats.todayMinutes = (stats.todayMinutes || 0) + minutesFocused;
      stats.totalSessions = (stats.totalSessions || 0) + 1;
      stats.totalMinutes = (stats.totalMinutes || 0) + minutesFocused;
      window.Store.set('pomodoroStats', stats);

      // Reward XP
      window.Gamification && window.Gamification.addXP(50, 'Completed Pomodoro session');
      window.App.showToast(`✨ Focus block completed (${minutesFocused}m)! +50 XP. Time for a gentle stretch.`, 'achievement', 'Mindful Focus');

      // Switch to break
      this.setMode('shortBreak');
    } else {
      window.App.showToast('Break concluded. Ready to bloom in your next focus block?', 'info', 'Rest Complete');
      this.setMode('focus');
    }
  }

  updateDisplay() {
    const mins = Math.floor(this.remainingSeconds / 60);
    const secs = this.remainingSeconds % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const display = document.getElementById('timer-time-display');
    if (display) display.textContent = formatted;

    // Document title update
    if (this.isRunning) {
      document.title = `(${formatted}) ${this.mode === 'focus' ? '🌸 Focus' : '☕ Rest'} · Forget-Me-Not`;
    } else {
      document.title = 'Forget-Me-Not Planner 🌸';
    }

    // SVG Circle progress
    const circle = document.getElementById('timer-progress-svg-circle');
    if (circle) {
      const radius = 120;
      const circumference = 2 * Math.PI * radius;
      const progress = (this.totalSeconds - this.remainingSeconds) / this.totalSeconds;
      const offset = circumference - (progress * circumference);
      circle.style.strokeDashoffset = offset;
    }
  }

  updateTaskSelector() {
    const select = document.getElementById('timer-task-select');
    if (!select) return;

    const tasks = (window.Store.get('tasks') || []).filter(t => !t.completed);
    let opts = '<option value="">-- Choose task to focus on --</option>';
    tasks.forEach(t => {
      opts += `<option value="${t.id}" ${t.id === this.selectedTaskId ? 'selected' : ''}>${escapeHTML(t.title)}</option>`;
    });
    select.innerHTML = opts;
  }

  onSelectTask(taskId) {
    this.selectedTaskId = taskId || null;
  }

  toggleAmbient(type) {
    const buttons = document.querySelectorAll('.ambient-track-btn');

    if (this.currentAmbient === type) {
      // Turn off
      window.Sound.stopAmbient();
      this.currentAmbient = null;
      buttons.forEach(b => b.classList.remove('playing'));
    } else {
      // Turn on
      window.Sound.startAmbient(type);
      this.currentAmbient = type;
      buttons.forEach(b => {
        b.classList.toggle('playing', b.getAttribute('data-sound') === type);
      });
      window.App.showToast(`Ambient Soundscape: ${type.toUpperCase()}`, 'info', 'Sound Active');
    }
  }

  renderStats() {
    const stats = window.Store.get('pomodoroStats') || { todaySessions: 0, todayMinutes: 0 };
    const sessionsEl = document.getElementById('pomodoro-stat-sessions');
    const minutesEl = document.getElementById('pomodoro-stat-minutes');

    if (sessionsEl) sessionsEl.textContent = stats.todaySessions || 0;
    if (minutesEl) minutesEl.textContent = `${stats.todayMinutes || 0}m`;
  }
}

window.PomodoroTimer = new PomodoroTimer();
