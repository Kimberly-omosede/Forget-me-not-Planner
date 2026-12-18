/* ==========================================================================
   FORGET-ME-NOT PLANNER — GOAL-SETTING CENTRE MODULE
   Long & Short-term Goals, "Why it matters", Milestones & Progress Bars
   ========================================================================== */

class GoalSettingCentre {
  constructor() {
    this.currentCategory = 'all';
    this.init();
  }

  init() {
    this.render();
    window.Store.subscribe('goals', () => this.render());
  }

  getGoals() {
    return window.Store.get('goals') || [];
  }

  saveGoals(goals) {
    window.Store.set('goals', goals);
  }

  toggleMilestone(goalId, mIdx) {
    const goals = this.getGoals();
    const goal = goals.find(g => g.id === goalId);
    if (!goal || !goal.milestones || !goal.milestones[mIdx]) return;

    goal.milestones[mIdx].done = !goal.milestones[mIdx].done;

    // Check if all milestones are achieved
    const allDone = goal.milestones.every(m => m.done);
    if (allDone && goal.status !== 'Achieved') {
      goal.status = 'Achieved';
      window.Sound && window.Sound.playFanfare();
      window.Gamification && window.Gamification.addXP(100, 'Goal Achieved!');
      window.App.showToast(`🏆 Goal Achieved: "${goal.title}"! +100 XP`, 'achievement', 'Goal Crusher');
    } else if (!allDone && goal.status === 'Achieved') {
      goal.status = 'In Progress';
    } else if (goal.milestones[mIdx].done) {
      window.Sound && window.Sound.playBloomChime();
      window.Gamification && window.Gamification.addXP(25, 'Milestone completed');
      window.App.showToast(`Milestone completed! +25 XP`, 'success', '🌸 Progress Made');
    }

    this.saveGoals(goals);
  }

  addMilestone(goalId) {
    const text = prompt('Enter new milestone description:');
    if (!text || !text.trim()) return;

    const goals = this.getGoals();
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    if (!goal.milestones) goal.milestones = [];
    goal.milestones.push({ text: text.trim(), done: false });
    this.saveGoals(goals);
    window.App.showToast('Milestone added', 'success', 'Saved');
  }

  addGoal(data) {
    if (!data.title || !data.title.trim()) {
      window.App.showToast('Please enter a goal title', 'warning', 'Missing Title');
      return;
    }

    const goals = this.getGoals();
    const newGoal = {
      id: 'g-' + Date.now(),
      title: data.title.trim(),
      category: data.category || 'Career',
      targetDate: data.targetDate || '',
      why: data.why ? data.why.trim() : '',
      status: 'In Progress',
      milestones: data.milestones || []
    };

    goals.unshift(newGoal);
    this.saveGoals(goals);

    window.Gamification && window.Gamification.addXP(30, 'Created a new goal');
    window.App.showToast(`Goal "${newGoal.title}" created!`, 'success', 'Goal Set');
  }

  deleteGoal(id) {
    const goals = this.getGoals().filter(g => g.id !== id);
    this.saveGoals(goals);
    window.App.showToast('Goal removed', 'info', 'Removed');
  }

  filterCategory(cat) {
    this.currentCategory = cat;
    document.querySelectorAll('.goal-filter-chip').forEach(c => {
      c.classList.toggle('active', c.getAttribute('data-cat') === cat);
    });
    this.render();
  }

