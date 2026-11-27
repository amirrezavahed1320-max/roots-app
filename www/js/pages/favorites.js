import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

const FAV_FILTERS = [
  { key: 'all', label: 'همه' },
  { key: 'lesson', label: 'درس‌ها' },
  { key: 'story', label: 'روایت‌ها' },
  { key: 'initiative', label: 'فردای روشن' },
  { key: 'media', label: 'رسانه‌ها' }
];

function renderFavoriteItem(entry) {
  const item = entry.resolved;
  const safeRoute = escapeHtml(item.route);
  const safeId = escapeHtml(entry.contentId);
  const safeType = escapeHtml(entry.contentType);
  const subtitle = item.description || item.summary || '';

  return `
    <article class="card card-interactive" data-route="${safeRoute}" style="padding:13px 14px;">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
        <div style="min-width:0; flex:1;">
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="badge badge-gold">${escapeHtml(item.typeLabel)}</span>
            ${item.category ? `<span class="badge badge-neutral">${escapeHtml(item.category)}</span>` : ''}
          </div>
          <h2 style="font-size:0.95rem; font-weight:800; line-height:1.45; margin-bottom:4px;">
            ${escapeHtml(item.title)}
          </h2>
          <p style="font-size:0.8rem; color:var(--text-secondary); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
            ${escapeHtml(subtitle)}
          </p>
        </div>

        <button
          type="button"
          class="icon-btn"
          data-stop-nav
          data-remove-id="${safeId}"
          data-remove-type="${safeType}"
          aria-label="حذف از علاقه‌مندی‌ها"
          title="حذف از علاقه‌مندی‌ها"
          style="color:var(--accent-danger); flex-shrink:0;"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
    </article>
  `;
}

export const favoritesPage = {
  title: 'علاقه‌مندی‌ها',
  subtitle: 'محتواهای ذخیره‌شده روی دستگاه شما',
  parentTab: 'profile',

  render() {
    const chipsHtml = FAV_FILTERS.map((f, idx) => {
      const active = idx === 0 ? 'active' : '';
      return `<button type="button" class="chip ${active}" data-fav-filter="${f.key}">${f.label}</button>`;
    }).join('');

    return `
      <div class="page-stack">

        <section style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
          <div>
            <h1 class="section-title" style="font-size:1.2rem;">علاقه‌مندی‌های من</h1>
            <p class="section-sub">درس‌ها، روایت‌ها، فعالیت‌ها و رسانه‌هایی که برای مرور بعدی ذخیره کرده‌اید</p>
          </div>
          <span class="badge badge-gold" id="fav-count-badge">۰ مورد</span>
        </section>

        <section class="chips-row" id="fav-filter-chips">${chipsHtml}</section>

        <section id="fav-list-wrap" class="stack-sm"></section>

      </div>
    `;
  },

  mount(container, { showToast }) {
    const listWrap = container.querySelector('#fav-list-wrap');
    const chipsWrap = container.querySelector('#fav-filter-chips');
    const countBadge = container.querySelector('#fav-count-badge');
    let activeFilter = 'all';

    const renderList = () => {
      const { favorites } = Store.load();
      const resolvedList = favorites
        .map((fav) => ({
          ...fav,
          resolved: DataService.resolveContent(fav.contentId, fav.contentType)
        }))
        .filter((entry) => entry.resolved !== null);

      countBadge.textContent = `${toPersianDigits(resolvedList.length)} مورد`;

      const filtered = resolvedList.filter(
        (entry) => activeFilter === 'all' || entry.contentType === activeFilter
      );

      if (!filtered.length) {
        listWrap.innerHTML = `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
              <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/>
            </svg>
            <h3>موردی ذخیره نشده است</h3>
            <p>در صفحات درس‌ها، روایت‌ها و رسانه‌ها روی آیکون نشانک بزنید تا در اینجا نگه داشته شوند.</p>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:14px;" data-route="stories">
              مرور روایت‌ها
            </button>
          </div>
        `;
        return;
      }

      listWrap.innerHTML = filtered.map(renderFavoriteItem).join('');
    };

    renderList();

    chipsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fav-filter]');
      if (!btn) return;
      activeFilter = btn.dataset.favFilter;
      chipsWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderList();
    });

    const onRemove = (e) => {
      const btn = e.target.closest('[data-remove-id]');
      if (!btn) return;
      e.stopPropagation();

      Store.toggleFavorite(btn.dataset.removeId, btn.dataset.removeType);
      showToast('از علاقه‌مندی‌ها حذف شد');
      renderList();
    };

    listWrap.addEventListener('click', onRemove);
    return () => listWrap.removeEventListener('click', onRemove);
  }
};