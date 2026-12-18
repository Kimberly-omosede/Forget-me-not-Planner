/* ==========================================================================
   FORGET-ME-NOT PLANNER — MASTER APPLICATION ORCHESTRATOR
   Routing, Live Clock, Time-aware Greeting, Quotes, Floating Petals & Toasts
   ========================================================================== */

const INSPIRATIONAL_QUOTES = [
  { text: "Never forget what matters: the quiet beauty of a day lived with intention and grace.", author: "Forget-Me-Not Philosophy" },
  { text: "Dwell on the beauty of life. Watch the stars, and see yourself running with them.", author: "Marcus Aurelius" },
  { text: "To create something exceptional, your mindset must be relentlessly focused on the smallest detail.", author: "Giorgio Armani" },
  { text: "Arrange whatever pieces come your way with deliberate grace and patient joy.", author: "Virginia Woolf" },
  { text: "What you do today is important because you are exchanging a day of your life for it.", author: "Antoine de Saint-Exupéry" },
  { text: "Live in the sunshine, swim the sea, drink the wild air.", author: "Ralph Waldo Emerson" },
  { text: "In every walk with nature, one receives far more than he seeks.", author: "John Muir" },
  { text: "Elegance is when the inside is as beautiful as the outside.", author: "Coco Chanel" },
  { text: "Hope is the thing with feathers that perches in the soul.", author: "Emily Dickinson" },
  { text: "Nothing is impossible, the word itself says 'I'm possible'!", author: "Audrey Hepburn" },
  { text: "Order is the sanity of the mind, the health of the body, the peace of the city, the security of the state.", author: "Robert Southey" }
];

class Application {
  constructor() {
    this.currentSection = 'dashboard';
    this.init();
  }

