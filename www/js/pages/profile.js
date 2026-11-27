import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

const BADGE_DEFS = [
  { id: 'first_lesson',  icon: '📖', label: 'اولین درس',      desc: 'اولین درس نهال آگاهی را تکمیل کردی' },
  { id: 'five_lessons',  icon: '🎓', label: 'پنج درس',        desc: 'پنج درس را با موفقیت گذراندی' },
  { id: 'first_story',   icon: '📜', label: 'اولین روایت',    desc: 'اولین روایت مستند را خواندی' },
  { id: 'five_stories',  icon: '🏛️', label: 'پنج روایت',     desc: 'پنج روایت مستند خواندی' },
  { id: 'first_fav',     icon: '⭐', label: 'نشانک‌گذار',     desc: 'اولین محتوا را ذخیره کردی' },
  { id: 'streak_3',      icon: '🔥', label: 'سه روز متوالی',  desc: 'سه روز پشت‌سرهم وارد شدی' },
  { id: 'streak_7',      icon: '💎', label: 'هفت روز متوالی', desc: 'یک هفته پشت‌سرهم — افتخار ریشه!' },
];

function renderBadges(unlockedIds) {
  return BADGE_DEFS.map((b) => {
    const unlocked = unlockedIds.includes(b.id);
    return `
      <div class="badge-item ${unlocked ? 'badge-item--unlocked' : 'badge-item--locked'}" title="${b.desc}">
        <span class="badge-icon">${unlocked ? b.icon : '🔒'}</span>
        <span class="badge-label">${b.label}</span>
      </div>
    `;
  }).join('');
}

const COLOR_THEMES = [
  {
    id: 'default',
    label: 'پیش‌فرض',
    primary: '#31B8AD',
    secondary: '#D6A84F'
  },
  {
    id: 'gold',
    label: 'زرد طلایی',
    primary: '#C89B30',
    secondary: '#E8C46A'
  },
  {
    id: 'rose',
    label: 'صورتی',
    primary: '#D4607A',
    secondary: '#F0A0B4'
  },
  {
    id: 'ocean',
    label: 'آبی اقیانوسی',
    primary: '#2E86C1',
    secondary: '#7FB3D3'
  },
  {
    id: 'forest',
    label: 'سبز طبیعت',
    primary: '#27AE60',
    secondary: '#82E0AA'
  }
];

function renderColorThemes(activeId) {
  return COLOR_THEMES.map((ct) => {
    const isActive = ct.id === activeId;
    return `
      <button
        type="button"
        class="color-theme-btn ${isActive ? 'active' : ''}"
        data-color-theme="${ct.id}"
        aria-label="تم ${ct.label}"
        title="${ct.label}"
      >
        <span class="color-theme-swatch" style="background:linear-gradient(135deg, ${ct.primary} 0%, ${ct.secondary} 100%);"></span>
        <span class="color-theme-name">${ct.label}</span>
      </button>
    `;
  }).join('');
}


const AVATARS = [
  {
    id: 'sprout',
    label: 'جوانه',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M12 10c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 13c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6z"/></svg>'
  },
  {
    id: 'compass',
    label: 'قطب‌نما',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.2,13.2 8.5,15.5 10.8,10.8"/></svg>'
  },
  {
    id: 'book',
    label: 'کتاب',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/></svg>'
  },
  {
    id: 'sun',
    label: 'امید',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>'
  }
];

const HISTORY_TYPE_LABELS = {
  lesson: 'نهال آگاهی',
  story: 'روایت مستند',
  province: 'اطلس ایران',
  initiative: 'فردای روشن',
  timeline: 'خط زمانی',
  media: 'رسانه ریشه'
};

function getAvatarSvg(avatarId) {
  const found = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
  return found.svg;
}

function renderAvatarOptions(activeId) {
  return AVATARS.map((av) => {
    const isActive = av.id === activeId;
    const borderStyle = isActive
      ? 'border-color:var(--accent-teal); background:var(--accent-teal-soft); color:var(--accent-teal);'
      : '';
    return `
      <button
        type="button"
        class="icon-btn"
        data-avatar-pick="${av.id}"
        aria-label="انتخاب آواتار ${av.label}"
        title="${av.label}"
        style="width:44px; height:44px; ${borderStyle}"
      >
        ${av.svg}
      </button>
    `;
  }).join('');
}

