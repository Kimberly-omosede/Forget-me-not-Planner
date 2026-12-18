/* ==========================================================================
   FORGET-ME-NOT PLANNER — AUTHENTICATION & MULTI-USER ACCOUNT ENGINE
   Sign In, Sign Out, Sign Up, and Delete Account
   Zero fake pre-loaded accounts. Authentic user credentials only.
   ========================================================================== */

const ACCOUNTS_STORAGE_KEY = 'forget_me_not_accounts_v2';
const CURRENT_USER_KEY = 'forget_me_not_current_user_id_v2';

class AuthManager {
  constructor() {
    this.init();
  }

  init() {
    // Restore the persisted signed-in user's store after a full page reload.
    const user = this.getCurrentUser();
    if (user && window.Store) {
      window.Store.switchUser(user);
    }
    this.bindEvents();
    // Update UI on load
    setTimeout(() => this.updateUserUI(), 50);
  }

  getAccounts() {
    try {
      const data = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn('Error reading accounts from localStorage', e);
      return [];
    }
  }

  saveAccounts(accounts) {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch (e) {
      console.error('Error saving accounts to localStorage', e);
    }
  }

  getCurrentUser() {
    const currentId = localStorage.getItem(CURRENT_USER_KEY);
    if (!currentId) return null;
    const accounts = this.getAccounts();
    return accounts.find(a => a.id === currentId) || null;
  }

