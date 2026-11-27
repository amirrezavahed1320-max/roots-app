const STORAGE_KEY = 'roots_app_state_v1';

function generateLocalId() {
  return 'roots_' + Math.random().toString(36).slice(2, 10);
}

function createDefaultState() {
  return {
    onboardingSeen: false,
    profile: {
      localId: generateLocalId(),
      displayName: 'همراه ریشه',
      avatar: 'sprout'
    },
    settings: {
      theme: 'dark',
      fontScale: 1,
      fontPreset: 'editorial',
      notifications: true
    },
    lessonProgress: {},
    favorites: [],
    viewedStories: [],
    history: [],
    streak: {
      current: 0,
      longest: 0,
      lastVisitDate: null   // 'YYYY-MM-DD'
    },
    badges: []              // [{ id, unlockedAt }]
  };
}

export const Store = {
  load() {
    const defaults = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.save(defaults);
        return defaults;
      }
      const parsed = JSON.parse(raw);
      return {
        ...defaults,
        ...parsed,
        profile: { ...defaults.profile, ...(parsed.profile || {}) },
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        lessonProgress: parsed.lessonProgress || {},
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        viewedStories: Array.isArray(parsed.viewedStories) ? parsed.viewedStories : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
        streak: { ...defaults.streak, ...(parsed.streak || {}) },
        badges: Array.isArray(parsed.badges) ? parsed.badges : []
      };
    } catch {
      return defaults;
    }
  },

  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('خطا در ذخیره‌سازی حافظه محلی:', err);
    }
  },

  update(updater) {
    const current = this.load();
    const next = updater(current) || current;
    this.save(next);
    return next;
  },

  reset() {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createDefaultState();
    fresh.onboardingSeen = true; // پس از پاک‌سازی دستی، نیازی به نمایش مجدد معرفی اولیه نیست
    this.save(fresh);
    this.applyPreferences();
    return fresh;
  },

  /**
   * اعمال تم و اندازه فونت ذخیره‌شده روی کل صفحه
   */
  applyPreferences() {
    const { settings } = this.load();
    document.documentElement.setAttribute('data-theme', settings.theme || 'dark');
    document.documentElement.style.setProperty('--font-scale', String(settings.fontScale || 1));
    document.documentElement.setAttribute('data-font', settings.fontPreset || 'editorial');
    document.documentElement.setAttribute('data-color-theme', settings.colorTheme || 'default');

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'light' ? '#F4F6F9' : '#0B1220');
    }
  },

  // --- مدیریت علاقه‌مندی‌ها ---
  isFavorite(contentId, contentType) {
    const { favorites } = this.load();
    return favorites.some((f) => f.contentId === contentId && f.contentType === contentType);
  },

  toggleFavorite(contentId, contentType) {
    let added = false;
    this.update((state) => {
      const idx = state.favorites.findIndex(
        (f) => f.contentId === contentId && f.contentType === contentType
      );
      if (idx >= 0) {
        state.favorites.splice(idx, 1);
        added = false;
      } else {
        state.favorites.unshift({
          id: `${contentType}_${contentId}`,
          contentId,
          contentType,
          createdAt: new Date().toISOString()
        });
        added = true;
      }
      return state;
    });
    return added;
  },

  // --- مدیریت پیشرفت درس و آزمونک ---
  getLessonProgress(lessonId) {
    const { lessonProgress } = this.load();
    return lessonProgress[lessonId] || {
      lessonId,
      isCompleted: false,
      lastReadPosition: 0,
      quizResult: null,
      updatedAt: null
    };
  },

  updateLessonProgress(lessonId, patch) {
    return this.update((state) => {
      const prev = state.lessonProgress[lessonId] || {
        lessonId,
        isCompleted: false,
        lastReadPosition: 0,
        quizResult: null,
        updatedAt: null
      };
      state.lessonProgress[lessonId] = {
        ...prev,
        ...patch,
        updatedAt: new Date().toISOString()
      };
      return state;
    });
  },

  saveQuizResult(lessonId, correctCount, totalCount) {
    return this.updateLessonProgress(lessonId, {
      isCompleted: true,
      lastReadPosition: 100,
      quizResult: {
        correctCount,
        totalCount,
        percent: totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0,
        completedAt: new Date().toISOString()
      }
    });
  },

  // --- ثبت مطالعه روایت و تاریخچه ---
  recordStoryView(storyId) {
    this.update((state) => {
      if (!state.viewedStories.includes(storyId)) {
        state.viewedStories.unshift(storyId);
      }
      return state;
    });
  },

  recordHistory({ contentId, contentType, title, route }) {
    this.update((state) => {
      state.history = state.history.filter(
        (item) => !(item.contentId === contentId && item.contentType === contentType)
      );
      state.history.unshift({
        contentId,
        contentType,
        title,
        route,
        visitedAt: new Date().toISOString()
      });
      if (state.history.length > 25) {
        state.history = state.history.slice(0, 25);
      }
      return state;
    });
  },

  // --- streak روزانه ---
  updateStreak() {
    const today = new Date().toISOString().slice(0, 10);
    this.update((state) => {
      if (!state.streak) state.streak = { current: 0, longest: 0, lastVisitDate: null };
      const last = state.streak.lastVisitDate;
      if (last === today) return state; // همین روز قبلاً ثبت شده

      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (last === yesterday) {
        state.streak.current += 1;
      } else {
        state.streak.current = 1;
      }
      state.streak.longest = Math.max(state.streak.longest, state.streak.current);
      state.streak.lastVisitDate = today;
      return state;
    });
  },

  getStreak() {
    const { streak } = this.load();
    return streak || { current: 0, longest: 0, lastVisitDate: null };
  },

  // --- badge / دستاورد ---
  unlockBadge(badgeId) {
    let isNew = false;
    this.update((state) => {
      if (!Array.isArray(state.badges)) state.badges = [];
      if (!state.badges.find((b) => b.id === badgeId)) {
        state.badges.push({ id: badgeId, unlockedAt: new Date().toISOString() });
        isNew = true;
      }
      return state;
    });
    return isNew;
  },

  checkAndUnlockBadges() {
    const state = this.load();
    const unlocked = [];

    const completedLessons = Object.values(state.lessonProgress || {})
      .filter((p) => p.isCompleted).length;
    const storiesRead = (state.viewedStories || []).length;
    const favCount = (state.favorites || []).length;
    const streak = (state.streak || {}).current || 0;

    const checks = [
      { id: 'first_lesson',   cond: completedLessons >= 1  },
      { id: 'five_lessons',   cond: completedLessons >= 5  },
      { id: 'first_story',    cond: storiesRead >= 1        },
      { id: 'five_stories',   cond: storiesRead >= 5        },
      { id: 'first_fav',      cond: favCount >= 1           },
      { id: 'streak_3',       cond: streak >= 3             },
      { id: 'streak_7',       cond: streak >= 7             },
    ];

    for (const { id, cond } of checks) {
      if (cond && this.unlockBadge(id)) unlocked.push(id);
    }
    return unlocked;
  }
};