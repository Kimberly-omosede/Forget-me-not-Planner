/* ==========================================================================
   FORGET-ME-NOT PLANNER — GAMIFICATION & REWARDS ENGINE
   Daily Challenges, Streak Tracking, XP Level System & Floral Badges
   ========================================================================== */

const LEVEL_TIERS = [
  { level: 1, xp: 0, title: 'Gentle Seedling' },
  { level: 2, xp: 200, title: 'Fresh Sprout' },
  { level: 3, xp: 500, title: 'Budding Petal' },
  { level: 4, xp: 900, title: 'Blooming Luminary' },
  { level: 5, xp: 1400, title: 'Starlight Blossom' },
  { level: 6, xp: 2000, title: 'Floral Alchemist' },
  { level: 7, xp: 2800, title: 'Harmonious Sage' },
  { level: 8, xp: 3800, title: 'Botanical Queen' },
  { level: 9, xp: 5000, title: 'Master of Serenity' },
  { level: 10, xp: 6500, title: 'Forget-Me-Not Maven' }
];

class GamificationEngine {
  constructor() {
    this.init();
  }

  init() {
    this.checkStreakOnLoad();
    this.renderChallenges();
    this.renderBadges();
    this.updateHeaderProfilePills();

    window.Store.subscribe('profile', () => this.updateHeaderProfilePills());
    window.Store.subscribe('challenges', () => this.renderChallenges());
    window.Store.subscribe('badges', () => this.renderBadges());
  }