function renderCategoryReport(lessons, lessonProgress) {
  const map = new Map();
  lessons.forEach((l) => {
    const cat = l.category || 'عمومی';
    if (!map.has(cat)) map.set(cat, { total: 0, done: 0 });
    const entry = map.get(cat);
    entry.total += 1;
    if (lessonProgress[l.id]?.isCompleted) entry.done += 1;
  });

  const rows = [];
  map.forEach((val, catName) => {
    const pct = val.total > 0 ? Math.round((val.done / val.total) * 100) : 0;
    rows.push(`
      <div class="stack-sm" style="gap:5px;">
        <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
          <span>${escapeHtml(catName)}</span>
          <span style="color:var(--text-secondary);">${toPersianDigits(val.done)} از ${toPersianDigits(val.total)}</span>
        </div>
        <div class="progress-track" style="height:6px;">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>
      </div>
    `);
  });

  return rows.join('');
}

function renderQuizReport(lessons, lessonProgress) {
  const results = lessons
    .map((l) => ({ lesson: l, qr: lessonProgress[l.id]?.quizResult }))
    .filter((item) => Boolean(item.qr));

  if (!results.length) {
    return '<p style="font-size:0.83rem; color:var(--text-secondary);">هنوز آزمونکی ثبت نشده است. با پایان هر درس در بخش نهال آگاهی، نتیجه سنجش یادگیری اینجا نمایش داده می‌شود.</p>';
  }

  return results
    .map(({ lesson, qr }) => `
      <div class="card card-interactive" data-route="lesson/${escapeHtml(lesson.id)}" style="padding:11px 13px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div style="min-width:0;">
            <p style="font-size:0.86rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${escapeHtml(lesson.title)}
            </p>
            <span style="font-size:0.74rem; color:var(--text-muted);">${escapeHtml(lesson.category)}</span>
          </div>
          <span class="badge badge-teal" style="flex-shrink:0;">
            ${toPersianDigits(qr.correctCount)} از ${toPersianDigits(qr.totalCount)} (${toPersianDigits(qr.percent)}٪)
          </span>
        </div>
      </div>
    `)
    .join('');
}

function renderHistoryList(history) {
  if (!history.length) {
    return '<p style="font-size:0.83rem; color:var(--text-secondary);">هنوز فعالیتی ثبت نشده است. با مرور استان‌ها، درس‌ها یا روایت‌ها، تاریخچه مطالعه شما اینجا ذخیره می‌شود.</p>';
  }

  return history
    .slice(0, 8)
    .map((item) => {
      const label = HISTORY_TYPE_LABELS[item.contentType] || 'محتوا';
      return `
        <div class="card card-interactive" data-route="${escapeHtml(item.route)}" style="padding:11px 13px; display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <div style="min-width:0;">
            <span class="badge badge-neutral" style="margin-bottom:4px;">${escapeHtml(label)}</span>
            <p style="font-size:0.86rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${escapeHtml(item.title)}
            </p>
          </div>
          <svg width="17" height="17" style="color:var(--text-muted); flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </div>
      `;
    })
    .join('');
}

