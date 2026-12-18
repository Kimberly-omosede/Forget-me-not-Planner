/* ==========================================================================
   FORGET-ME-NOT PLANNER — ACADEMIC HUB: ASSIGNMENTS & STUDY TIMETABLE
   Weight %, Deadlines, Statuses, Average Grade & Weekly Study Schedule
   ========================================================================== */

class AcademicHub {
  constructor() {
    this.init();
  }

  init() {
    this.renderAssignments();
    this.renderStudyTimetable();

    window.Store.subscribe('assignments', () => {
      this.renderAssignments();
    });

    window.Store.subscribe('studySchedule', () => {
      this.renderStudyTimetable();
    });
  }

  /* ==========================================================================
     ASSIGNMENTS LOGIC
     ========================================================================== */

  getAssignments() {
    return window.Store.get('assignments') || [];
  }

  saveAssignments(arr) {
    window.Store.set('assignments', arr);
  }

  addAssignment(data) {
    if (!data.title || !data.course) {
      window.App.showToast('Please provide course code and assignment title', 'warning', 'Missing Details');
      return;
    }

    const assignments = this.getAssignments();
    const newAsg = {
      id: 'asg-' + Date.now(),
      course: data.course.trim(),
      title: data.title.trim(),
      type: data.type || 'Assignment',
      dueDate: data.dueDate || new Date().toISOString().split('T')[0],
      weight: parseFloat(data.weight) || 10,
      priority: data.priority || 'medium',
      status: data.status || 'Not Started',
      grade: data.grade !== undefined && data.grade !== '' ? parseFloat(data.grade) : null,
      notes: data.notes || ''
    };

    assignments.push(newAsg);
    this.saveAssignments(assignments);

    window.Gamification && window.Gamification.addXP(20, 'Logged academic assignment');
    window.App.showToast(`Assignment "${newAsg.title}" added!`, 'success', 'Academic Tracker');
  }

  updateAssignmentStatus(id, newStatus) {
    const list = this.getAssignments();
    const item = list.find(a => a.id === id);
    if (!item) return;

    item.status = newStatus;
    if (newStatus === 'Graded' && item.grade === null) {
      const g = prompt('Enter grade received (0-100%):', '95');
      if (g) item.grade = parseFloat(g);
    }

    if (newStatus === 'Submitted' || newStatus === 'Graded') {
      window.Sound && window.Sound.playBloomChime();
      window.Gamification && window.Gamification.addXP(50, 'Completed academic assignment');
      window.App.showToast(`Bravo! "${item.title}" marked as ${newStatus}. +50 XP 🎓🌸`, 'achievement', 'Academic Success');
    }

    this.saveAssignments(list);
  }

  deleteAssignment(id) {
    const list = this.getAssignments().filter(a => a.id !== id);
    this.saveAssignments(list);
    window.App.showToast('Assignment removed', 'info', 'Removed');
  }

