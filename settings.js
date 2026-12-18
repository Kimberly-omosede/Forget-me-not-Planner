/* ==========================================================================
   FORGET-ME-NOT PLANNER — SETTINGS & PERSONALISATION ENGINE
   Themes, Dark/Light Mode, Accent Colors, Profile Customizer & Backups
   ========================================================================== */

class SettingsManager {
  constructor() {
    this.init();
  }

  init() {
    this.cleanSwitchMarkup();
    this.applySettingsToDOM();
    this.renderSettingsUI();
    if (window.I18N) {
      window.I18N.init();
    } else {
      const script = document.createElement('script');
      script.src = 'js/i18n.js';
      script.onload = () => window.I18N && window.I18N.init();
      document.head.appendChild(script);
    }
  }

  cleanSwitchMarkup() {
    document.querySelectorAll('.switch-label').forEach(label => {
      if (label.tagName === 'LABEL') {
        const wrapper = document.createElement('div');
        wrapper.className = 'switch-label';
        while (label.firstChild) wrapper.appendChild(label.firstChild);
        label.replaceWith(wrapper);
      }
    });

    window.Store.subscribe('settings', () => {
      this.applySettingsToDOM();
      this.renderSettingsUI();
    });

    window.Store.subscribe('profile', () => {
      this.renderSettingsUI();
    });
  }

  getSettings() {
    return window.Store.get('settings') || {
      theme: 'lavender',
      mode: 'light',
      accent: '#8372b6',
      petals: true,
      sounds: true
    };
  }

  saveSettings(s) {
    window.Store.set('settings', s);
  }

  setTheme(paletteName) {
    const s = this.getSettings();
    s.theme = paletteName;
    this.saveSettings(s);
    window.App.showToast(`Theme changed to "${paletteName.toUpperCase()}"`, 'success', 'Theme Updated');
  }

  toggleDarkMode(forcedMode = null) {
    const s = this.getSettings();
    s.mode = forcedMode !== null ? forcedMode : (s.mode === 'dark' ? 'light' : 'dark');
    this.saveSettings(s);
    window.App.showToast(s.mode === 'dark' ? 'Velvet Dark Mode enabled 🌙' : 'Ivory Light Mode enabled ☀️', 'info', 'Appearance');
  }

  togglePetals(enabled) {
    const s = this.getSettings();
    s.petals = enabled;
    this.saveSettings(s);
  }

  toggleSounds(enabled) {
    const s = this.getSettings();
    s.sounds = enabled;
    this.saveSettings(s);
  }

  applySettingsToDOM() {
    const s = this.getSettings();

    // Mode
    if (s.mode === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    // Palette
    if (s.theme && s.theme !== 'lavender') {
      document.documentElement.setAttribute('data-palette', s.theme);
    } else {
      document.documentElement.removeAttribute('data-palette');
    }

    // Petals canvas visibility
    if (s.petals === false) {
      document.body.classList.add('no-petals');
    } else {
      document.body.classList.remove('no-petals');
    }
  }

  saveProfile(name, role, motto, avatar) {
    const p = window.Store.get('profile') || {};
    p.name = name.trim();
    p.role = role.trim();
    p.motto = motto.trim();
    p.avatar = avatar.trim();

    window.Store.set('profile', p);

    // If an account is logged in, update the account profile in accounts storage as well
    if (window.AuthManager) {
      const user = window.AuthManager.getCurrentUser();
      if (user) {
        user.name = p.name;
        user.role = p.role;
        user.motto = p.motto;
        user.avatar = p.avatar;
        const accounts = window.AuthManager.getAccounts();
        const idx = accounts.findIndex(a => a.id === user.id);
        if (idx !== -1) {
          accounts[idx] = user;
          window.AuthManager.saveAccounts(accounts);
        }
        window.AuthManager.updateUserUI();
      }
    }

    window.App.showToast('Profile updated gracefully!', 'success', 'Saved');
  }

  exportDataBackup() {
    const jsonStr = window.Store.exportJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forget-me-not-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    window.App.showToast('Backup file downloaded successfully!', 'success', 'Export Complete');
  }

  importDataBackup(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const res = window.Store.importJSON(e.target.result);
      if (res.success) {
        window.Sound && window.Sound.playFanfare();
        window.App.showToast('Backup restored successfully!', 'success', 'Restored');
        setTimeout(() => location.reload(), 800);
      } else {
        alert('Could not import backup: ' + res.error);
      }
    };
    reader.readAsText(file);
  }

  resetAllData() {
    if (confirm('Are you sure you want to reset all planner data to a clean, empty state? This cannot be undone.')) {
      window.Store.resetToDefaults();
      window.App.showToast('Planner restored to a clean default state.', 'info', 'Reset Complete');
      setTimeout(() => location.reload(), 600);
    }
  }

  renderSettingsUI() {
    const s = this.getSettings();
    const p = window.Store.get('profile') || {};

    let languageSelect = document.getElementById('settings-language-select');
    if (!languageSelect) {
      const appearanceHeading = document.querySelector('#section-settings h3');
      if (appearanceHeading) {
        const languageBlock = document.createElement('div');
        languageBlock.innerHTML = `
          <h3 style="margin-top: 1.8rem; margin-bottom: 0.6rem;">Language</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.8rem;">Use the planner in a different language.</p>
          <select id="settings-language-select" class="form-select" style="max-width: 260px; margin-bottom: 1.2rem;">
            <option value="en">English</option><option value="fr">Francais</option><option value="es">Español</option>
            <option value="de">Deutsch</option><option value="it">Italiano</option><option value="pt">Português</option>
            <option value="nl">Nederlands</option><option value="ar">العربية</option><option value=\"ja\">日本語</option>
            <option value="zh">中文</option>
          </select>`;
        appearanceHeading.parentNode.insertBefore(languageBlock, appearanceHeading);
        languageSelect = document.getElementById('settings-language-select');
        languageSelect.addEventListener('change', () => {
          if (window.I18N) window.I18N.setLanguage(languageSelect.value);
        });
      }
    }

    // Inputs
    const nameInp = document.getElementById('settings-profile-name');
    const roleInp = document.getElementById('settings-profile-role');
    const mottoInp = document.getElementById('settings-profile-motto');
    const avatarInp = document.getElementById('settings-profile-avatar');

    if (nameInp) nameInp.value = p.name || '';
    if (roleInp) roleInp.value = p.role || '';
    if (mottoInp) mottoInp.value = p.motto || '';
    if (avatarInp) avatarInp.value = p.avatar || '🌸';

    // Switches
    const darkSwitch = document.getElementById('settings-dark-switch');
    if (darkSwitch) darkSwitch.checked = s.mode === 'dark';

    const petalsSwitch = document.getElementById('settings-petals-switch');
    if (petalsSwitch) petalsSwitch.checked = s.petals !== false;

    const soundSwitch = document.getElementById('settings-sound-switch');
    if (soundSwitch) soundSwitch.checked = s.sounds !== false;

    if (languageSelect) languageSelect.value = s.language || 'en';

    // Theme swatches active class
    document.querySelectorAll('.theme-swatch-card').forEach(card => {
      card.classList.toggle('active', card.getAttribute('data-theme') === (s.theme || 'lavender'));
    });
  }
}

window.SettingsManager = new SettingsManager();
