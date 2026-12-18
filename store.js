/* ==========================================================================
   FORGET-ME-NOT PLANNER — DATA STORE & PERSISTENCE ENGINE
   Accurate, User-Specific Reactive LocalStorage Store
   Zero fake data, zero fake progress. 100% authentic user data.
   ========================================================================== */

window.escapeHTML = function(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
};

const DEFAULT_STATE = {
  profile: {
    name: 'Guest',
    role: 'Productivity Planner',
    motto: 'Never forget what matters.',
    avatar: '🌸',
    xp: 0,
    level: 1,
    levelTitle: 'Gentle Seedling',
    streak: 0,
    bestStreak: 0,
    lastActiveDate: null
  },
  settings: {
    theme: 'lavender',
    mode: 'light',
    accent: '#8372b6',
    petals: true,
    sounds: true,
    language: 'en',
    pomodoroWork: 25,
    pomodoroShort: 5,
    pomodoroLong: 15,
    autoBreaks: false
  },
  tasks: [],
  dailyPlanner: {
    topPriorities: [
      { text: '', done: false },
      { text: '', done: false },
      { text: '', done: false }
    ],
    waterGlasses: 0,
    gratitude: ['', '', ''],
    reflection: '',
    hourlySchedule: []
  },
  weeklyFocus: '',
  assignments: [],
  studySchedule: [],
  habits: [],
  goals: [],
  journalEntries: [],
  challenges: [
    {
      id: 'c-1',
      title: '🌸 Morning Primacy',
      desc: 'Complete your highest priority task before noon.',
      xp: 60,
      completed: false,
      claimed: false
    },
    {
      id: 'c-2',
      title: '💧 Pure Hydration Bloom',
      desc: 'Drink at least 6 glasses of pure water today.',
      xp: 40,
      completed: false,
      claimed: false
    },
    {
      id: 'c-3',
      title: '⏱️ Deep Flow Master',
      desc: 'Complete 2 full Pomodoro focus sessions today.',
      xp: 75,
      completed: false,
      claimed: false
    }
  ],
  badges: [
    { id: 'b-1', name: 'First Seed', desc: 'Created your first task in Forget-Me-Not Planner.', icon: '🌱', unlocked: false, unlockedAt: null },
    { id: 'b-2', name: '7-Day Blooming Streak', desc: 'Maintain 7 consecutive days of meaningful organization.', icon: '🌸', unlocked: false, unlockedAt: null },
    { id: 'b-3', name: 'Focus Alchemist', desc: 'Complete 10 Pomodoro focus sessions.', icon: '⏱️', unlocked: false, unlockedAt: null },
    { id: 'b-4', name: 'Mindful Soul', desc: 'Pen 5 reflective journal entries.', icon: '✍️', unlocked: false, unlockedAt: null },
    { id: 'b-5', name: 'Hydration Goddess', desc: 'Track 8 glasses of water in a single day.', icon: '💧', unlocked: false, unlockedAt: null },
    { id: 'b-6', name: 'Grand Scholar', desc: 'Achieve a 90%+ grade on an academic assignment.', icon: '🎓', unlocked: false, unlockedAt: null },
    { id: 'b-7', name: 'Centurion Streak', desc: 'Maintain a 30-day streak of daily productivity.', icon: '✨', unlocked: false, unlockedAt: null },
    { id: 'b-8', name: 'Goal Crusher', desc: 'Complete all milestones of a major life goal.', icon: '🏆', unlocked: false, unlockedAt: null },
    { id: 'b-9', name: 'Master Architect', desc: 'Schedule 10 hourly study or planning timeblocks.', icon: '🏛️', unlocked: false, unlockedAt: null },
    { id: 'b-10', name: 'Floral Maven', desc: 'Reach Level 10 in the rewards system.', icon: '👑', unlocked: false, unlockedAt: null }
  ],
  pomodoroStats: {
    todaySessions: 0,
    todayMinutes: 0,
    totalSessions: 0,
    totalMinutes: 0
  },
  notifications: [
    {
      id: 'n-welcome',
      title: 'Welcome to Forget-Me-Not Planner',
      msg: 'Your planner is ready. Add your tasks, plan your schedule, and cultivate good habits.',
      time: 'Just now',
      unread: true,
      type: 'system'
    }
  ]
};