  init() {
    this.initClock();
    this.initGreeting();
    this.initQuote();
    this.initPetalsCanvas();
    this.initNavigation();
    this.initKeyboardShortcuts();
    this.renderNotifications();

    // Check URL hash for routing
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(`section-${hash}`)) {
      this.navigateTo(hash);
    } else {
      this.navigateTo('dashboard');
    }
  }

  /* ==========================================================================
     NAVIGATION & ROUTING
     ========================================================================== */

  navigateTo(sectionId) {
    this.currentSection = sectionId;

    // 1. Hide all page sections
    document.querySelectorAll('.page-section').forEach(sec => {
      sec.classList.remove('active');
    });

    // 2. Show target section
    const target = document.getElementById(`section-${sectionId}`);
    if (target) {
      target.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // 3. Update Sidebar active states
    document.querySelectorAll('.nav-item-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-target') === sectionId);
    });

    // 4. Update Mobile Bottom Nav active states
    document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-target') === sectionId);
    });

    // Update URL hash without scroll jump
    history.replaceState(null, null, `#${sectionId}`);

    // Close mobile sidebar if open
    this.closeMobileSidebar();
  }

  toggleSidebar() {
    const sidebar = document.getElementById('app-sidebar');
    if (!sidebar) return;

    if (window.innerWidth <= 640) {
      sidebar.classList.toggle('mobile-open');
      const overlay = document.getElementById('sidebar-mobile-overlay');
      if (overlay) overlay.classList.toggle('active', sidebar.classList.contains('mobile-open'));
    } else {
      sidebar.classList.toggle('collapsed');
    }
  }

  closeMobileSidebar() {
    const sidebar = document.getElementById('app-sidebar');
    const overlay = document.getElementById('sidebar-mobile-overlay');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (overlay) overlay.classList.remove('active');
  }

  initNavigation() {
    // Desktop sidebar buttons
    document.querySelectorAll('.nav-item-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        if (target) this.navigateTo(target);
      });
    });

    // Mobile bottom navigation buttons
    document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        if (target) this.navigateTo(target);
      });
    });

    // Global Search
    const searchInput = document.getElementById('global-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const q = e.target.value.trim();
        if (q.length > 0) {
          if (this.currentSection !== 'tasks') {
            this.navigateTo('tasks');
          }
          window.TaskManager.setSearch(q);
        } else {
          window.TaskManager.setSearch('');
        }
      });
    }
  }

  /* ==========================================================================
     CLOCK & TIME-AWARE GREETING
     ========================================================================== */

  initClock() {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const dateStr = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

      const headerClock = document.getElementById('header-live-time');
      if (headerClock) headerClock.textContent = timeStr;

      const heroDate = document.getElementById('hero-live-date');
      if (heroDate) {
        heroDate.textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      }
    };

    updateTime();
    setInterval(updateTime, 1000);
  }

  initGreeting() {
    const updateGreeting = () => {
      const now = new Date();
      const hour = now.getHours();
      const user = window.AuthManager ? window.AuthManager.getCurrentUser() : null;
      const profile = window.Store ? window.Store.get('profile') : null;
      let name = 'Friend';
      if (user && user.name) {
        name = user.name.split(' ')[0];
      } else if (profile && profile.name && profile.name !== 'Guest') {
        name = profile.name.split(' ')[0];
      }

      let greeting = 'Good day';
      let floralIcon = '🌸';

      if (hour >= 5 && hour < 12) {
        greeting = 'Good morning';
        floralIcon = '🌸';
      } else if (hour >= 12 && hour < 17) {
        greeting = 'Good afternoon';
        floralIcon = '☀️';
      } else if (hour >= 17 && hour < 22) {
        greeting = 'Good evening';
        floralIcon = '✨';
      } else {
        greeting = 'Peaceful night';
        floralIcon = '🌙';
      }

      const greetEl = document.getElementById('hero-greeting-title');
      if (greetEl) {
        greetEl.innerHTML = `${greeting}, <span class="gold-text">${window.escapeHTML(name)}</span> ${floralIcon}`;
      }
    };

    updateGreeting();
    if (window.Store) window.Store.subscribe('profile', updateGreeting);
  }

  initQuote() {
    this.refreshQuote();
  }

  refreshQuote() {
    const randomQuote = INSPIRATIONAL_QUOTES[Math.floor(Math.random() * INSPIRATIONAL_QUOTES.length)];
    const textEl = document.getElementById('hero-quote-text');
    const authEl = document.getElementById('hero-quote-author');

    if (textEl) textEl.textContent = `"${randomQuote.text}"`;
    if (authEl) authEl.textContent = `— ${randomQuote.author}`;
  }

  /* ==========================================================================
     FLOATING FLORAL PETALS CANVAS (CANVAS PARTICLE ENGINE)
     ========================================================================== */

  initPetalsCanvas() {
    const canvas = document.getElementById('petals-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const petalCount = 28;
    const petals = [];

    const colors = [
      'rgba(215, 185, 235, 0.45)', // soft lavender
      'rgba(240, 195, 205, 0.45)', // blush pink
      'rgba(255, 245, 235, 0.55)', // ivory
      'rgba(235, 210, 155, 0.35)'  // golden champagne
    ];

    for (let i = 0; i < petalCount; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 8 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedY: Math.random() * 0.8 + 0.4,
        speedX: Math.random() * 0.6 - 0.3,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        oscillationSpeed: Math.random() * 0.02 + 0.01,
        oscillationAngle: Math.random() * Math.PI * 2
      });
    }

    const drawPetal = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.beginPath();
      // Draw organic curved petal shape
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(p.size, -p.size * 0.8, p.size * 1.5, 0);
      ctx.quadraticCurveTo(p.size, p.size * 0.8, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    };

    const animate = () => {
      if (document.body.classList.contains('no-petals')) {
        requestAnimationFrame(animate);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      petals.forEach(p => {
        p.y += p.speedY;
        p.oscillationAngle += p.oscillationSpeed;
        p.x += Math.sin(p.oscillationAngle) * 0.8 + p.speedX;
        p.rotation += p.rotationSpeed;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        drawPetal(p);
      });

      requestAnimationFrame(animate);
    };

    animate();
  }

  /* ==========================================================================
     NOTIFICATIONS & FLYOUT PANEL
     ========================================================================== */

  toggleNotifications() {
    const panel = document.getElementById('notifications-flyout');
    if (panel) {
      panel.classList.toggle('show');
    }
  }

  renderNotifications() {
    const listContainer = document.getElementById('notifications-list-container');
    const badgeDot = document.getElementById('notifications-badge-dot');
    if (!listContainer) return;

    const notifs = window.Store.get('notifications') || [];
    const unreadCount = notifs.filter(n => n.unread).length;

    if (badgeDot) {
      badgeDot.style.display = unreadCount > 0 ? 'block' : 'none';
    }

    if (notifs.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.85rem;">
          🌸 You are all caught up. No notifications.
        </div>
      `;
      return;
    }

    listContainer.innerHTML = notifs.map(n => `
      <div class="notification-item" onclick="window.App.markNotificationRead('${n.id}')">
        <div class="notification-icon-box">
          ${n.type === 'achievement' ? '🏆' : n.type === 'reminder' ? '🔔' : '🌸'}
        </div>
        <div class="notification-content">
          <div class="notification-title">${escapeHTML(n.title)}</div>
          <div class="notification-msg">${escapeHTML(n.msg)}</div>
          <div class="notification-time">${escapeHTML(n.time)}</div>
        </div>
        ${n.unread ? `<span style="width: 8px; height: 8px; border-radius: 50%; background: var(--primary); align-self: center;"></span>` : ''}
      </div>
    `).join('');
  }

  markNotificationRead(id) {
    const notifs = window.Store.get('notifications') || [];
    const item = notifs.find(n => n.id === id);
    if (item) {
      item.unread = false;
      window.Store.set('notifications', notifs);
      this.renderNotifications();
    }
  }

  /* ==========================================================================
     TOAST NOTIFICATIONS
     ========================================================================== */

  showToast(message, type = 'info', title = '') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
      success: '🌸',
      warning: '⚠️',
      achievement: '🏆',
      info: '✨'
    };

    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || '🌸'}</div>
      <div class="toast-content">
        ${title ? `<div class="toast-title">${escapeHTML(title)}</div>` : ''}
        <div class="toast-msg">${escapeHTML(message)}</div>
      </div>
      <div class="toast-progress"></div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('hiding');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3800);
  }

  /* ==========================================================================
     KEYBOARD SHORTCUTS
     ========================================================================== */

  initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Cmd/Ctrl + K: Focus Global Search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) {
          searchInput.focus();
        }
      }

      // Escape key: Close any open modal or flyout
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.show').forEach(m => m.classList.remove('show'));
        const flyout = document.getElementById('notifications-flyout');
        if (flyout) flyout.classList.remove('show');
      }
    });

    // Close notifications when clicking outside
    document.addEventListener('click', (e) => {
      const flyout = document.getElementById('notifications-flyout');
      const notifBtn = document.getElementById('header-notifications-btn');
      if (flyout && flyout.classList.contains('show')) {
        if (!flyout.contains(e.target) && !notifBtn.contains(e.target)) {
          flyout.classList.remove('show');
        }
      }
    });
  }
}

// Global Orchestrator Instance
window.App = new Application();
