/* ==========================================================================
   FORGET-ME-NOT PLANNER — PRODUCTIVITY ANALYTICS ENGINE
   100% Accurate calculations based strictly on authentic user activity.
   No fake charts, no fake scores, no fabricated history.
   ========================================================================== */

class AnalyticsEngine {
  constructor() {
    this.init();
  }

  init() {
    this.render();
    window.Store.subscribe('tasks', () => this.render());
    window.Store.subscribe('habits', () => this.render());
    window.Store.subscribe('pomodoroStats', () => this.render());
  }

  computeMetrics() {
    const tasks = window.Store.get('tasks') || [];
    const habits = window.Store.get('habits') || [];
    const pomodoro = window.Store.get('pomodoroStats') || { todayMinutes: 0, totalMinutes: 0 };

    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;
    const taskRate = totalTasks > 0 ? (completedTasks / totalTasks) : 0;

    const todayStr = new Date().toISOString().split('T')[0];
    const completedHabitsToday = habits.filter(h => h.history && h.history[todayStr]).length;
    const habitRate = habits.length > 0 ? (completedHabitsToday / habits.length) : 0;

    const focusMinutes = pomodoro.todayMinutes || 0;
    const focusHours = focusMinutes / 60;
    const focusFactor = Math.min(focusHours / 2, 1); // 2 hours target

    let finalScore = 0;
    if (totalTasks > 0 || habits.length > 0 || focusMinutes > 0) {
      const composite = (taskRate * 0.5) + (habitRate * 0.3) + (focusFactor * 0.2);
      finalScore = Math.round(composite * 100);
    }

    return {
      finalScore,
      completedTasks,
      totalTasks,
      taskRatePct: Math.round(taskRate * 100),
      habitRatePct: Math.round(habitRate * 100),
      focusMinutes,
      totalFocusMinutes: pomodoro.totalMinutes || 0
    };
  }

  render() {
    const m = this.computeMetrics();

    // 1. Dashboard summary cards
    const dashScoreEl = document.getElementById('dash-productivity-score');
    if (dashScoreEl) dashScoreEl.textContent = `${m.finalScore}%`;

    const dashCompletedTasks = document.getElementById('dash-completed-tasks-count');
    if (dashCompletedTasks) dashCompletedTasks.textContent = `${m.completedTasks} / ${m.totalTasks}`;

    const dashTasksFill = document.getElementById('dash-tasks-progress-fill');
    if (dashTasksFill) dashTasksFill.style.width = `${m.taskRatePct}%`;

    // 2. Analytics page widgets
    const anaScoreEl = document.getElementById('analytics-score-big');
    if (anaScoreEl) anaScoreEl.textContent = `${m.finalScore}`;

    const anaTaskRate = document.getElementById('analytics-task-rate');
    if (anaTaskRate) anaTaskRate.textContent = `${m.taskRatePct}%`;

    const anaHabitRate = document.getElementById('analytics-habit-rate');
    if (anaHabitRate) anaHabitRate.textContent = `${m.habitRatePct}%`;

    const anaFocusMins = document.getElementById('analytics-focus-time');
    if (anaFocusMins) anaFocusMins.textContent = `${m.focusMinutes}m`;

    // 3. Render 7-day Activity SVG Bar Chart
    this.renderActivityBarChart();

    // 4. Render Category Donut Chart
    this.renderCategoryDonutChart();
  }

  renderActivityBarChart() {
    const container = document.getElementById('analytics-bar-chart-container');
    if (!container) return;

    const tasks = window.Store.get('tasks') || [];
    const completedTasks = tasks.filter(t => t.completed && t.completedAt);

    // Compute actual task counts for past 7 days
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const past7Days = [];
    const counts = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = dayLabels[d.getDay()];

      const count = completedTasks.filter(t => t.completedAt && t.completedAt.startsWith(dateStr)).length;
      past7Days.push(dayName);
      counts.push(count);
    }

    const maxVal = Math.max(...counts, 4);

    const svgWidth = 420;
    const svgHeight = 180;
    const barWidth = 32;
    const gap = (svgWidth - (barWidth * 7)) / 8;

