import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, matchesPersianQuery, toPersianDigits } from '../utils/persian.js';

function bookmarkIcon(saved) {
  return saved
    ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`;
}

function renderDetailView(item, setHeader) {
  setHeader('فردای روشن', item.category);

  const saved = Store.isFavorite(item.id, 'initiative');
  const province = DataService.getProvinceById(item.provinceId);
  const sources = Array.isArray(item.sources) ? item.sources : [];
  const otherItems = DataService.getInitiatives()
    .filter((x) => x.id !== item.id)
    .slice(0, 3);

  return `
    <article class="page-stack">

      <!-- تصویر و معرفی فعالیت -->
      <section class="article-hero">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
        <div style="padding:16px; background:var(--bg-card);">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="badge badge-warning">${escapeHtml(item.category)}</span>
              ${item.isSampleData ? '<span class="badge badge-neutral">نمونه آزمایشی</span>' : ''}
            </div>
            <button
              type="button"
              class="fav-btn ${saved ? 'saved' : ''}"
              data-init-detail-fav
              aria-label="ذخیره فعالیت مردمی"
              style="position:static;"
            >
              ${bookmarkIcon(saved)}
            </button>
          </div>

          <h1 style="font-size:1.24rem; font-weight:800; line-height:1.5; margin-bottom:8px;">
            ${escapeHtml(item.title)}
          </h1>

          <p style="font-size:0.88rem; color:var(--text-secondary); line-height:1.8; margin-bottom:12px;">
            ${escapeHtml(item.summary)}
          </p>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding-top:10px; border-top:1px solid var(--border-subtle);">
            <span style="font-size:0.8rem; color:var(--accent-teal);">محل انجام: ${escapeHtml(item.locationLabel)}</span>
            ${province ? `
              <button type="button" class="btn btn-secondary btn-sm" data-route="province/${escapeHtml(province.id)}">
                استان ${escapeHtml(province.name)}
              </button>
            ` : ''}
          </div>
        </div>
      </section>

      <!-- سه گام مستند: نیاز اولیه، اقدام انجام‌شده، نتیجه و اثر -->
      <section class="stack-sm">
        <div class="impact-step problem">
          <span class="badge badge-warning" style="margin-bottom:6px;">۱. مشکل یا نیاز اولیه</span>
          <p style="font-size:0.9rem; color:var(--text-primary); line-height:1.85;">
            ${escapeHtml(item.problem)}
          </p>
        </div>

        <div class="impact-step action">
          <span class="badge badge-teal" style="margin-bottom:6px;">۲. اقدام انجام‌شده</span>
          <p style="font-size:0.9rem; color:var(--text-primary); line-height:1.85;">
            ${escapeHtml(item.action)}
          </p>
        </div>

        <div class="impact-step result">
          <span class="badge badge-gold" style="margin-bottom:6px;">۳. نتیجه و اثر اجتماعی</span>
          <p style="font-size:0.9rem; color:var(--text-primary); line-height:1.85;">
            ${escapeHtml(item.result)}
          </p>
        </div>
      </section>

      <!-- منبع اطلاعات -->
      ${sources.length > 0 ? `
        <section class="source-box">
          <strong>منبع اطلاعات</strong>
          <ul style="padding-right:18px; margin-top:6px;">
            ${sources.map((src) => `<li>${escapeHtml(src)}</li>`).join('')}
          </ul>
        </section>
      ` : ''}

      <!-- دکمه ذخیره در پایین -->
      <section>
        <button
          type="button"
          id="init-bottom-fav-btn"
          class="btn ${saved ? 'btn-secondary' : 'btn-gold'} btn-block"
          data-init-detail-fav
        >
          ${saved ? 'ذخیره‌شده در علاقه‌مندی‌ها (حذف)' : 'ذخیره این فعالیت در علاقه‌مندی‌ها'}
        </button>
      </section>

      <!-- دیگر فعالیت‌های امیدبخش -->
      ${otherItems.length > 0 ? `
        <section>
          <div class="section-head">
            <h2 class="section-title">دیگر فعالیت‌های فردای روشن</h2>
            <button type="button" class="section-link" data-route="initiatives">مشاهده همه</button>
          </div>
          <div class="stack-sm">
            ${otherItems.map((other) => `
              <div class="card card-interactive" data-route="initiatives/${escapeHtml(other.id)}" style="padding:12px 14px;">
                <span class="badge badge-warning" style="margin-bottom:6px;">${escapeHtml(other.category)}</span>
                <h3 style="font-size:0.92rem; font-weight:800; line-height:1.45;">${escapeHtml(other.title)}</h3>
                <p style="font-size:0.78rem; color:var(--text-secondary); margin-top:4px;">${escapeHtml(other.locationLabel)}</p>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

    </article>
  `;
}

export const initiativesPage = {
  title: 'فردای روشن',
  subtitle: 'فعالیت‌های واقعی و امیدبخش مردمی',
  parentTab: 'initiatives',

  render({ param, setHeader }) {
    if (param) {
      const item = DataService.getInitiativeById(param);
      if (!item) {
        return `
          <div class="empty-state">
            <h3>فعالیت مورد نظر یافت نشد</h3>
            <p>برای دیدن تمام نمونه‌های امید در عمل، به فهرست فردای روشن بازگردید.</p>
            <button class="btn btn-primary btn-sm" style="margin-top:14px;" data-route="initiatives" type="button">
              فهرست فردای روشن
            </button>
          </div>
        `;
      }
      return renderDetailView(item, setHeader);
    }

    const initiatives = DataService.getInitiatives();
    const categories = ['همه', ...new Set(initiatives.map((i) => i.category).filter(Boolean))];

    return `
      <div class="page-stack">

        <!-- معرفی بخش -->
        <section style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
          <div>
            <h1 class="section-title" style="font-size:1.2rem;">فردای روشن</h1>
            <p class="section-sub">نمونه‌هایی از امید در عمل: مدرسه‌سازی، درختکاری، همیاری و نوآوری‌های محلی</p>
          </div>
          <span class="badge badge-warning">${toPersianDigits(initiatives.length)} فعالیت</span>
        </section>

        <!-- جست‌وجو -->
        <section>
          <div class="search-input-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="M20 20l-3.5-3.5"/>
            </svg>
            <input
              type="search"
              id="init-search-input"
              class="search-input"
              placeholder="جست‌وجو در فعالیت‌های مردمی (مثلاً مدرسه، سیلاب، قنات)..."
              autocomplete="off"
            />
          </div>
        </section>

        <!-- فیلتر موضوع -->
        <section class="chips-row" id="init-category-chips" aria-label="فیلتر موضوع فعالیت‌ها">
          ${categories.map((cat, idx) => `
            <button type="button" class="chip ${idx === 0 ? 'active' : ''}" data-init-cat="${escapeHtml(cat)}">
              ${escapeHtml(cat)}
            </button>
          `).join('')}
        </section>

        <!-- فهرست کارت‌ها -->
        <section id="init-list" class="stack-md"></section>

      </div>
    `;
  },

  mount(container, { param, showToast }) {
    // حالت صفحه جزئیات
    if (param) {
      const item = DataService.getInitiativeById(param);
      if (!item) return;

      Store.recordHistory({
        contentId: item.id,
        contentType: 'initiative',
        title: item.title,
        route: `initiatives/${item.id}`
      });

      const onDetailClick = (e) => {
        const btn = e.target.closest('[data-init-detail-fav]');
        if (!btn) return;
        const added = Store.toggleFavorite(item.id, 'initiative');

        container.querySelectorAll('.fav-btn[data-init-detail-fav]').forEach((b) => {
          b.classList.toggle('saved', added);
          b.innerHTML = bookmarkIcon(added);
        });

        const bottomBtn = container.querySelector('#init-bottom-fav-btn');
        if (bottomBtn) {
          bottomBtn.className = `btn ${added ? 'btn-secondary' : 'btn-gold'} btn-block`;
          bottomBtn.textContent = added
            ? 'ذخیره‌شده در علاقه‌مندی‌ها (حذف)'
            : 'ذخیره این فعالیت در علاقه‌مندی‌ها';
        }
        showToast(added ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد');
      };

      container.addEventListener('click', onDetailClick);
      return () => container.removeEventListener('click', onDetailClick);
    }

    // حالت صفحه فهرست
    const initiatives = DataService.getInitiatives();
    const listEl = container.querySelector('#init-list');
    const searchInput = container.querySelector('#init-search-input');
    const catWrap = container.querySelector('#init-category-chips');

    let activeCategory = 'همه';
    let searchQuery = '';

    const renderList = () => {
      const filtered = initiatives.filter((item) => {
        if (activeCategory !== 'همه' && item.category !== activeCategory) return false;
        if (searchQuery) {
          const hay = `${item.title} ${item.summary} ${item.locationLabel} ${item.category} ${item.problem}`;
          if (!matchesPersianQuery(hay, searchQuery)) return false;
        }
        return true;
      });

      if (!filtered.length) {
        listEl.innerHTML = `
          <div class="empty-state">
            <h3>فعالیتی با این مشخصات یافت نشد</h3>
            <p>فیلتر موضوع یا عبارت جست‌وجو را تغییر دهید.</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered
        .map((item) => {
          const saved = Store.isFavorite(item.id, 'initiative');
          return `
            <article class="editorial-card card-interactive" data-route="initiatives/${escapeHtml(item.id)}">
              <div class="editorial-cover" style="aspect-ratio:21/9;">
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
                <div class="editorial-cover-badges">
                  <div style="display:flex; gap:6px;">
                    <span class="badge badge-warning">${escapeHtml(item.category)}</span>
                    ${item.isSampleData ? '<span class="badge badge-neutral">نمونه آزمایشی</span>' : ''}
                  </div>
                  <button
                    type="button"
                    class="fav-btn ${saved ? 'saved' : ''}"
                    data-stop-nav
                    data-init-fav="${escapeHtml(item.id)}"
                    aria-label="ذخیره فعالیت"
                  >
                    ${bookmarkIcon(saved)}
                  </button>
                </div>
              </div>
              <div class="editorial-body">
                <h2 class="editorial-title">${escapeHtml(item.title)}</h2>
                <p class="editorial-summary">${escapeHtml(item.summary)}</p>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                  <span style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(item.locationLabel)}</span>
                  <button type="button" class="btn btn-secondary btn-sm" data-route="initiatives/${escapeHtml(item.id)}">
                    جزئیات و اثر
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
      const btn = e.target.closest('[data-init-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.initCat;
      catWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderList();
    });

    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderList();
    });

    const onListClick = (e) => {
      const btn = e.target.closest('[data-init-fav]');
      if (!btn) return;
      e.stopPropagation();
      const added = Store.toggleFavorite(btn.dataset.initFav, 'initiative');
      showToast(added ? 'فعالیت در علاقه‌مندی‌ها ذخیره شد' : 'از علاقه‌مندی‌ها حذف شد');
      renderList();
    };

    listEl.addEventListener('click', onListClick);
    return () => listEl.removeEventListener('click', onListClick);
  }
};