/* Lightweight, shared language system for the entire planner */
const I18N = {
  locale: 'en',
  dictionaries: {
    en: {
      dashboard: 'Dashboard', tasks: 'Task Manager', daily: 'Daily Planner',
      weekly: 'Weekly Spread', calendar: 'Monthly Calendar', assignments: 'Assignment Tracker',
      study: 'Study Timetable', habits: 'Habit Tracker', goals: 'Goal-Setting Centre',
      journal: 'Personal Journal', pomodoro: 'Pomodoro Focus', challenges: 'Challenges & Badges',
      analytics: 'Productivity Analytics', settings: 'Themes & Settings', signIn: 'Sign In',
      signUp: 'Sign Up', signOut: 'Sign Out', guest: 'Guest', notSignedIn: 'Not Signed In',
      search: 'Search tasks, notes, habits...', tasksCompleted: 'Tasks Completed',
      productivityScore: 'Productivity Score', activeStreak: 'Active Streak',
      hydration: 'Hydration Progress', newTask: 'New Task', startFocus: 'Start Focus',
      language: 'Language', languageHelp: 'Use the planner in a different language.',
      today: 'Today', upcoming: 'Upcoming', overdue: 'Overdue', completed: 'Completed',
      allTasks: 'All Tasks', save: 'Save', cancel: 'Cancel', close: 'Close'
    },
    fr: {
      dashboard: 'Tableau de bord', tasks: 'Gestionnaire de tâches', daily: 'Planificateur quotidien',
      weekly: 'Vue hebdomadaire', calendar: 'Calendrier mensuel', assignments: 'Suivi des devoirs',
      study: 'Emploi du temps', habits: 'Suivi des habitudes', goals: 'Objectifs',
      journal: 'Journal personnel', pomodoro: 'Focus Pomodoro', challenges: 'Défis & badges',
      analytics: 'Analyse de productivité', settings: 'Thèmes & paramètres', signIn: 'Se connecter',
      signUp: 'Créer un compte', signOut: 'Se déconnecter', guest: 'Invité', notSignedIn: 'Non connecté',
      search: 'Rechercher tâches, notes, habitudes...', tasksCompleted: 'Tâches terminées',
      productivityScore: 'Score de productivité', activeStreak: 'Série active',
      hydration: 'Progression hydratation', newTask: 'Nouvelle tâche', startFocus: 'Commencer',
      language: 'Langue', languageHelp: 'Utilisez le planificateur dans une autre langue.',
      today: "Aujourd'hui", upcoming: 'À venir', overdue: 'En retard', completed: 'Terminées',
      allTasks: 'Toutes les tâches', save: 'Enregistrer', cancel: 'Annuler', close: 'Fermer'
    },
    es: {
      dashboard: 'Panel', tasks: 'Gestor de tareas', daily: 'Planificador diario',
      weekly: 'Semana', calendar: 'Calendario mensual', assignments: 'Seguimiento académico',
      study: 'Horario de estudio', habits: 'Hábitos', goals: 'Metas',
      journal: 'Diario personal', pomodoro: 'Pomodoro', challenges: 'Retos y medallas',
      analytics: 'Analítica de productividad', settings: 'Temas y ajustes', signIn: 'Iniciar sesión',
      signUp: 'Registrarse', signOut: 'Cerrar sesión', guest: 'Invitado', notSignedIn: 'Sin sesión',
      search: 'Buscar tareas, notas, hábitos...', tasksCompleted: 'Tareas completadas',
      productivityScore: 'Puntuación de productividad', activeStreak: 'Racha activa',
      hydration: 'Progreso de hidratación', newTask: 'Nueva tarea', startFocus: 'Comenzar',
      language: 'Idioma', languageHelp: 'Usa el planificador en otro idioma.',
      today: 'Hoy', upcoming: 'Próximas', overdue: 'Atrasadas', completed: 'Completadas',
      allTasks: 'Todas las tareas', save: 'Guardar', cancel: 'Cancelar', close: 'Cerrar'
    },
    de: {
      dashboard: 'Übersicht', tasks: 'Aufgaben', daily: 'Tagesplaner', weekly: 'Wochenübersicht',
      calendar: 'Monatskalender', assignments: 'Aufgabenliste', study: 'Studienplan',
      habits: 'Gewohnheiten', goals: 'Ziele', journal: 'Persönliches Tagebuch',
      pomodoro: 'Pomodoro-Fokus', challenges: 'Herausforderungen', analytics: 'Produktivitätsanalyse',
      settings: 'Design & Einstellungen', signIn: 'Anmelden', signUp: 'Registrieren',
      signOut: 'Abmelden', guest: 'Gast', notSignedIn: 'Nicht angemeldet',
      search: 'Aufgaben, Notizen, Gewohnheiten suchen...', tasksCompleted: 'Erledigte Aufgaben',
      productivityScore: 'Produktivitätswert', activeStreak: 'Aktuelle Serie',
      hydration: 'Wasserfortschritt', newTask: 'Neue Aufgabe', startFocus: 'Fokus starten',
      language: 'Sprache', languageHelp: 'Den Planer in einer anderen Sprache verwenden.',
      today: 'Heute', upcoming: 'Bevorstehend', overdue: 'Überfällig', completed: 'Erledigt',
      allTasks: 'Alle Aufgaben', save: 'Speichern', cancel: 'Abbrechen', close: 'Schließen'
    },
    it: {
      dashboard: 'Pannello', tasks: 'Attività', daily: 'Pianificatore giornaliero',
      weekly: 'Settimana', calendar: 'Calendario', assignments: 'Compiti', study: 'Orario di studio',
      habits: 'Abitudini', goals: 'Obiettivi', journal: 'Diario', pomodoro: 'Focus Pomodoro',
      challenges: 'Sfide e distintivi', analytics: 'Analisi', settings: 'Temi e impostazioni',
      signIn: 'Accedi', signUp: 'Registrati', signOut: 'Esci', guest: 'Ospite',
      notSignedIn: 'Non connesso', search: 'Cerca attività, note, abitudini...',
      tasksCompleted: 'Attività completate', productivityScore: 'Punteggio produttività',
      activeStreak: 'Serie attiva', hydration: 'Idratazione', newTask: 'Nuova attività',
      startFocus: 'Avvia focus', language: 'Lingua', languageHelp: 'Usa il pianificatore in un’altra lingua.',
      today: 'Oggi', upcoming: 'Prossime', overdue: 'In ritardo', completed: 'Completate',
      allTasks: 'Tutte', save: 'Salva', cancel: 'Annulla', close: 'Chiudi'
    },
    pt: {
      dashboard: 'Painel', tasks: 'Tarefas', daily: 'Planejamento diário', weekly: 'Semana',
      calendar: 'Calendário', assignments: 'Atividades', study: 'Horário de estudo',
      habits: 'Hábitos', goals: 'Metas', journal: 'Diário', pomodoro: 'Pomodoro',
      challenges: 'Desafios e conquistas', analytics: 'Análise de produtividade',
      settings: 'Temas e configurações', signIn: 'Entrar', signUp: 'Criar conta',
      signOut: 'Sair', guest: 'Convidado', notSignedIn: 'Não conectado',
      search: 'Pesquisar tarefas, notas, hábitos...', tasksCompleted: 'Tarefas concluídas',
      productivityScore: 'Pontuação de produtividade', activeStreak: 'Sequência ativa',
      hydration: 'Progresso de hidratação', newTask: 'Nova tarefa', startFocus: 'Iniciar foco',
      language: 'Idioma', languageHelp: 'Use o planejador em outro idioma.',
      today: 'Hoje', upcoming: 'Próximas', overdue: 'Atrasadas', completed: 'Concluídas',
      allTasks: 'Todas', save: 'Salvar', cancel: 'Cancelar', close: 'Fechar'
    },
    nl: {
      dashboard: 'Overzicht', tasks: 'Takenbeheer', daily: 'Dagplanner', weekly: 'Weekweergave',
      calendar: 'Maandkalender', assignments: 'Opdrachten', study: 'Studiestaat',
      habits: 'Gewoonten', goals: 'Doelen', journal: 'Dagboek', pomodoro: 'Pomodoro',
      challenges: 'Uitdagingen', analytics: 'Productiviteitsanalyse', settings: 'Thema & instellingen',
      signIn: 'Inloggen', signUp: 'Registreren', signOut: 'Uitloggen', guest: 'Gast',
      notSignedIn: 'Niet ingelogd', search: 'Zoek taken, notities, gewoonten...',
      tasksCompleted: 'Taken voltooid', productivityScore: 'Productiviteitsscore',
      activeStreak: 'Actieve reeks', hydration: 'Hydratatievoortgang', newTask: 'Nieuwe taak',
      startFocus: 'Start focus', language: 'Taal', languageHelp: 'Gebruik de planner in een andere taal.',
      today: 'Vandaag', upcoming: 'Binnenkort', overdue: 'Te laat', completed: 'Voltooid',
      allTasks: 'Alle taken', save: 'Opslaan', cancel: 'Annuleren', close: 'Sluiten'
    },
    ar: {
      dashboard: 'لوحة المعلومات', tasks: 'إدارة المهام', daily: 'المخطط اليومي',
      weekly: 'العرض الأسبوعي', calendar: 'التقويم الشهري', assignments: 'متابعة الواجبات',
      study: 'جدول الدراسة', habits: 'متابعة العادات', goals: 'الأهداف',
      journal: 'المذكرة الشخصية', pomodoro: 'تركيز بومودورو', challenges: 'التحديات والشارات',
      analytics: 'تحليلات الإنتاجية', settings: 'المظاهر والإعدادات', signIn: 'تسجيل الدخول',
      signUp: 'إنشاء حساب', signOut: 'تسجيل الخروج', guest: 'ضيف', notSignedIn: 'غير مسجل',
      search: 'ابحث في المهام والملاحظات والعادات...', tasksCompleted: 'المهام المكتملة',
      productivityScore: 'درجة الإنتاجية', activeStreak: 'السلسلة النشطة',
      hydration: 'تقدم شرب الماء', newTask: 'مهمة جديدة', startFocus: 'بدء التركيز',
      language: 'اللغة', languageHelp: 'استخدم المخطط بلغة أخرى.',
      today: 'اليوم', upcoming: 'القادمة', overdue: 'المتأخرة', completed: 'المكتملة',
      allTasks: 'كل المهام', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق'
    },
    ja: {
      dashboard: 'ダッシュボード', tasks: 'タスク管理', daily: 'デイリープランナー',
      weekly: '週間プラン', calendar: '月間カレンダー', assignments: '課題管理',
      study: '学習スケジュール', habits: '習慣トラッカー', goals: '目標',
      journal: '個人ジャーナル', pomodoro: 'ポモドーロ', challenges: 'チャレンジ',
      analytics: '生産性分析', settings: 'テーマと設定', signIn: 'ログイン',
      signUp: '新規登録', signOut: 'ログアウト', guest: 'ゲスト', notSignedIn: '未ログイン',
      search: 'タスク、メモ、習慣を検索...', tasksCompleted: '完了したタスク',
      productivityScore: '生産性スコア', activeStreak: '連続記録',
      hydration: '水分摂取の進捗', newTask: '新しいタスク', startFocus: '集中開始',
      language: '言語', languageHelp: '別の言語でプランナーを使用します。',
      today: '今日', upcoming: '予定', overdue: '期限超過', completed: '完了',
      allTasks: 'すべて', save: '保存', cancel: 'キャンセル', close: '閉じる'
    },
    zh: {
      dashboard: '仪表板', tasks: '任务管理', daily: '每日计划', weekly: '每周安排',
      calendar: '月历', assignments: '作业管理', study: '学习时间表',
      habits: '习惯追踪', goals: '目标中心', journal: '个人日记',
      pomodoro: '番茄专注', challenges: '挑战与徽章', analytics: '效率分析',
      settings: '主题与设置', signIn: '登录', signUp: '注册', signOut: '退出',
      guest: '访客', notSignedIn: '未登录', search: '搜索任务、笔记和习惯...',
      tasksCompleted: '已完成任务', productivityScore: '效率得分',
      activeStreak: '连续天数', hydration: '饮水进度', newTask: '新任务',
      startFocus: '开始专注', language: '语言', languageHelp: '以其他语言使用计划工具。',
      today: '今天', upcoming: '即将到来', overdue: '已逾期', completed: '已完成',
      allTasks: '全部任务', save: '保存', cancel: '取消', close: '关闭'
    }
  },
  init() {
    const saved = window.Store && window.Store.get('settings');
    this.setLanguage(saved && saved.language ? saved.language : 'en', false);
  },
  setLanguage(locale, persist = true) {
    if (!this.dictionaries[locale]) locale = 'en';
    this.locale = locale;
    document.documentElement.setAttribute('lang', locale);
    document.documentElement.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = this.t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = this.t(el.getAttribute('data-i18n-placeholder'));
    });
    const navKeyByTarget = {
      dashboard: 'dashboard', tasks: 'tasks', 'daily-planner': 'daily',
      'weekly-planner': 'weekly', calendar: 'calendar', assignments: 'assignments',
      'study-timetable': 'study', habits: 'habits', goals: 'goals',
      journal: 'journal', pomodoro: 'pomodoro', challenges: 'challenges',
      analytics: 'analytics', settings: 'settings'
    };
    document.querySelectorAll('.nav-item-btn[data-target]').forEach(btn => {
      const key = navKeyByTarget[btn.dataset.target];
      const label = btn.querySelector('.nav-label');
      if (key && label) label.textContent = this.t(key);
    });
    const search = document.getElementById('global-search-input');
    if (search) search.placeholder = this.t('search');
    const guestName = document.getElementById('sidebar-user-name');
    if (guestName && (!window.AuthManager || !window.AuthManager.getCurrentUser())) {
      guestName.textContent = this.t('guest');
    }
    if (persist && window.Store) {
      const settings = window.Store.get('settings') || {};
      settings.language = locale;
      window.Store.set('settings', settings);
    }
  },
  t(key) {
    const dict = this.dictionaries[this.locale] || this.dictionaries.en;
    return dict[key] || this.dictionaries.en[key] || key;
  }
};

window.I18N = I18N;
