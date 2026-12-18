/* ==========================================================================
   FORGET-ME-NOT PLANNER — DAILY PLANNER MODULE
   Hourly Time-blocking (06:00 - 22:00), Top 3 Priorities,
   Water Intake Tracker, Gratitude Prompts & Daily Reflection
   ========================================================================== */

class DailyPlanner {
  constructor() {
    this.currentDate = new Date();
    this.init();
  }

  init() {
    this.render();
    window.Store.subscribe('dailyPlanner', () => this.render());
  }

  getData() {
    return window.Store.get('dailyPlanner') || {
      topPriorities: [],
      waterGlasses: 0,
      gratitude: ['', '', ''],
      reflection: '',
      hourlySchedule: []
    };
  }

  saveData(data) {
    window.Store.set('dailyPlanner', data);
  }

  togglePriority(idx) {
    const data = this.getData();
    if (data.topPriorities[idx]) {
      data.topPriorities[idx].done = !data.topPriorities[idx].done;
      if (data.topPriorities[idx].done) {
        window.Sound && window.Sound.playBloomChime();
        window.Gamification && window.Gamification.addXP(25, 'Completed top daily priority');
        window.App.showToast('Top priority accomplished! +25 XP', 'success', '🌸 Focus Mastery');
      }
      this.saveData(data);
    }
  }

  updatePriorityText(idx, newText) {
    const data = this.getData();
    if (data.topPriorities[idx]) {
      data.topPriorities[idx].text = newText;
      this.saveData(data);
    }
  }

  setWaterGlasses(num) {
    const data = this.getData();
    data.waterGlasses = num;
    this.saveData(data);

    window.Sound && window.Sound.playWaterDrop();

    if (num === 8) {
      window.Sound && window.Sound.playFanfare();
      window.Gamification && window.Gamification.addXP(40, 'Hydration goal achieved');
      window.App.showToast('Hydration Goal Reached! 8/8 glasses. Glowing wellness! 💧🌸', 'achievement', 'Hydration Goddess');
    }
  }

  saveGratitude(idx, text) {
    const data = this.getData();
    if (!data.gratitude) data.gratitude = ['', '', ''];
    data.gratitude[idx] = text;
    this.saveData(data);
  }

  saveReflection(text) {
    const data = this.getData();
    data.reflection = text;
    this.saveData(data);
  }

  addScheduleItem(hourTime) {
    const title = prompt(`Add schedule entry for ${hourTime}:`, '');
    if (!title || !title.trim()) return;

    const data = this.getData();
    if (!data.hourlySchedule) data.hourlySchedule = [];

    const existingIdx = data.hourlySchedule.findIndex(s => s.time === hourTime);
    if (existingIdx !== -1) {
      data.hourlySchedule[existingIdx].title = title.trim();
    } else {
      data.hourlySchedule.push({
        time: hourTime,
        title: title.trim(),
        category: 'Personal'
      });
      data.hourlySchedule.sort((a, b) => a.time.localeCompare(b.time));
    }

    this.saveData(data);
    window.App.showToast(`Scheduled: ${title} at ${hourTime}`, 'info', 'Time Blocked');
  }

  removeScheduleItem(hourTime) {
    const data = this.getData();
    if (!data.hourlySchedule) return;
    data.hourlySchedule = data.hourlySchedule.filter(s => s.time !== hourTime);
    this.saveData(data);
  }