  setCurrentUser(userId) {
    if (userId) {
      localStorage.setItem(CURRENT_USER_KEY, userId);
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }

  /* ==========================================================================
     SIGN UP (NEW USER REGISTRATION)
     ========================================================================== */
  signUp({ name, email, password, role, motto }) {
    if (!name || !name.trim()) {
      return { success: false, message: 'Please enter your name.' };
    }
    if (!email || !email.trim()) {
      return { success: false, message: 'Please enter your email or username.' };
    }
    if (!password || password.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters long.' };
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const accounts = this.getAccounts();

    if (accounts.some(a => a.email.toLowerCase() === cleanEmail || a.name.toLowerCase() === cleanName.toLowerCase())) {
      return { success: false, message: 'An account with this name or email already exists. Please Sign In.' };
    }

    const newUser = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      name: cleanName,
      email: cleanEmail,
      password: password,
      role: role && role.trim() ? role.trim() : 'Productivity Planner',
      motto: motto && motto.trim() ? motto.trim() : 'Never forget what matters.',
      avatar: '🌸',
      createdAt: new Date().toISOString()
    };

    accounts.push(newUser);
    this.saveAccounts(accounts);
    this.setCurrentUser(newUser.id);

    // Initialize clean store for this user
    if (window.Store) {
      window.Store.switchUser(newUser);
    }

    this.closeAuthModal();
    this.updateUserUI();

    if (window.Sound) window.Sound.playBloomChime();
    if (window.App) {
      window.App.showToast(`Welcome to Forget-Me-Not, ${newUser.name}! 🌸`, 'success', 'Account Created');
    }

    return { success: true, user: newUser };
  }

  /* ==========================================================================
     SIGN IN (RETURNING USER)
     ========================================================================== */
  signIn(identifier, password) {
    if (!identifier || !identifier.trim()) {
      return { success: false, message: 'Please enter your name or email.' };
    }
    if (!password) {
      return { success: false, message: 'Please enter your password.' };
    }

    const clean = identifier.trim().toLowerCase();
    const accounts = this.getAccounts();

    const user = accounts.find(a => 
      a.email.toLowerCase() === clean || a.name.toLowerCase() === clean
    );

    if (!user) {
      return { success: false, message: 'Account not found. Please check your details or Sign Up.' };
    }

    if (user.password !== password) {
      return { success: false, message: 'Incorrect password. Please try again.' };
    }

    // Set active user session
    this.setCurrentUser(user.id);

    // Switch store data to this user's data
    if (window.Store) {
      window.Store.switchUser(user);
    }

    this.closeAuthModal();
    this.updateUserUI();

    if (window.Sound) window.Sound.playBloomChime();
    if (window.App) {
      window.App.showToast(`Welcome back, ${user.name}! 🌸`, 'success', 'Signed In');
    }

    return { success: true, user };
  }

  /* ==========================================================================
     SIGN OUT
     ========================================================================== */
  signOut() {
    this.setCurrentUser(null);

    // Switch store to guest/blank mode
    if (window.Store) {
      window.Store.switchUser(null);
    }

    // Close any open flyout
    const flyout = document.getElementById('account-flyout');
    if (flyout) flyout.classList.remove('show');

    this.updateUserUI();

    if (window.App) {
      window.App.showToast('You have signed out.', 'info', 'Signed Out');
    }
  }

  /* ==========================================================================
     DELETE ACCOUNT
     ========================================================================== */
  deleteAccount(passwordConfirm) {
    const user = this.getCurrentUser();
    if (!user) {
      return { success: false, message: 'No active account to delete.' };
    }

    if (user.password && user.password !== passwordConfirm) {
      return { success: false, message: 'Incorrect password. Cannot delete account.' };
    }

    const userId = user.id;
    const accounts = this.getAccounts().filter(a => a.id !== userId);
    this.saveAccounts(accounts);

    // Remove user-specific data from localStorage
    try {
      localStorage.removeItem(`forget_me_not_user_data_${userId}`);
    } catch (e) {
      console.warn('Error removing user data', e);
    }

    // Sign out
    this.setCurrentUser(null);
    if (window.Store) {
      window.Store.switchUser(null);
    }

    this.closeDeleteModal();
    this.updateUserUI();

    if (window.App) {
      window.App.showToast('Your account and all its data have been permanently deleted.', 'info', 'Account Deleted');
    }

    return { success: true };
  }

  /* ==========================================================================
     UI CONTROLS & MODALS
     ========================================================================== */
  openAuthModal(tab = 'signin') {
    const modal = document.getElementById('auth-modal-backdrop');
    if (!modal) return;

    this.setAuthTab(tab);
    modal.classList.add('show');
  }

  closeAuthModal() {
    const modal = document.getElementById('auth-modal-backdrop');
    if (modal) modal.classList.remove('show');

    const err = document.getElementById('auth-error-msg');
    if (err) {
      err.textContent = '';
      err.style.display = 'none';
    }
  }

  setAuthTab(tab) {
    const isSignIn = tab === 'signin';

    document.querySelectorAll('.auth-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });

    const signInForm = document.getElementById('auth-form-signin');
    const signUpForm = document.getElementById('auth-form-signup');

    if (signInForm) signInForm.style.display = isSignIn ? 'block' : 'none';
    if (signUpForm) signUpForm.style.display = isSignIn ? 'none' : 'block';

    const modalTitle = document.getElementById('auth-modal-title');
    if (modalTitle) {
      modalTitle.textContent = isSignIn ? 'Sign In to Your Planner' : 'Create Your Account';
    }

    const err = document.getElementById('auth-error-msg');
    if (err) {
      err.textContent = '';
      err.style.display = 'none';
    }
  }

  toggleAccountFlyout() {
    const flyout = document.getElementById('account-flyout');
    if (flyout) {
      flyout.classList.toggle('show');
      this.renderAccountFlyout();
    }
  }

  renderAccountFlyout() {
    const user = this.getCurrentUser();
    const nameEl = document.getElementById('flyout-user-name');
    const emailEl = document.getElementById('flyout-user-email');
    const roleEl = document.getElementById('flyout-user-role');

    if (user) {
      if (nameEl) nameEl.textContent = user.name;
      if (emailEl) emailEl.textContent = user.email;
      if (roleEl) roleEl.textContent = user.role || 'Productivity Planner';
    }
  }

  openDeleteModal() {
    const user = this.getCurrentUser();
    if (!user) {
      alert('You are currently browsing as a guest. Please sign in first.');
      return;
    }

    const modal = document.getElementById('delete-account-modal-backdrop');
    if (modal) {
      const emailLabel = document.getElementById('delete-modal-user-email');
      if (emailLabel) emailLabel.textContent = user.name + ` (${user.email})`;
      const pwInput = document.getElementById('delete-modal-password');
      if (pwInput) pwInput.value = '';
      modal.classList.add('show');
    }
  }

  closeDeleteModal() {
    const modal = document.getElementById('delete-account-modal-backdrop');
    if (modal) modal.classList.remove('show');
  }

  updateUserUI() {
    const user = this.getCurrentUser();
    const authBtns = document.getElementById('header-auth-buttons');
    const userPill = document.getElementById('header-user-profile');
    const heroGreetName = document.getElementById('hero-greeting-name');
    const sidebarName = document.getElementById('sidebar-user-name');
    const sidebarRole = document.getElementById('sidebar-user-role');
    const sidebarSignOutBtn = document.getElementById('sidebar-signout-btn');
    const sidebarSignInBtn = document.getElementById('sidebar-signin-btn');

    if (user) {
      // Signed in state
      if (authBtns) authBtns.style.display = 'none';
      if (userPill) {
        userPill.style.display = 'flex';
        const nameSpan = userPill.querySelector('.user-pill-name');
        if (nameSpan) nameSpan.textContent = user.name;
      }

      if (sidebarName) sidebarName.textContent = user.name;
      if (sidebarRole) sidebarRole.textContent = user.role || 'Productivity Planner';
      if (sidebarSignOutBtn) sidebarSignOutBtn.style.display = 'inline-block';
      if (sidebarSignInBtn) sidebarSignInBtn.style.display = 'none';

      // Settings account panel
      const settingsAccCard = document.getElementById('settings-account-details');
      if (settingsAccCard) {
        settingsAccCard.innerHTML = `
          <div class="glass-card" style="padding: 1.2rem; margin-bottom: 1.4rem;">
            <div style="font-weight: 700; font-size: 1.1rem; color: var(--text-primary); margin-bottom: 0.3rem;">${window.escapeHTML(user.name)}</div>
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.8rem;">${window.escapeHTML(user.email)}</div>
            <span class="badge badge-lavender">${window.escapeHTML(user.role || 'Productivity Planner')}</span>
            <div style="margin-top: 1.2rem; display: flex; gap: 0.8rem;">
              <button class="btn btn-secondary btn-sm" onclick="window.AuthManager.signOut()">Sign Out</button>
              <button class="btn btn-danger btn-sm" onclick="window.AuthManager.openDeleteModal()">Delete Account</button>
            </div>
          </div>
        `;
      }
    } else {
      // Guest state
      if (authBtns) authBtns.style.display = 'flex';
      if (userPill) userPill.style.display = 'none';

      if (sidebarName) sidebarName.textContent = 'Guest';
      if (sidebarRole) sidebarRole.textContent = 'Not Signed In';
      if (sidebarSignOutBtn) sidebarSignOutBtn.style.display = 'none';
      if (sidebarSignInBtn) sidebarSignInBtn.style.display = 'inline-block';

      const settingsAccCard = document.getElementById('settings-account-details');
      if (settingsAccCard) {
        settingsAccCard.innerHTML = `
          <div class="glass-card" style="padding: 1.2rem; margin-bottom: 1.4rem; text-align: center;">
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 1rem;">
              You are currently browsing as a guest. Sign in or create an account to save your personal planner permanently.
            </p>
            <div class="flex-center" style="gap: 0.8rem;">
              <button class="btn btn-secondary btn-sm" onclick="window.AuthManager.openAuthModal('signin')">Sign In</button>
              <button class="btn btn-primary btn-sm" onclick="window.AuthManager.openAuthModal('signup')">Sign Up</button>
            </div>
          </div>
        `;
      }
    }

    // Refresh greeting name
    if (window.App && window.App.initGreeting) {
      window.App.initGreeting();
    }
  }

  bindEvents() {
    // Close account dropdown on click outside
    document.addEventListener('click', (e) => {
      const flyout = document.getElementById('account-flyout');
      const trigger = document.getElementById('header-user-profile');
      if (flyout && flyout.classList.contains('show')) {
        if (!flyout.contains(e.target) && (!trigger || !trigger.contains(e.target))) {
          flyout.classList.remove('show');
        }
      }
    });
  }
}

window.AuthManager = new AuthManager();