  checkStreakOnLoad() {
    const profile = window.Store.get('profile') || {};
    const todayStr = new Date().toISOString().split('T')[0];
    const lastActive = profile.lastActiveDate;

    if (!lastActive) {
      profile.lastActiveDate = todayStr;
      profile.streak = profile.streak || 0;
      profile.bestStreak = profile.bestStreak || 0;
      window.Store.set('profile', profile);
      return;
    }

    if (lastActive === todayStr) {
      // Already recorded today
      return;
    }

    const lastDate = new Date(lastActive);
    const today = new Date(todayStr);
    const diffDays = Math.round((today - lastDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Consecutive day!
      profile.streak = (profile.streak || 0) + 1;
      if (profile.streak > (profile.bestStreak || 0)) {
        profile.bestStreak = profile.streak;
      }
      profile.lastActiveDate = todayStr;
      window.Store.set('profile', profile);

      this.addXP(40, 'Daily streak continuation');
      window.App.showToast(`🔥 Streak continued! ${profile.streak} days active! +40 XP`, 'achievement', 'Streak Luminary');
    } else if (diffDays > 1) {
      // Missed days
      profile.streak = 1;
      profile.lastActiveDate = todayStr;
      window.Store.set('profile', profile);
    }
  }

  addXP(amount, reason = '') {
    const profile = window.Store.get('profile') || {};
    const oldXP = profile.xp || 0;
    const newXP = oldXP + amount;
    profile.xp = newXP;

    // Check level progression
    let currentTier = LEVEL_TIERS[0];
    let nextTier = LEVEL_TIERS[1];

    for (let i = 0; i < LEVEL_TIERS.length; i++) {
      if (newXP >= LEVEL_TIERS[i].xp) {
        currentTier = LEVEL_TIERS[i];
        nextTier = LEVEL_TIERS[i + 1] || null;
      }
    }

    const previousLevel = profile.level || 1;
    profile.level = currentTier.level;
    profile.levelTitle = currentTier.title;

    window.Store.set('profile', profile);

    if (currentTier.level > previousLevel) {
      // Leveled Up!
      window.Sound && window.Sound.playFanfare();
      window.App.showToast(`🎉 LEVEL UP! You reached Level ${currentTier.level}: "${currentTier.title}"!`, 'achievement', 'Ascended');
    }
  }

  claimChallenge(challengeId) {
    const challenges = window.Store.get('challenges') || [];
    const ch = challenges.find(c => c.id === challengeId);
    if (!ch || !ch.completed || ch.claimed) return;

    ch.claimed = true;
    window.Store.set('challenges', challenges);

    this.addXP(ch.xp, `Completed challenge: ${ch.title}`);
    window.Sound && window.Sound.playFanfare();
    window.App.showToast(`Claimed +${ch.xp} XP for ${ch.title}! 🌸`, 'achievement', 'Challenge Conquered');
  }

  checkChallengesOnTaskComplete(task) {
    const challenges = window.Store.get('challenges') || [];
    let updated = false;

    // Challenge 1: Morning Primacy
    const ch1 = challenges.find(c => c.id === 'c-1');
    if (ch1 && !ch1.completed) {
      const hour = new Date().getHours();
      if (hour < 12 && (task.priority === 'urgent' || task.priority === 'high')) {
        ch1.completed = true;
        updated = true;
        window.App.showToast('🌸 "Morning Primacy" challenge fulfilled! Claim your XP.', 'achievement', 'Challenge Ready');
      }
    }

    if (updated) {
      window.Store.set('challenges', challenges);
    }
  }

  unlockBadge(badgeId) {
    const badges = window.Store.get('badges') || [];
    const b = badges.find(item => item.id === badgeId);
    if (b && !b.unlocked) {
      b.unlocked = true;
      b.unlockedAt = new Date().toISOString().split('T')[0];
      window.Store.set('badges', badges);

      window.Sound && window.Sound.playFanfare();
      window.App.showToast(`🏆 New Badge Unlocked: "${b.name}"!`, 'achievement', 'Achievement');
    }
  }

  renderChallenges() {
    const container = document.getElementById('challenges-grid-container');
    if (!container) return;

    const challenges = window.Store.get('challenges') || [];

    container.innerHTML = challenges.map(ch => {
      let actionBtn = '';
      if (ch.claimed) {
        actionBtn = `<span class="badge badge-low" style="align-self: flex-start;">✓ Claimed</span>`;
      } else if (ch.completed) {
        actionBtn = `
          <button class="btn btn-gold btn-sm" onclick="window.Gamification.claimChallenge('${ch.id}')">
            ✨ Claim +${ch.xp} XP
          </button>
        `;
      } else {
        actionBtn = `<span style="font-size: 0.75rem; color: var(--text-muted); font-style: italic;">In Progress</span>`;
      }

      return `
        <div class="glass-panel challenge-card">
          <div class="flex-between" style="margin-bottom: 0.8rem;">
            <span class="challenge-xp-badge">+${ch.xp} XP</span>
            <span style="font-size: 1.2rem;">${ch.completed ? '🌸' : '🌱'}</span>
          </div>
          <h4 style="font-size: 1.05rem; margin-bottom: 0.35rem;">${escapeHTML(ch.title)}</h4>
          <p style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 1.2rem; line-height: 1.4;">
            ${escapeHTML(ch.desc)}
          </p>
          <div class="flex-between">
            ${actionBtn}
          </div>
        </div>
      `;
    }).join('');
  }

  renderBadges() {
    const container = document.getElementById('badges-grid-container');
    if (!container) return;

    const badges = window.Store.get('badges') || [];

    container.innerHTML = badges.map(b => `
      <div class="glass-card badge-item-card ${b.unlocked ? '' : 'locked'}" 
           onclick="window.Gamification.inspectBadge('${b.id}')"
           title="${escapeHTML(b.name)}: ${escapeHTML(b.desc)}">
        <div class="badge-icon-disc">
          ${b.icon || '🌸'}
        </div>
        <div class="badge-name">${escapeHTML(b.name)}</div>
        <div class="badge-status">${b.unlocked ? `Unlocked ${b.unlockedAt || ''}` : '🔒 Locked'}</div>
      </div>
    `).join('');
  }

  inspectBadge(badgeId) {
    const badges = window.Store.get('badges') || [];
    const b = badges.find(item => item.id === badgeId);
    if (!b) return;

    alert(`🌸 BADGE: ${b.name}\n\n${b.desc}\n\nStatus: ${b.unlocked ? 'Unlocked on ' + b.unlockedAt : 'Locked - Keep progressing to blossom!'}`);
  }

  updateHeaderProfilePills() {
    const profile = window.Store.get('profile') || {};
    const user = window.AuthManager ? window.AuthManager.getCurrentUser() : null;
    const name = user ? user.name : (profile.name || 'Guest');
    const role = user ? user.role : (profile.role || 'Productivity Planner');
    const avatar = user ? user.avatar : (profile.avatar || '🌸');

    const streakVal = profile.streak || 0;
    const bestVal = profile.bestStreak || streakVal;

    const streakPill = document.getElementById('header-streak-count');
    if (streakPill) streakPill.textContent = `${streakVal}d`;

    const dashStreak = document.getElementById('dash-streak-count');
    if (dashStreak) dashStreak.textContent = `${streakVal} Day${streakVal === 1 ? '' : 's'}`;

    const dashBest = document.getElementById('dash-best-streak');
    if (dashBest) dashBest.textContent = `Personal Best: ${bestVal}d`;

    const levelPill = document.getElementById('header-level-title');
    if (levelPill) levelPill.textContent = `Lvl ${profile.level || 1} · ${profile.levelTitle || 'Gentle Seedling'}`;

    // Profile modal & sidebar info
    const sidebarName = document.getElementById('sidebar-user-name');
    if (sidebarName) sidebarName.textContent = name;

    const sidebarRole = document.getElementById('sidebar-user-role');
    if (sidebarRole) sidebarRole.textContent = role;

    const sidebarAvatar = document.getElementById('sidebar-user-avatar');
    if (sidebarAvatar) sidebarAvatar.textContent = avatar;
  }
}

window.Gamification = new GamificationEngine();