  render() {
    const data = this.getData();

    // 1. Render Top Priorities
    const priorityContainers = [
      document.getElementById('daily-priorities-list'),
      document.getElementById('dashboard-daily-priorities-list')
    ];

    const prioritiesHtml = (data.topPriorities || []).map((item, idx) => `
      <div class="priority-item-row" style="${item.done ? 'opacity: 0.6;' : ''}">
        <span class="priority-rank-badge">0${idx + 1}</span>
        <button class="task-check-btn ${item.done ? 'completed' : ''}" onclick="window.DailyPlanner.togglePriority(${idx})" style="width: 22px; height: 22px;">
          ${item.done ? '✓' : ''}
        </button>
        <input type="text" class="form-input" style="border: none; background: transparent; padding: 0.2rem 0.5rem; font-weight: 500; ${item.done ? 'text-decoration: line-through;' : ''}" 
               value="${escapeHTML(item.text)}" 
               onchange="window.DailyPlanner.updatePriorityText(${idx}, this.value)" 
               placeholder="Set daily priority #${idx + 1}...">
      </div>
    `).join('');

    priorityContainers.forEach(container => {
      if (container) {
        container.innerHTML = prioritiesHtml;
      }
    });

    // 2. Render Water Glasses
    const waterRow = document.getElementById('water-glasses-row');
    if (waterRow) {
      const glassesCount = data.waterGlasses || 0;
      let cupsHtml = '';
      for (let i = 1; i <= 8; i++) {
        const isFilled = i <= glassesCount;
        cupsHtml += `
          <button class="water-cup-btn ${isFilled ? 'filled' : ''}" 
                  onclick="window.DailyPlanner.setWaterGlasses(${i})" 
                  title="${i} of 8 Glasses (Click to fill up to ${i})">
            💧
          </button>
        `;
      }
      waterRow.innerHTML = cupsHtml;

      const waterLabel = document.getElementById('water-count-label');
      if (waterLabel) {
        waterLabel.textContent = `${glassesCount} of 8 Glasses (${Math.round((glassesCount / 8) * 100)}%)`;
      }

      const dashWaterCount = document.getElementById('dash-water-count');
      if (dashWaterCount) dashWaterCount.textContent = `${glassesCount} / 8`;
      const dashWaterPct = document.getElementById('dash-water-pct');
      if (dashWaterPct) dashWaterPct.textContent = `${Math.round((glassesCount / 8) * 100)}% of Daily Goal`;
    }

    // 3. Render Gratitude Inputs
    const gratitudeInputs = document.querySelectorAll('.gratitude-input-field');
    if (gratitudeInputs.length && data.gratitude) {
      gratitudeInputs.forEach((inp, idx) => {
        inp.value = data.gratitude[idx] || '';
      });
    }

    // 4. Render Reflection Textarea
    const refArea = document.getElementById('daily-reflection-text');
    if (refArea) {
      refArea.value = data.reflection || '';
    }

    // 5. Render Hourly Schedule Matrix (06:00 to 22:00)
    const scheduleContainer = document.getElementById('daily-hourly-schedule');
    if (scheduleContainer) {
      const hours = [
        '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', 
        '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', 
        '18:00', '19:00', '20:00', '21:00', '22:00'
      ];

      const scheduleMap = {};
      (data.hourlySchedule || []).forEach(s => {
        scheduleMap[s.time] = s;
      });

      scheduleContainer.innerHTML = hours.map(h => {
        const entry = scheduleMap[h];
        if (entry) {
          return `
            <div class="hourly-slot-row">
              <div class="time-label-col">${h}</div>
              <div class="time-event-card occupied">
                <div>
                  <span style="font-weight: 600; color: var(--text-primary); font-size: 0.9rem;">${escapeHTML(entry.title)}</span>
                  <span class="badge badge-lavender" style="margin-left: 0.6rem; font-size: 0.7rem;">${escapeHTML(entry.category || 'Focus')}</span>
                </div>
                <button class="btn-ghost" style="padding: 2px 6px; font-size: 0.8rem;" onclick="window.DailyPlanner.removeScheduleItem('${h}')" title="Clear slot">✕</button>
              </div>
            </div>
          `;
        } else {
          return `
            <div class="hourly-slot-row">
              <div class="time-label-col">${h}</div>
              <div class="time-event-card" onclick="window.DailyPlanner.addScheduleItem('${h}')">
                <span style="font-size: 0.82rem; color: var(--text-muted); font-style: italic;">+ Tap to block this hour</span>
              </div>
            </div>
          `;
        }
      }).join('');
    }
  }
}

window.DailyPlanner = new DailyPlanner();
