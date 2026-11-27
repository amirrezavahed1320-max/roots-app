import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, matchesPersianQuery, toPersianDigits } from '../utils/persian.js';

const STORY_CATEGORIES = [
  'همه',
  'ایثار و فداکاری',
  'همبستگی مردم',
  'فعالیت‌های جهادی',
  'روایت‌های تاریخی',
  'مقاومت اجتماعی',
  'چهره‌های الهام‌بخش'
];

function bookmarkIcon(saved) {
  return saved
    ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`;
}

export const storiesPage = {
  title: 'ریشه‌های ماندگار',
  subtitle: 'روایت‌های واقعی و مستند ایران',
  parentTab: 'stories',

  render() {
    const stories = DataService.getStories();

    return `
      <div class="page-stack">

        <!-- عنوان و معرفی بخش روایت‌ها -->
        <section style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
          <div>
            <h1 class="section-title" style="font-size:1.2rem;">ریشه‌های ماندگار</h1>
            <p class="section-sub">داستان‌های مستند از ایستادگی، همبستگی و چهره‌های اثرگذار سراسر ایران</p>
          </div>
          <span class="badge badge-gold">${toPersianDigits(stories.length)} روایت</span>
        </section>

        <!-- جست‌وجو در روایت‌ها -->
        <section>
          <div class="search-input-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="M20 20l-3.5-3.5"/>
            </svg>
            <input
              type="search"
              id="stories-search-input"
              class="search-input"
              placeholder="جست‌وجو در عنوان، شهر یا موضوع روایت..."
              autocomplete="off"
            />
          </div>
        </section>

        <!-- دسته‌بندی ۶ گانه سند -->
        <section class="chips-row" id="stories-category-chips" aria-label="دسته‌بندی روایت‌ها">
          ${STORY_CATEGORIES.map(
            (cat, idx) => `
            <button type="button" class="chip ${idx === 0 ? 'active' : ''}" data-story-cat="${escapeHtml(cat)}">
              ${escapeHtml(cat)}
            </button>
          `
          ).join('')}
        </section>

        <!-- دسترسی سریع به خط زمانی و فردای روشن -->
        <section class="grid-2">
          <button type="button" class="card card-interactive" data-route="timeline" style="text-align:right; padding:12px;">
            <span class="badge badge-teal" style="margin-bottom:6px;">خط زمانی</span>
            <span style="display:block; font-size:0.86rem; font-weight:700;">مرور تاریخی رویدادها</span>
          </button>
          <button type="button" class="card card-interactive" data-route="initiatives" style="text-align:right; padding:12px;">
            <span class="badge badge-warning" style="margin-bottom:6px;">فردای روشن</span>
            <span style="display:block; font-size:0.86rem; font-weight:700;">فعالیت‌های مردمی</span>
          </button>
        </section>

        <!-- فهرست کارت‌های Editorial -->
        <section id="stories-list" class="stack-md"></section>

      </div>
    `;
  },

  mount(container, { showToast }) {
    const stories = DataService.getStories();
    const listEl = container.querySelector('#stories-list');
    const searchInput = container.querySelector('#stories-search-input');
    const catWrap = container.querySelector('#stories-category-chips');

    let activeCategory = 'همه';
    let searchQuery = '';

    const renderList = () => {
      const state = Store.load();

      const filtered = stories.filter((story) => {
        if (activeCategory !== 'همه' && story.category !== activeCategory) return false;
        if (searchQuery) {
          const hay = `${story.title} ${story.summary} ${story.locationLabel} ${story.category} ${story.date}`;
          if (!matchesPersianQuery(hay, searchQuery)) return false;
        }
        return true;
      });

      if (!filtered.length) {
        listEl.innerHTML = `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z"/>
              <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>
            </svg>
            <h3>روایتی در این دسته‌بندی یافت نشد</h3>
            <p>عبارت جست‌وجو یا فیلتر انتخاب‌شده را تغییر دهید.</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered
        .map((story) => {
          const saved = Store.isFavorite(story.id, 'story');
          const viewed = state.viewedStories.includes(story.id);

          return `
            <article class="editorial-card card-interactive" data-route="story/${escapeHtml(story.id)}">
              <div class="editorial-cover">
                <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.title)}" loading="lazy" />
                <div class="editorial-cover-badges">
                  <div style="display:flex; gap:6px; align-items:center;">
                    <span class="badge badge-gold">${escapeHtml(story.category)}</span>
                    ${viewed ? '<span class="badge badge-neutral">خوانده‌شده</span>' : ''}
                  </div>
                  <button
                    type="button"
                    class="fav-btn ${saved ? 'saved' : ''}"
                    data-stop-nav
                    data-fav-id="${escapeHtml(story.id)}"
                    aria-label="ذخیره روایت"
                  >
                    ${bookmarkIcon(saved)}
                  </button>
                </div>
              </div>

              <div class="editorial-body">
                <h2 class="editorial-title">${escapeHtml(story.title)}</h2>
                <p class="editorial-summary">${escapeHtml(story.summary)}</p>

                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                  <div class="meta-row">
                    <span class="meta-item">${escapeHtml(story.locationLabel)}</span>
                    <span class="meta-item">• ${toPersianDigits(story.duration)} دقیقه</span>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-route="story/${escapeHtml(story.id)}">
                    مشاهده روایت
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    };

    renderList();

    catWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-story-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.storyCat;
      catWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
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

      const added = Store.toggleFavorite(favBtn.dataset.favId, 'story');
      showToast(added ? 'روایت در علاقه‌مندی‌ها ذخیره شد' : 'روایت از علاقه‌مندی‌ها حذف شد');
      renderList();
    };

    listEl.addEventListener('click', onListClick);
    return () => listEl.removeEventListener('click', onListClick);
  }
};