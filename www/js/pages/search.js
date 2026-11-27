import { DataService } from '../dataService.js';
import { escapeHtml, matchesPersianQuery, toPersianDigits } from '../utils/persian.js';

const SUGGESTIONS = ['خرمشهر', 'قنات', 'مدرسه سازی', 'باغچه‌بان', 'هیرکانی', 'ایثار'];

function buildSearchIndex() {
  const items = [];

  DataService.getProvinces().forEach((p) => {
    items.push({
      type: 'province',
      groupLabel: 'استان‌ها و شهرها',
      badge: 'استان',
      badgeClass: 'badge-teal',
      title: `استان ${p.name}`,
      subtitle: p.tagline,
      provinceId: p.id,
      category: p.region,
      duration: 0,
      route: `province/${p.id}`,
      searchText: `${p.name} ${p.region} ${p.tagline} ${p.description}`
    });

    (p.cities || []).forEach((c) => {
      items.push({
        type: 'province',
        groupLabel: 'استان‌ها و شهرها',
        badge: `شهر • ${p.name}`,
        badgeClass: 'badge-teal',
        title: c.name,
        subtitle: c.description,
        provinceId: p.id,
        category: p.region,
        duration: 0,
        route: `province/${p.id}`,
        searchText: `${c.name} ${c.description} ${p.name}`
      });
    });
  });

  DataService.getLessons().forEach((l) => {
    items.push({
      type: 'lesson',
      groupLabel: 'درس‌های نهال آگاهی',
      badge: l.category,
      badgeClass: 'badge-gold',
      title: l.title,
      subtitle: `${toPersianDigits(l.duration)} دقیقه مطالعه • ${l.description}`,
      provinceId: '',
      category: l.category,
      duration: l.duration || 0,
      route: `lesson/${l.id}`,
      searchText: `${l.title} ${l.description} ${l.category} ${l.sections?.hook || ''}`
    });
  });

  DataService.getStories().forEach((s) => {
    items.push({
      type: 'story',
      groupLabel: 'روایت‌های مستند',
      badge: s.category,
      badgeClass: 'badge-gold',
      title: s.title,
      subtitle: `${s.locationLabel} • ${toPersianDigits(s.duration)} دقیقه`,
      provinceId: s.provinceId || '',
      category: s.category,
      duration: s.duration || 0,
      route: `story/${s.id}`,
      searchText: `${s.title} ${s.summary} ${s.locationLabel} ${s.category} ${s.date}`
    });
  });

  DataService.getInitiatives().forEach((i) => {
    items.push({
      type: 'initiative',
      groupLabel: 'فعالیت‌های مردمی (فردای روشن)',
      badge: i.category,
      badgeClass: 'badge-warning',
      title: i.title,
      subtitle: `${i.locationLabel} • ${i.summary}`,
      provinceId: i.provinceId || '',
      category: i.category,
      duration: 0,
      route: `initiatives/${i.id}`,
      searchText: `${i.title} ${i.summary} ${i.locationLabel} ${i.category} ${i.problem} ${i.action}`
    });
  });

  DataService.getMedia().forEach((m) => {
    const mins = m.durationSeconds ? Math.ceil(m.durationSeconds / 60) : 0;
    items.push({
      type: 'media',
      groupLabel: 'رسانه ریشه',
      badge: m.typeLabel,
      badgeClass: 'badge-neutral',
      title: m.title,
      subtitle: `${m.durationLabel} • ${m.summary}`,
      provinceId: m.provinceId || '',
      category: m.category,
      duration: mins,
      route: `media/${m.id}`,
      searchText: `${m.title} ${m.summary} ${m.category} ${m.typeLabel}`
    });
  });

  return items;
}

function renderGroupedResults(results) {
  const groups = new Map();
  results.forEach((item) => {
    if (!groups.has(item.groupLabel)) groups.set(item.groupLabel, []);
    groups.get(item.groupLabel).push(item);
  });

  const sections = [];
  groups.forEach((list, groupTitle) => {
    const cardsHtml = list.map((item) => `
      <div class="card card-interactive" data-route="${escapeHtml(item.route)}" style="padding:12px 14px;">
        <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
          <div style="min-width:0;">
            <span class="badge ${item.badgeClass}" style="margin-bottom:6px;">${escapeHtml(item.badge)}</span>
            <h3 style="font-size:0.93rem; font-weight:800; line-height:1.45;">${escapeHtml(item.title)}</h3>
            <p style="font-size:0.79rem; color:var(--text-secondary); margin-top:4px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
              ${escapeHtml(item.subtitle)}
            </p>
          </div>
          <svg width="18" height="18" style="color:var(--text-muted); flex-shrink:0; margin-top:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </div>
      </div>
    `).join('');

    sections.push(`
      <section class="stack-sm">
        <div class="section-head" style="margin-bottom:0;">
          <h2 class="section-title" style="font-size:0.98rem;">${escapeHtml(groupTitle)}</h2>
          <span class="badge badge-neutral">${toPersianDigits(list.length)} مورد</span>
        </div>
        ${cardsHtml}
      </section>
    `);
  });

  return sections.join('');
}