class PlannerStore {
  constructor() {
    this.subscribers = new Map();
    this.data = this.load();
  }

  getStorageKey() {
    const currentUserId = localStorage.getItem('forget_me_not_current_user_id_v2');
    if (currentUserId) {
      return `forget_me_not_user_data_${currentUserId}`;
    }
    return 'forget_me_not_guest_data_v1';
  }

  load() {
    try {
      const key = this.getStorageKey();
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored);
          const merged = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
          const hasActivity = (merged.tasks || []).length > 0 ||
            (merged.habits || []).length > 0 ||
            (merged.goals || []).length > 0 ||
            (merged.journalEntries || []).length > 0 ||
            (merged.assignments || []).length > 0 ||
            (merged.pomodoroStats && (merged.pomodoroStats.totalSessions || 0) > 0);
          if (!hasActivity && (merged.profile.xp || 0) === 0 && (merged.profile.streak || 0) <= 1) {
            merged.profile.streak = 0;
            merged.profile.bestStreak = 0;
            if (!merged.profile.lastActiveDate) merged.profile.lastActiveDate = null;
          }
          return merged;
      }
    } catch (e) {
      console.warn('Error loading planner data from localStorage', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  save() {
    try {
      const key = this.getStorageKey();
      localStorage.setItem(key, JSON.stringify(this.data));
    } catch (e) {
      console.error('Error saving planner data to localStorage', e);
    }
  }

  switchUser(user) {
    if (user) {
      const key = `forget_me_not_user_data_${user.id}`;
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          this.data = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(stored));
        } catch (e) {
          this.data = JSON.parse(JSON.stringify(DEFAULT_STATE));
        }
      } else {
        // Fresh state for this user
        this.data = JSON.parse(JSON.stringify(DEFAULT_STATE));
        this.data.profile.name = user.name;
        this.data.profile.role = user.role || 'Productivity Planner';
        this.data.profile.motto = user.motto || 'Never forget what matters.';
        this.data.profile.avatar = user.avatar || '🌸';
        this.save();
      }
    } else {
      // Guest mode
      this.data = this.load();
    }

    // Broadcast update to all components
    this.subscribers.forEach((callbacks, key) => {
      const val = this.data[key];
      callbacks.forEach(cb => {
        try { cb(val); } catch(err) { console.error(err); }
      });
    });
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    this.data[key] = value;
    this.save();
    this.emit(key, value);
  }

  update(key, updaterFn) {
    const current = this.data[key];
    const updated = updaterFn(current);
    this.data[key] = updated;
    this.save();
    this.emit(key, updated);
  }

  subscribe(key, callback) {
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set());
    }
    this.subscribers.get(key).add(callback);
    return () => {
      this.subscribers.get(key).delete(callback);
    };
  }

  emit(key, value) {
    if (this.subscribers.has(key)) {
      this.subscribers.get(key).forEach(cb => {
        try { cb(value); } catch (err) { console.error(err); }
      });
    }
  }

  exportJSON() {
    return JSON.stringify(this.data, null, 2);
  }

  importJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && typeof parsed === 'object') {
        this.data = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
        this.save();
        this.subscribers.forEach((callbacks, key) => {
          const val = this.data[key];
          callbacks.forEach(cb => cb(val));
        });
        return { success: true };
      }
    } catch (e) {
      return { success: false, error: e.message };
    }
    return { success: false, error: 'Invalid JSON format' };
  }

  resetToDefaults() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_STATE));
    const currentUser = window.AuthManager ? window.AuthManager.getCurrentUser() : null;
    if (currentUser) {
      this.data.profile.name = currentUser.name;
      this.data.profile.role = currentUser.role || 'Productivity Planner';
      this.data.profile.motto = currentUser.motto || 'Never forget what matters.';
      this.data.profile.avatar = currentUser.avatar || '🌸';
    }
    this.save();
    this.subscribers.forEach((callbacks, key) => {
      const val = this.data[key];
      callbacks.forEach(cb => cb(val));
    });
  }
}

// Global instance
window.Store = new PlannerStore();