    let barsSvg = '';
    counts.forEach((val, i) => {
      const h = val > 0 ? (val / maxVal) * 110 : 4; // minimum 4px baseline dot
      const x = gap + i * (barWidth + gap);
      const y = svgHeight - h - 30;

      barsSvg += `
        <g class="bar-group">
          <rect x="${x}" y="${y}" width="${barWidth}" height="${h}" rx="6" fill="${val > 0 ? 'url(#barGradient)' : 'var(--surface-tertiary)'}" />
          <text x="${x + barWidth / 2}" y="${svgHeight - 10}" text-anchor="middle" font-size="11" fill="var(--text-muted)" font-family="sans-serif">${past7Days[i]}</text>
          <text x="${x + barWidth / 2}" y="${y - 6}" text-anchor="middle" font-size="10" font-weight="700" fill="${val > 0 ? 'var(--primary)' : 'var(--text-muted)'}" font-family="sans-serif">${val}</text>
        </g>
      `;
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${svgWidth} ${svgHeight}" style="width: 100%; height: 100%;">
        <defs>
          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" />
            <stop offset="100%" stop-color="var(--secondary)" />
          </linearGradient>
        </defs>
        ${barsSvg}
      </svg>
    `;
  }

  renderCategoryDonutChart() {
    const container = document.getElementById('analytics-donut-chart-container');
    if (!container) return;

    const tasks = window.Store.get('tasks') || [];
    if (tasks.length === 0) {
      container.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--text-muted); text-align: center; padding: 1.5rem;">
          <div style="font-size: 2.2rem; margin-bottom: 0.5rem;">🌸</div>
          <p style="font-size: 0.88rem;">No tasks added yet.<br>Create tasks to see your category breakdown.</p>
        </div>
      `;
      return;
    }

    const counts = { Work: 0, Study: 0, Wellness: 0, Creative: 0, Personal: 0, Finance: 0 };
    tasks.forEach(t => {
      const cat = t.category || 'Personal';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const colors = {
      Work: '#8372b6',
      Study: '#cba258',
      Wellness: '#7da58e',
      Creative: '#e8a2a8',
      Personal: '#7ba5d8',
      Finance: '#e28a47'
    };

    const categories = Object.keys(counts).filter(cat => counts[cat] > 0);
    const total = categories.reduce((acc, cat) => acc + counts[cat], 0) || 1;

    const cx = 90;
    const cy = 90;
    const r = 60;
    const circumference = 2 * Math.PI * r;

    let accumulatedOffset = 0;
    let circlesSvg = '';

    categories.forEach(cat => {
      const count = counts[cat];
      const pct = count / total;
      const strokeLen = pct * circumference;
      const strokeGap = circumference - strokeLen;

      circlesSvg += `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
                stroke="${colors[cat] || '#8372b6'}"
                stroke-width="20"
                stroke-dasharray="${strokeLen} ${strokeGap}"
                stroke-dashoffset="${-accumulatedOffset}"
                transform="rotate(-90 ${cx} ${cy})" />
      `;
      accumulatedOffset += strokeLen;
    });

    const legendHtml = categories.map(cat => `
      <div style="display: flex; align-items: center; gap: 6px; font-size: 0.78rem; margin-bottom: 4px;">
        <span style="width: 10px; height: 10px; border-radius: 50%; background: ${colors[cat]}; display: inline-block;"></span>
        <span style="font-weight: 600; color: var(--text-primary);">${cat}</span>
        <span style="color: var(--text-muted);">(${counts[cat]})</span>
      </div>
    `).join('');

    container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 1.5rem; justify-content: center; height: 100%;">
        <svg width="180" height="180" viewBox="0 0 180 180">
          ${circlesSvg}
          <text x="90" y="86" text-anchor="middle" font-family="var(--font-serif)" font-size="22" font-weight="700" fill="var(--text-primary)">${total}</text>
          <text x="90" y="104" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-muted)" text-transform="uppercase">Tasks</text>
        </svg>
        <div style="display: flex; flex-direction: column;">
          ${legendHtml}
        </div>
      </div>
    `;
  }
}

window.AnalyticsEngine = new AnalyticsEngine();
