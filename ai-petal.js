/* ==========================================================================
   FORGET-ME-NOT PLANNER — "PETAL" SMART SUGGESTIONS ENGINE
   Intelligent Personal Assistant & Reorganizer for Unfinished Tasks
   ========================================================================== */

class PetalAssistant {
  constructor() {
    this.init();
  }

  init() {
    this.evaluateSuggestions();
    window.Store.subscribe('tasks', () => this.evaluateSuggestions());
    window.Store.subscribe('assignments', () => this.evaluateSuggestions());
    window.Store.subscribe('dailyPlanner', () => this.evaluateSuggestions());
  }

  evaluateSuggestions() {
    const container = document.getElementById('petal-suggestions-card');
    if (!container) return;

    const tasks = window.Store.get('tasks') || [];
    const assignments = window.Store.get('assignments') || [];
    const daily = window.Store.get('dailyPlanner') || {};
    const todayStr = new Date().toISOString().split('T')[0];

    const overdueTasks = tasks.filter(t => !t.completed && t.dueDate && t.dueDate < todayStr);
    const urgentAssignments = assignments.filter(a => {
      if (a.status === 'Graded' || a.status === 'Submitted') return false;
      if (!a.dueDate) return false;
      const diff = Math.round((new Date(a.dueDate) - new Date(todayStr)) / 86400000);
      return diff <= 3 && diff >= 0;
    });

    let suggestion = null;

    if (overdueTasks.length > 0) {
      const topOverdue = overdueTasks[0];
      suggestion = {
        title: `Gentle Reminder: "${topOverdue.title.slice(0, 30)}..." is Overdue`,
        text: `You have ${overdueTasks.length} unfinished task${overdueTasks.length > 1 ? 's' : ''} from earlier. Would you like to reschedule ${overdueTasks.length === 1 ? 'it' : 'them'} to today so your mind remains clear and unburdened?`,
        primaryBtn: {
          label: '📅 Reschedule to Today',
          action: () => this.rescheduleOverdueToToday(overdueTasks)
        },
        secondaryBtn: {
          label: 'Mark Done',
          action: () => window.TaskManager.toggleComplete(topOverdue.id)
        }
      };
    } else if (urgentAssignments.length > 0) {
      const asg = urgentAssignments[0];
      suggestion = {
        title: `Academic Focus: ${asg.course} Deadline in ${asg.dueDate === todayStr ? 'Today' : '3 Days'}`,
        text: `"${asg.title}" has a weight of ${asg.weight}%. Petal recommends initiating a 25-minute Pomodoro block to outline the next milestone.`,
        primaryBtn: {
          label: '⏱️ Start Focus Session',
          action: () => {
            window.App.navigateTo('pomodoro');
            window.PomodoroTimer.start();
          }
        },
        secondaryBtn: {
          label: 'View Assignment',
          action: () => window.App.navigateTo('assignments')
        }
      };
    } else if ((daily.waterGlasses || 0) < 4) {
      suggestion = {
        title: 'Mindful Sanctuary: Nourish & Hydrate',
        text: `You have tracked ${daily.waterGlasses || 0} of 8 water glasses today. A tall glass of fresh water enhances neural clarity and restores inner calm.`,
        primaryBtn: {
          label: '💧 Drink Glass Now',
          action: () => window.DailyPlanner.setWaterGlasses((daily.waterGlasses || 0) + 1)
        },
        secondaryBtn: {
          label: 'Daily Reflection',
          action: () => window.App.navigateTo('daily-planner')
        }
      };
    } else {
      suggestion = {
        title: 'Flow & Serenity: You Are Perfectly on Track',
        text: 'All urgent matters are organized with grace. Consider taking 10 minutes to write a journal entry or enjoy a peaceful botanical pause.',
        primaryBtn: {
          label: '✍️ Write Journal',
          action: () => window.App.navigateTo('journal')
        },
        secondaryBtn: {
          label: 'Check Goals',
          action: () => window.App.navigateTo('goals')
        }
      };
    }

    this.renderSuggestion(suggestion);
  }

  rescheduleOverdueToToday(tasksList) {
    const todayStr = new Date().toISOString().split('T')[0];
    const allTasks = window.Store.get('tasks') || [];

    tasksList.forEach(t => {
      const target = allTasks.find(item => item.id === t.id);
      if (target) {
        target.dueDate = todayStr;
      }
    });

    window.Store.set('tasks', allTasks);
    window.Sound && window.Sound.playBloomChime();
    window.App.showToast('Overdue tasks gracefully rescheduled to Today!', 'success', '🌸 Petal Reorganized');
  }

  renderSuggestion(s) {
    const container = document.getElementById('petal-suggestions-card');
    if (!container) return;

    window._petalPrimaryAction = s.primaryBtn ? s.primaryBtn.action : null;
    window._petalSecondaryAction = s.secondaryBtn ? s.secondaryBtn.action : null;

    container.innerHTML = `
      <div class="petal-suggestion-box">
        <div class="petal-avatar">🌸</div>
        <div class="petal-content">
          <div class="petal-title">
            <span>Petal Suggestion</span>
            <span style="font-weight: 400; color: var(--text-muted); font-size: 0.75rem;">· Intelligent Organizer</span>
          </div>
          <div style="font-weight: 700; color: var(--text-primary); font-size: 0.92rem; margin-bottom: 0.2rem;">
            ${escapeHTML(s.title)}
          </div>
          <div class="petal-text">${escapeHTML(s.text)}</div>
          <div class="petal-actions">
            ${s.primaryBtn ? `
              <button class="btn btn-primary btn-sm" onclick="window._petalPrimaryAction && window._petalPrimaryAction()">
                ${s.primaryBtn.label}
              </button>
            ` : ''}
            ${s.secondaryBtn ? `
              <button class="btn btn-secondary btn-sm" onclick="window._petalSecondaryAction && window._petalSecondaryAction()">
                ${s.secondaryBtn.label}
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }
}

window.PetalAssistant = new PetalAssistant();
