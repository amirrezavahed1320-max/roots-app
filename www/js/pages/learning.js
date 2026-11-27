import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, matchesPersianQuery, toPersianDigits } from '../utils/persian.js';

const CATEGORIES = [
  'همه',
  'امید اجتماعی',
  'مقاومت مردمی',
  'ایثار و فداکاری',
  'همبستگی اجتماعی',
  'مسئولیت اجتماعی',
  'فعالیت جهادی',
  'نقش جوانان در آینده'
];

function bookmarkIcon(saved) {
  if (saved) {
    return '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>';
}

function renderCategoryChips() {
  return CATEGORIES.map((cat, idx) => {
    const activeClass = idx === 0 ? 'active' : '';
    const safeCat = escapeHtml(cat);
    return `<button type="button" class="chip ${activeClass}" data-category="${safeCat}">${safeCat}</button>`;
  }).join('');
}

function renderLessonCard(lesson) {
  const prog = Store.getLessonProgress(lesson.id);
  const saved = Store.isFavorite(lesson.id, 'lesson');
  const percent = prog.isCompleted ? 100 : Math.min(99, prog.lastReadPosition || 0);
  const questionsCount = Array.isArray(lesson.questions) ? lesson.questions.length : 0;

  let statusBadge = '';
  if (prog.isCompleted) {
    statusBadge = '<span class="badge badge-gold">تکمیل‌شده</span>';
  } else if (percent > 0) {
    statusBadge = `<span class="badge badge-neutral">در حال مطالعه (${toPersianDigits(percent)}٪)</span>`;
  }

  const progressBarHtml = percent > 0
    ? `<div class="progress-track" style="height:5px; margin-bottom:10px;"><div class="progress-fill" style="width:${percent}%;"></div></div>`
    : '';

  const quizInfoHtml = prog.quizResult
    ? `<span style="font-size:0.76rem; color:var(--accent-teal);">نتیجه آزمونک: ${toPersianDigits(prog.quizResult.correctCount)} از ${toPersianDigits(prog.quizResult.totalCount)}</span>`
    : '<span style="font-size:0.76rem; color:var(--text-muted);">شامل مثال واقعی و آزمونک</span>';

  const ctaLabel = prog.isCompleted ? 'مرور مجدد' : (percent > 0 ? 'ادامه مطالعه' : 'شروع درس');
  const safeId = escapeHtml(lesson.id);
  const safeTitle = escapeHtml(lesson.title);

  return `
    <article class="editorial-card card-interactive" data-route="lesson/${safeId}">
      <div class="editorial-cover" style="aspect-ratio: 21 / 9;">
        <img src="${escapeHtml(lesson.image)}" alt="${safeTitle}" loading="lazy" />
        <div class="editorial-cover-badges">
          <span class="badge badge-teal">${escapeHtml(lesson.category)}</span>
          <button
            type="button"
            class="fav-btn ${saved ? 'saved' : ''}"
            data-stop-nav
            data-fav-id="${safeId}"
            aria-label="ذخیره درس"
          >
            ${bookmarkIcon(saved)}
          </button>
        </div>
      </div>

      <div class="editorial-body">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
          <span style="font-size:0.75rem; color:var(--text-muted);">
            ${toPersianDigits(lesson.duration)} دقیقه مطالعه • ${toPersianDigits(questionsCount)} پرسش
          </span>
          ${statusBadge}
        </div>

        <h2 class="editorial-title">${safeTitle}</h2>
        <p class="editorial-summary">${escapeHtml(lesson.description)}</p>

        ${progressBarHtml}

        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          ${quizInfoHtml}
          <button type="button" class="btn btn-secondary btn-sm" data-route="lesson/${safeId}">
            ${ctaLabel}
          </button>
        </div>
      </div>
    </article>
  `;
}

export const learningPage = {
  title: 'نهال آگاهی',
  subtitle: 'درس‌های کوتاه و سنجش یادگیری',
  parentTab: 'learning',

  render() {
    const lessons = DataService.getLessons();
    const state = Store.load();
    const completedCount = lessons.filter((l) => state.lessonProgress[l.id]?.isCompleted).length;
    const progressPercent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

    return `
      <div class="page-stack">

        <section class="card stack-sm">
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
            <div>
              <h1 class="section-title" style="font-size:1.18rem;">نهال آگاهی</h1>
              <p class="section-sub">درس‌های کوتاه ۲ تا ۵ دقیقه‌ای درباره امید، مقاومت و همبستگی</p>
            </div>
            <span class="badge badge-teal">${toPersianDigits(progressPercent)}٪ پیشرفت</span>
          </div>

          <div class="progress-track" aria-label="درصد تکمیل درس‌ها">
            <div class="progress-fill" style="width:${progressPercent}%;"></div>
          </div>

          <p style="font-size:0.78rem; color:var(--text-secondary);">
            ${toPersianDigits(completedCount)} از ${toPersianDigits(lessons.length)} درس تکمیل شده است.
          </p>
        </section>

        <section>
          <div class="search-input-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="M20 20l-3.5-3.5"/>
            </svg>
            <input
              type="search"
              id="learning-search-input"
              class="search-input"
              placeholder="جست‌وجو در درس‌ها و موضوعات (مثلاً قنات، ایثار، جوانان)..."
              autocomplete="off"
            />
          </div>
        </section>

        <section class="stack-sm">
          <div class="chips-row" id="learning-status-tabs" role="tablist" aria-label="فیلتر وضعیت درس‌ها">
            <button type="button" class="chip active" data-status-tab="all">پیشنهادی (${toPersianDigits(lessons.length)})</button>
            <button type="button" class="chip" data-status-tab="completed">تکمیل‌شده (${toPersianDigits(completedCount)})</button>
            <button type="button" class="chip" data-status-tab="saved">ذخیره‌شده</button>
          </div>

          <div class="chips-row" id="learning-category-chips" aria-label="دسته‌بندی موضوعات">
            ${renderCategoryChips()}
          </div>
        </section>

        <section id="learning-list" class="stack-md"></section>

      </div>
    `;
  },

  mount(container, { showToast }) {
    const lessons = DataService.getLessons();
    const listEl = container.querySelector('#learning-list');
    const searchInput = container.querySelector('#learning-search-input');
    const statusTabsWrap = container.querySelector('#learning-status-tabs');
    const categoryWrap = container.querySelector('#learning-category-chips');

    let activeStatus = 'all';
    let activeCategory = 'همه';
    let searchQuery = '';

    const renderList = () => {
      const state = Store.load();

      const filtered = lessons.filter((lesson) => {
        const prog = state.lessonProgress[lesson.id];
        const isSaved = Store.isFavorite(lesson.id, 'lesson');

        if (activeStatus === 'completed' && !prog?.isCompleted) return false;
        if (activeStatus === 'saved' && !isSaved) return false;
        if (activeCategory !== 'همه' && lesson.category !== activeCategory) return false;

        if (searchQuery) {
          const hay = `${lesson.title} ${lesson.description} ${lesson.category}`;
          if (!matchesPersianQuery(hay, searchQuery)) return false;
        }
        return true;
      });

      if (!filtered.length) {
        let emptyTitle = 'درسی با این مشخصات یافت نشد';
        if (activeStatus === 'completed') emptyTitle = 'هنوز درسی را تکمیل نکرده‌اید';
        else if (activeStatus === 'saved') emptyTitle = 'درسی در علاقه‌مندی‌ها ذخیره نشده است';

        listEl.innerHTML = `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20V10"/>
              <path d="M12 10c0-4 3-7 7-7 0 4-3 7-7 7z"/>
              <path d="M12 13c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6z"/>
            </svg>
            <h3>${emptyTitle}</h3>
            <p>فیلترها را تغییر دهید یا مطالعه نخستین درس را آغاز کنید.</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered.map(renderLessonCard).join('');
    };

    renderList();

    statusTabsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-status-tab]');
      if (!btn) return;
      activeStatus = btn.dataset.statusTab;
      statusTabsWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderList();
    });

    categoryWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      activeCategory = btn.dataset.category;
      categoryWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderList();
    });

    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderList();
    });

    const onListClick = (e) => {
      const favBtn = e.target.closest('[data-fav-id]');
      if (!favBtn) return;
      e.stopPropagation();

      const added = Store.toggleFavorite(favBtn.dataset.favId, 'lesson');
      showToast(added ? 'درس در علاقه‌مندی‌ها ذخیره شد' : 'درس از علاقه‌مندی‌ها حذف شد');
      renderList();
    };

    listEl.addEventListener('click', onListClick);
    return () => listEl.removeEventListener('click', onListClick);
  }
};