  render() {
    const container = document.getElementById('goals-grid-container');
    if (!container) return;

    let goals = this.getGoals();
    if (this.currentCategory !== 'all') {
      goals = goals.filter(g => g.category === this.currentCategory);
    }

    if (goals.length === 0) {
      container.innerHTML = `
        <div class="glass-panel text-center" style="grid-column: 1 / -1; padding: 3rem; text-align: center;">
          <div style="font-size: 3rem; margin-bottom: 0.8rem;">✨</div>
          <h3>Dream Big, Plan Beautifully</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.2rem;">Define meaningful goals with milestones that inspire daily action.</p>
          <button class="btn btn-primary" onclick="window.GoalSettingCentre.openGoalModal()">+ Create New Goal</button>
        </div>
      `;
      return;
    }

    container.innerHTML = goals.map(goal => {
      const milestones = goal.milestones || [];
      const doneCount = milestones.filter(m => m.done).length;
      const pct = milestones.length > 0 ? Math.round((doneCount / milestones.length) * 100) : 0;

      return `
        <div class="glass-panel goal-card">
          <div>
            <div class="goal-header-row">
              <span class="badge badge-lavender">${escapeHTML(goal.category)}</span>
              <span class="badge ${goal.status === 'Achieved' ? 'badge-low' : 'badge-gold'}">${goal.status}</span>
            </div>

            <h4 class="goal-title">${escapeHTML(goal.title)}</h4>
            ${goal.why ? `<div class="goal-why-statement">"${escapeHTML(goal.why)}"</div>` : ''}

            <div class="goal-milestones-list">
              <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.3rem;">
                Key Milestones (${doneCount}/${milestones.length})
              </div>
              ${milestones.map((m, mIdx) => `
                <div class="milestone-item">
                  <button class="task-check-btn ${m.done ? 'completed' : ''}" 
                          onclick="window.GoalSettingCentre.toggleMilestone('${goal.id}', ${mIdx})"
                          style="width: 20px; height: 20px; font-size: 0.7rem;">
                    ${m.done ? '✓' : ''}
                  </button>
                  <span style="flex: 1; ${m.done ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
                    ${escapeHTML(m.text)}
                  </span>
                </div>
              `).join('')}

              <button class="btn btn-ghost btn-sm" style="font-size: 0.75rem; color: var(--primary); padding: 4px 0; align-self: flex-start;"
                      onclick="window.GoalSettingCentre.addMilestone('${goal.id}')">
                + Add Milestone
              </button>
            </div>
          </div>

          <div class="goal-progress-wrap">
            <div class="goal-progress-meta">
              <span>Target: ${goal.targetDate || 'Ongoing'}</span>
              <span class="gold-text">${pct}% Complete</span>
            </div>
            <div class="stat-progress-bar">
              <div class="stat-progress-fill" style="width: ${pct}%;"></div>
            </div>

            <div class="flex-between" style="margin-top: 1rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted);">
                ${milestones.length} milestone${milestones.length === 1 ? '' : 's'}
              </span>
              <button class="btn-ghost" style="color: var(--status-urgent); font-size: 0.85rem; padding: 2px 6px;"
                      onclick="window.GoalSettingCentre.deleteGoal('${goal.id}')" title="Delete Goal">
                🗑️
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  openGoalModal() {
    const modal = document.getElementById('goal-modal-backdrop');
    if (modal) modal.classList.add('show');
  }

  closeGoalModal() {
    const modal = document.getElementById('goal-modal-backdrop');
    if (modal) modal.classList.remove('show');
  }

  saveGoalFromModal() {
    const title = document.getElementById('modal-goal-title').value;
    const category = document.getElementById('modal-goal-category').value;
    const targetDate = document.getElementById('modal-goal-date').value;
    const why = document.getElementById('modal-goal-why').value;
    const m1 = document.getElementById('modal-goal-m1').value;
    const m2 = document.getElementById('modal-goal-m2').value;
    const m3 = document.getElementById('modal-goal-m3').value;

    if (!title.trim()) {
      window.App.showToast('Please enter a goal title', 'warning', 'Missing Title');
      return;
    }

    const milestones = [];
    if (m1.trim()) milestones.push({ text: m1.trim(), done: false });
    if (m2.trim()) milestones.push({ text: m2.trim(), done: false });
    if (m3.trim()) milestones.push({ text: m3.trim(), done: false });

    this.addGoal({
      title,
      category,
      targetDate,
      why,
      milestones
    });

    this.closeGoalModal();
  }
}

window.GoalSettingCentre = new GoalSettingCentre();