  renderAssignments() {
    const tableBody = document.getElementById('assignments-table-body');
    if (!tableBody) return;

    const list = this.getAssignments();
    const todayStr = new Date().toISOString().split('T')[0];

    // Compute metrics
    const pending = list.filter(a => a.status !== 'Graded' && a.status !== 'Submitted');
    const gradedItems = list.filter(a => a.grade !== null);
    
    let avgGrade = 0;
    if (gradedItems.length > 0) {
      const sum = gradedItems.reduce((acc, curr) => acc + curr.grade, 0);
      avgGrade = Math.round(sum / gradedItems.length);
    }

    const urgentDue = pending.filter(a => {
      if (!a.dueDate) return false;
      const diff = Math.round((new Date(a.dueDate) - new Date(todayStr)) / 86400000);
      return diff <= 7 && diff >= 0;
    }).length;

    // Update stats pills
    const pendingEl = document.getElementById('academic-pending-count');
    if (pendingEl) pendingEl.textContent = pending.length;

    const urgentEl = document.getElementById('academic-urgent-count');
    if (urgentEl) urgentEl.textContent = urgentDue;

    const avgEl = document.getElementById('academic-avg-grade');
    if (avgEl) avgEl.textContent = gradedItems.length > 0 ? `${avgGrade}%` : 'N/A';

    if (list.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            🌸 No assignments logged yet. Click "Add Assignment" to begin tracking courses.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = list.map(asg => {
      let countdown = '';
      let countdownClass = '';

      if (asg.dueDate) {
        const diff = Math.round((new Date(asg.dueDate) - new Date(todayStr)) / 86400000);
        if (asg.status === 'Graded' || asg.status === 'Submitted') {
          countdown = 'Done';
          countdownClass = 'badge-low';
        } else if (diff < 0) {
          countdown = `Overdue (${Math.abs(diff)}d)`;
          countdownClass = 'badge-urgent';
        } else if (diff === 0) {
          countdown = 'Due Today';
          countdownClass = 'badge-urgent';
        } else if (diff === 1) {
          countdown = 'Tomorrow';
          countdownClass = 'badge-high';
        } else {
          countdown = `In ${diff} days`;
          countdownClass = 'badge-medium';
        }
      }

      return `
        <tr class="assignment-row">
          <td>
            <span class="badge badge-lavender" style="font-weight: 700;">${escapeHTML(asg.course)}</span>
          </td>
          <td>
            <div style="font-weight: 600; color: var(--text-primary); font-size: 0.92rem;">${escapeHTML(asg.title)}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${escapeHTML(asg.type)}</div>
          </td>
          <td>
            <span class="badge badge-gold">${asg.weight}%</span>
          </td>
          <td>
            <div style="font-size: 0.85rem; font-weight: 500;">${asg.dueDate}</div>
            <span class="badge ${countdownClass}" style="margin-top: 3px; font-size: 0.7rem;">${countdown}</span>
          </td>
          <td>
            <span class="badge badge-${asg.priority}">${asg.priority.toUpperCase()}</span>
          </td>
          <td>
            <select class="form-select" style="padding: 0.3rem 0.6rem; font-size: 0.82rem; width: 130px;"
                    onchange="window.AcademicHub.updateAssignmentStatus('${asg.id}', this.value)">
              <option value="Not Started" ${asg.status === 'Not Started' ? 'selected' : ''}>Not Started</option>
              <option value="In Progress" ${asg.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Submitted" ${asg.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
              <option value="Graded" ${asg.status === 'Graded' ? 'selected' : ''}>Graded</option>
            </select>
            ${asg.grade !== null ? `<div style="font-size: 0.78rem; font-weight: 700; color: var(--primary); margin-top: 3px;">Score: ${asg.grade}%</div>` : ''}
          </td>
          <td>
            <button class="btn-ghost" style="color: var(--status-urgent); padding: 4px 8px;" onclick="window.AcademicHub.deleteAssignment('${asg.id}')" title="Delete">
              🗑️
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  /* ==========================================================================
     STUDY TIMETABLE LOGIC
     ========================================================================== */

  getStudySchedule() {
    return window.Store.get('studySchedule') || [];
  }

  saveStudySchedule(arr) {
    window.Store.set('studySchedule', arr);
  }

  addStudyBlock(data) {
    if (!data.subject || !data.day) {
      window.App.showToast('Please specify subject and day of week', 'warning', 'Incomplete');
      return;
    }

    const schedule = this.getStudySchedule();
    const newBlock = {
      id: 'ss-' + Date.now(),
      day: data.day,
      time: data.time || '10:00 - 12:00',
      subject: data.subject.trim(),
      location: data.location ? data.location.trim() : 'Study Room',
      color: data.color || 'lavender'
    };

    schedule.push(newBlock);
    this.saveStudySchedule(schedule);

    window.App.showToast(`Scheduled: ${newBlock.subject} on ${newBlock.day}`, 'success', 'Timetable Updated');
  }

  deleteStudyBlock(id) {
    const schedule = this.getStudySchedule().filter(s => s.id !== id);
    this.saveStudySchedule(schedule);
    window.App.showToast('Study session removed', 'info', 'Removed');
  }

  renderStudyTimetable() {
    const container = document.getElementById('study-timetable-grid');
    if (!container) return;

    const schedule = this.getStudySchedule();
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

    // Calculate total study sessions
    const totalSessions = schedule.length;
    const sessionCountEl = document.getElementById('study-total-sessions');
    if (sessionCountEl) sessionCountEl.textContent = `${totalSessions} blocks`;

    let html = '';
    days.forEach(day => {
      const items = schedule.filter(s => s.day === day);

      html += `
        <div class="glass-card" style="padding: 1.1rem; min-height: 220px; display: flex; flex-direction: column;">
          <div style="font-family: var(--font-serif); font-size: 1.1rem; font-weight: 700; color: var(--primary); border-bottom: 1px solid var(--surface-border-subtle); padding-bottom: 0.5rem; margin-bottom: 0.8rem; display: flex; justify-content: space-between; align-items: center;">
            <span>${day}</span>
            <span style="font-size: 0.72rem; color: var(--text-muted); font-family: var(--font-sans);">${items.length} classes</span>
          </div>

          <div style="flex: 1; display: flex; flex-direction: column; gap: 0.6rem;">
            ${items.map(item => `
              <div class="study-class-pill" style="border-left-color: var(--${item.color || 'primary'});">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                  <span class="study-class-title">${escapeHTML(item.subject)}</span>
                  <button onclick="window.AcademicHub.deleteStudyBlock('${item.id}')" style="background: none; border: none; font-size: 0.75rem; color: var(--text-muted); cursor: pointer;">✕</button>
                </div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 2px;">⏰ ${escapeHTML(item.time)}</div>
                <div class="study-class-location">📍 ${escapeHTML(item.location)}</div>
              </div>
            `).join('')}

            ${items.length === 0 ? `
              <div style="font-size: 0.8rem; color: var(--text-muted); font-style: italic; text-align: center; margin-top: 2rem;">
                Free study / revision day
              </div>
            ` : ''}
          </div>

          <button class="btn btn-ghost btn-sm" style="margin-top: 0.8rem; font-size: 0.75rem; color: var(--primary);"
                  onclick="window.AcademicHub.openAddBlockModal('${day}')">
            + Add Class / Study Block
          </button>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  openAddAssignmentModal() {
    const modal = document.getElementById('assignment-modal-backdrop');
    if (modal) modal.classList.add('show');
  }

  closeAddAssignmentModal() {
    const modal = document.getElementById('assignment-modal-backdrop');
    if (modal) modal.classList.remove('show');
  }

  saveAssignmentModal() {
    const course = document.getElementById('modal-asg-course').value;
    const title = document.getElementById('modal-asg-title').value;
    const type = document.getElementById('modal-asg-type').value;
    const dueDate = document.getElementById('modal-asg-date').value;
    const weight = document.getElementById('modal-asg-weight').value;
    const priority = document.getElementById('modal-asg-priority').value;

    if (!course || !title) {
      window.App.showToast('Please fill in Course Code and Title', 'warning', 'Required');
      return;
    }

    this.addAssignment({
      course,
      title,
      type,
      dueDate,
      weight,
      priority,
      status: 'Not Started'
    });

    this.closeAddAssignmentModal();
  }

  openAddBlockModal(defaultDay = 'Monday') {
    const subject = prompt(`Enter subject/class name for ${defaultDay}:`, '');
    if (!subject || !subject.trim()) return;

    const time = prompt('Enter time slot (e.g. 10:00 - 12:00):', '10:00 - 12:00');
    const location = prompt('Enter location or Zoom link:', 'Library / Hall A');

    this.addStudyBlock({
      day: defaultDay,
      subject,
      time,
      location,
      color: 'lavender'
    });
  }
}

window.AcademicHub = new AcademicHub();