export const searchPage = {
  title: 'جست‌وجوی سراسری',
  subtitle: 'درس‌ها، روایت‌ها، استان‌ها و رسانه‌ها',
  parentTab: 'home',

  render() {
    const provinces = DataService.getProvinces();
    const index = buildSearchIndex();
    const categories = [...new Set(index.map((x) => x.category).filter(Boolean))];

    const provinceOptions = provinces
      .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`)
      .join('');

    const categoryOptions = categories
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join('');

    const suggestionChips = SUGGESTIONS
      .map((word) => `<button type="button" class="chip" data-suggest="${escapeHtml(word)}">${escapeHtml(word)}</button>`)
      .join('');

    return `
      <div class="page-stack">

        <section class="stack-sm">
          <div class="search-input-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="M20 20l-3.5-3.5"/>
            </svg>
            <input
              type="search"
              id="global-search-input"
              class="search-input"
              placeholder="عبارت مورد نظر را بنویسید (پشتیبانی کامل از ی/ي، ک/ك و نیم‌فاصله)..."
              autocomplete="off"
            />
          </div>

          <div class="chips-row" id="search-type-chips" aria-label="فیلتر نوع محتوا">
            <button type="button" class="chip active" data-type="all">همه</button>
            <button type="button" class="chip" data-type="lesson">درس‌ها</button>
            <button type="button" class="chip" data-type="story">روایت‌ها</button>
            <button type="button" class="chip" data-type="province">استان و شهر</button>
            <button type="button" class="chip" data-type="initiative">فردای روشن</button>
            <button type="button" class="chip" data-type="media">رسانه</button>
          </div>
        </section>

        <!-- فیلترهای دقیق‌تر -->
        <section class="card stack-sm" style="padding:12px;">
          <div class="grid-2">
            <label style="font-size:0.76rem; color:var(--text-secondary);">
              استان
              <select id="filter-province" class="search-input" style="padding:8px 10px; margin-top:4px; font-size:0.82rem;">
                <option value="">همه استان‌ها</option>
                ${provinceOptions}
              </select>
            </label>

            <label style="font-size:0.76rem; color:var(--text-secondary);">
              موضوع
              <select id="filter-category" class="search-input" style="padding:8px 10px; margin-top:4px; font-size:0.82rem;">
                <option value="">همه موضوعات</option>
                ${categoryOptions}
              </select>
            </label>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <label style="flex:1; font-size:0.76rem; color:var(--text-secondary);">
              مدت مطالعه
              <select id="filter-duration" class="search-input" style="padding:8px 10px; margin-top:4px; font-size:0.82rem;">
                <option value="all">همه زمان‌ها</option>
                <option value="short">کوتاه (تا ۳ دقیقه)</option>
                <option value="medium">متوسط (۴ دقیقه و بیشتر)</option>
              </select>
            </label>
            <button type="button" id="search-reset-btn" class="btn btn-secondary btn-sm" style="align-self:flex-end;">
              پاک‌کردن فیلترها
            </button>
          </div>
        </section>

        <!-- ناحیه نتایج (حالت خالی، نتیجه و بدون نتیجه) -->
        <section id="search-results-area" class="stack-md">
          <div class="empty-state">
            <h3>در کل محتوای ریشه جست‌وجو کنید</h3>
            <p style="margin-bottom:14px;">نام یک شهر، موضوع یا یکی از پیشنهادهای زیر را انتخاب کنید:</p>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px;">
              ${suggestionChips}
            </div>
          </div>
        </section>

      </div>
    `;
  },

  mount(container) {
    const index = buildSearchIndex();
    const input = container.querySelector('#global-search-input');
    const typeWrap = container.querySelector('#search-type-chips');
    const provinceSel = container.querySelector('#filter-province');
    const categorySel = container.querySelector('#filter-category');
    const durationSel = container.querySelector('#filter-duration');
    const resetBtn = container.querySelector('#search-reset-btn');
    const resultsArea = container.querySelector('#search-results-area');

    const initialEmptyHtml = resultsArea.innerHTML;
    let activeType = 'all';

    const runSearch = () => {
      const q = input.value.trim();
      const prov = provinceSel.value;
      const cat = categorySel.value;
      const dur = durationSel.value;

      const hasAnyFilter = q.length > 0 || activeType !== 'all' || prov !== '' || cat !== '' || dur !== 'all';
      if (!hasAnyFilter) {
        resultsArea.innerHTML = initialEmptyHtml;
        return;
      }

      const matched = index.filter((item) => {
        if (activeType !== 'all' && item.type !== activeType) return false;
        if (prov && item.provinceId !== prov) return false;
        if (cat && item.category !== cat) return false;
        if (dur === 'short' && !(item.duration > 0 && item.duration <= 3)) return false;
        if (dur === 'medium' && !(item.duration >= 4)) return false;
        if (q && !matchesPersianQuery(item.searchText, q)) return false;
        return true;
      });

      if (!matched.length) {
        resultsArea.innerHTML = `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="M20 20l-3.5-3.5"/>
            </svg>
            <h3>نتیجه‌ای یافت نشد</h3>
            <p>عبارت دیگری بنویسید یا فیلترهای انتخاب‌شده را ساده‌تر کنید.</p>
          </div>
        `;
        return;
      }

      resultsArea.innerHTML = `
        <p style="font-size:0.8rem; color:var(--text-secondary);">
          ${toPersianDigits(matched.length)} نتیجه مرتبط یافت شد:
        </p>
        ${renderGroupedResults(matched)}
      `;
    };

    input.addEventListener('input', runSearch);
    provinceSel.addEventListener('change', runSearch);
    categorySel.addEventListener('change', runSearch);
    durationSel.addEventListener('change', runSearch);

    typeWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-type]');
      if (!btn) return;
      activeType = btn.dataset.type;
      typeWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      runSearch();
    });

    resetBtn.addEventListener('click', () => {
      input.value = '';
      provinceSel.value = '';
      categorySel.value = '';
      durationSel.value = 'all';
      activeType = 'all';
      typeWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.dataset.type === 'all'));
      runSearch();
    });

    resultsArea.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-suggest]');
      if (!chip) return;
      input.value = chip.dataset.suggest;
      runSearch();
    });

    input.focus();
  }
};