export const profilePage = {
  title: 'پروفایل من',
  subtitle: 'گزارش یادگیری و فعالیت محلی',
  parentTab: 'profile',

  render() {
    const state = Store.load();
    const lessons = DataService.getLessons();
    const stories = DataService.getStories();

    const completedLessonsCount = lessons.filter((l) => state.lessonProgress[l.id]?.isCompleted).length;
    const progressPercent = lessons.length > 0 ? Math.round((completedLessonsCount / lessons.length) * 100) : 0;
    const viewedStoriesCount = state.viewedStories.length;
    const favoritesCount = state.favorites.length;
    const lastActivity = state.history[0] || null;
    const streak = Store.getStreak();
    const unlockedBadges = Array.isArray(state.badges) ? state.badges.map((b) => b.id) : [];

    // اطلاعات لاگین
    const firstName    = state.profile.firstName || '';
    const lastName     = state.profile.lastName  || '';
    const fullName     = (firstName || lastName) ? `${firstName} ${lastName}`.trim() : state.profile.displayName;
    const cityName     = state.profile.cityName     || '';
    const provinceName = state.profile.provinceName || '';

    return `
      <div class="page-stack">

        <!-- کارت هویت محلی کاربر -->
        <section class="card stack-md">
          <div style="display:flex; align-items:center; gap:14px;">
            <div id="profile-avatar-preview" style="width:62px; height:62px; border-radius:18px; background:var(--accent-teal-soft); border:1px solid var(--accent-teal); color:var(--accent-teal); display:grid; place-items:center; flex-shrink:0;">
              <div style="width:32px; height:32px;">${getAvatarSvg(state.profile.avatar)}</div>
            </div>
            <div style="min-width:0; flex:1;">
              <h1 id="profile-name-heading" style="font-size:1.15rem; font-weight:800; line-height:1.3;">
                ${escapeHtml(fullName)}
              </h1>
              ${(cityName || provinceName) ? `
                <p style="font-size:0.8rem; color:var(--accent-teal); margin-top:3px; display:flex; align-items:center; gap:4px;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="13" height="13"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  ${escapeHtml(cityName)}${provinceName ? `، ${escapeHtml(provinceName)}` : ''}
                </p>
              ` : ''}
              <span class="badge badge-neutral" style="margin-top:6px; font-size:.68rem;">ذخیره آفلاین روی دستگاه</span>
            </div>
          </div>

          <!-- فرم ویرایش نام -->
          <div class="stack-sm" style="padding-top:12px; border-top:1px solid var(--border-subtle);">
            <label for="profile-name-input" style="font-size:0.78rem; color:var(--text-secondary);">نام نمایشی</label>
            <div style="display:flex; gap:8px;">
              <input
                type="text"
                id="profile-name-input"
                class="search-input"
                style="padding:9px 12px; font-size:0.88rem;"
                maxlength="32"
                value="${escapeHtml(state.profile.displayName)}"
                placeholder="نام دلخواه خود را بنویسید..."
              />
              <button type="button" id="profile-save-name-btn" class="btn btn-primary btn-sm" style="flex-shrink:0;">ذخیره</button>
            </div>

            <div style="margin-top:4px;">
              <span style="display:block; font-size:0.78rem; color:var(--text-secondary); margin-bottom:8px;">انتخاب آواتار</span>
              <div id="profile-avatar-picker" style="display:flex; gap:10px;">
                ${renderAvatarOptions(state.profile.avatar)}
              </div>
            </div>
          </div>
        </section>

        <!-- streak + آمار -->
        <section class="grid-2">
          <div class="stat-card" style="${streak.current >= 3 ? 'border-color:var(--accent-gold);' : ''}">
            <div class="stat-value" style="color:var(--accent-gold);">
              ${toPersianDigits(streak.current)} 🔥
            </div>
            <div class="stat-label">روز متوالی</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${toPersianDigits(streak.longest)}</div>
            <div class="stat-label">بهترین streak</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${toPersianDigits(completedLessonsCount)} / ${toPersianDigits(lessons.length)}</div>
            <div class="stat-label">درس‌های تکمیل‌شده</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:var(--accent-teal);">${toPersianDigits(progressPercent)}٪</div>
            <div class="stat-label">پیشرفت کل</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:var(--accent-teal);">${toPersianDigits(viewedStoriesCount)} / ${toPersianDigits(stories.length)}</div>
            <div class="stat-label">روایت‌های خوانده‌شده</div>
          </div>
          <button type="button" class="stat-card card-interactive" data-route="favorites" style="width:100%;">
            <div class="stat-value">${toPersianDigits(favoritesCount)}</div>
            <div class="stat-label">علاقه‌مندی‌ها</div>
          </button>
        </section>

        <!-- دستاوردها (badge) -->
        <section class="card stack-sm">
          <div class="section-head" style="margin-bottom:4px;">
            <div>
              <h2 class="section-title">دستاوردها</h2>
              <p class="section-sub">${toPersianDigits(unlockedBadges.length)} از ${toPersianDigits(BADGE_DEFS.length)} نشان کسب شده</p>
            </div>
          </div>
          <div class="badge-grid">
            ${renderBadges(unlockedBadges)}
          </div>
        </section>

        <!-- گزارش یادگیری و پیشرفت موضوعات -->
        <section class="card stack-md">
          <div class="section-head" style="margin-bottom:0;">
            <div>
              <h2 class="section-title">گزارش یادگیری</h2>
              <p class="section-sub">وضعیت مطالعه در دسته‌بندی‌های نهال آگاهی</p>
            </div>
          </div>

          <div class="progress-track">
            <div class="progress-fill" style="width:${progressPercent}%;"></div>
          </div>

          <div class="stack-sm">
            ${renderCategoryReport(lessons, state.lessonProgress)}
          </div>

          ${lastActivity ? `
            <div style="padding-top:10px; border-top:1px solid var(--border-subtle); font-size:0.8rem; color:var(--text-secondary);">
              آخرین فعالیت: <strong style="color:var(--text-primary);">${escapeHtml(lastActivity.title)}</strong>
            </div>
          ` : ''}
        </section>

        <!-- نتایج آزمونک‌ها -->
        <section class="stack-sm">
          <div class="section-head" style="margin-bottom:0;">
            <div>
              <h2 class="section-title">نتایج آزمونک‌ها</h2>
              <p class="section-sub">مرور درک مفاهیم درس‌های گذرانده‌شده</p>
            </div>
          </div>
          <div class="stack-sm">
            ${renderQuizReport(lessons, state.lessonProgress)}
          </div>
        </section>

        <!-- تاریخچه مطالعه -->
        <section class="stack-sm">
          <div class="section-head" style="margin-bottom:0;">
            <div>
              <h2 class="section-title">تاریخچه مطالعه</h2>
              <p class="section-sub">آخرین صفحاتی که در ریشه مرور کرده‌اید</p>
            </div>
          </div>
          <div class="stack-sm">
            ${renderHistoryList(state.history)}
          </div>
        </section>

        <!-- انتخاب تم رنگی -->
        <section class="card stack-sm">
          <div class="section-head" style="margin-bottom:4px;">
            <div>
              <h2 class="section-title">تم رنگی اپ</h2>
              <p class="section-sub">رنگ accent اپلیکیشن را تغییر دهید</p>
            </div>
          </div>
          <div id="color-theme-picker" class="color-theme-grid">
            ${renderColorThemes(state.settings.colorTheme || 'default')}
          </div>
        </section>

        <!-- دسترسی سریع به تنظیمات -->
        <section>
          <button type="button" class="btn btn-secondary btn-block" data-route="settings">
            تنظیمات اپلیکیشن و منابع محتوایی
          </button>
        </section>

      </div>
    `;
  },

  mount(container, { showToast }) {
    const nameInput = container.querySelector('#profile-name-input');
    const saveNameBtn = container.querySelector('#profile-save-name-btn');
    const nameHeading = container.querySelector('#profile-name-heading');
    const avatarPicker = container.querySelector('#profile-avatar-picker');
    const avatarPreview = container.querySelector('#profile-avatar-preview');

    const saveDisplayName = () => {
      const cleaned = nameInput.value.trim();
      if (!cleaned) {
        showToast('لطفاً یک نام معتبر وارد کنید');
        return;
      }
      Store.update((s) => {
        s.profile.displayName = cleaned;
        return s;
      });
      nameHeading.textContent = cleaned;
      showToast('نام نمایشی ذخیره شد');
    };

    saveNameBtn.addEventListener('click', saveDisplayName);
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveDisplayName();
    });

    avatarPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-avatar-pick]');
      if (!btn) return;
      const picked = btn.dataset.avatarPick;

      Store.update((s) => {
        s.profile.avatar = picked;
        return s;
      });

      avatarPreview.innerHTML = `<div style="width:32px; height:32px;">${getAvatarSvg(picked)}</div>`;
      avatarPicker.innerHTML = renderAvatarOptions(picked);
      showToast('آواتار پروفایل تغییر کرد');
    });

    // ---- تم رنگی ----
    const colorPicker = container.querySelector('#color-theme-picker');
    if (colorPicker) {
      colorPicker.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-color-theme]');
        if (!btn) return;
        const themeId = btn.dataset.colorTheme;

        Store.update((s) => {
          s.settings.colorTheme = themeId;
          return s;
        });
        Store.applyPreferences();

        colorPicker.innerHTML = renderColorThemes(themeId);
        const name = COLOR_THEMES.find((t) => t.id === themeId)?.label || '';
        showToast(`تم «${name}» فعال شد`);
      });
    }
  }
};