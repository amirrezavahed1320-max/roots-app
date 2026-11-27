import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

function renderEventDetail(ev, setHeader) {
  setHeader('خط زمانی ریشه', ev.shortDate || ev.date);
  const province = DataService.getProvinceById(ev.provinceId);

  return `
    <article class="page-stack">

      <section class="article-hero">
        <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" />
        <div style="padding:16px; background:var(--bg-card);">
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">
            <span class="badge badge-gold">${escapeHtml(ev.date)}</span>
            <span class="badge badge-teal">${escapeHtml(ev.category)}</span>
          </div>
          <h1 style="font-size:1.25rem; font-weight:800; line-height:1.5; margin-bottom:8px;">
            ${escapeHtml(ev.title)}
          </h1>
          <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.85;">
            ${escapeHtml(ev.description)}
          </p>
        </div>
      </section>

      <section class="card article-content">
        <h2 style="font-size:0.98rem; font-weight:800; color:var(--accent-teal); margin-bottom:8px;">
          شرح رویداد و اهمیت آن
        </h2>
        <p style="margin-bottom:0;">${escapeHtml(ev.details || ev.description)}</p>
      </section>

      <section style="display:flex; gap:10px; flex-wrap:wrap;">
        ${ev.relatedRoute ? `
          <button type="button" class="btn btn-primary" data-route="${escapeHtml(ev.relatedRoute)}" style="flex:1;">
            مطالعه روایت کامل مرتبط
          </button>
        ` : ''}
        ${province ? `
          <button type="button" class="btn btn-secondary" data-route="province/${escapeHtml(province.id)}" style="flex:1;">
            مشاهده استان ${escapeHtml(province.name)}
          </button>
        ` : ''}
      </section>

      ${ev.source ? `
        <section class="source-box">
          <strong>منبع تاریخی</strong>
          <span>${escapeHtml(ev.source)}</span>
        </section>
      ` : ''}

      <section>
        <button type="button" class="btn btn-secondary btn-block" data-route="timeline">
          بازگشت به خط زمانی
        </button>
      </section>

    </article>
  `;
}

export const timelinePage = {
  title: 'خط زمانی ریشه',
  subtitle: 'سیر تاریخی امید، دانش و همبستگی',
  parentTab: 'stories',

  render({ param, setHeader }) {
    if (param) {
      const ev = DataService.getTimelineEventById(param);
      if (!ev) {
        return `
          <div class="empty-state">
            <h3>رویداد مورد نظر یافت نشد</h3>
            <p>برای مرور همه رویدادها به خط زمانی بازگردید.</p>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:14px;" data-route="timeline">
              بازگشت به خط زمانی
            </button>
          </div>
        `;
      }
      return renderEventDetail(ev, setHeader);
    }

    const events = DataService.getTimeline();
    const categories = ['همه', ...new Set(events.map((e) => e.category).filter(Boolean))];

    return `
      <div class="page-stack">

        <section style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
          <div>
            <h1 class="section-title" style="font-size:1.2rem;">خط زمانی تعاملی</h1>
            <p class="section-sub">مروری مستند بر نقاط عطف سازندگی، آموزش و مقاومت در تاریخ ایران</p>
          </div>
          <span class="badge badge-gold">${toPersianDigits(events.length)} رویداد</span>
        </section>

        <!-- فیلتر موضوعی رویدادها -->
        <section class="chips-row" id="timeline-cat-chips" aria-label="فیلتر موضوعی خط زمانی">
          ${categories.map((cat, idx) => `
            <button type="button" class="chip ${idx === 0 ? 'active' : ''}" data-tl-cat="${escapeHtml(cat)}">
              ${escapeHtml(cat)}
            </button>
          `).join('')}
        </section>

        <!-- خط زمانی عمودی -->
        <section id="timeline-nodes-wrap"></section>

      </div>
    `;
  },

  mount(container, { param }) {
    if (param) {
      const ev = DataService.getTimelineEventById(param);
      if (ev) {
        Store.recordHistory({
          contentId: ev.id,
          contentType: 'timeline',
          title: ev.title,
          route: `timeline/${ev.id}`
        });
      }
      return;
    }

    const events = DataService.getTimeline();
    const wrap = container.querySelector('#timeline-nodes-wrap');
    const catWrap = container.querySelector('#timeline-cat-chips');

    let activeCategory = 'همه';

    const renderNodes = () => {
      const filtered = events.filter((ev) => activeCategory === 'همه' || ev.category === activeCategory);

      if (!filtered.length) {
        wrap.innerHTML = `
          <div class="empty-state">
            <h3>رویدادی در این موضوع یافت نشد</h3>
            <p>دسته‌بندی دیگری را انتخاب کنید.</p>
          </div>
        `;
        return;
      }

      wrap.innerHTML = `
        <div class="timeline-list">
          ${filtered.map((ev) => `
            <article class="timeline-node editorial-card card-interactive" data-route="timeline/${escapeHtml(ev.id)}">
              <div class="editorial-cover" style="aspect-ratio:21/9;">
                <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" loading="lazy" />
                <div class="editorial-cover-badges">
                  <span class="badge badge-gold">${escapeHtml(ev.date)}</span>
                  <span class="badge badge-teal">${escapeHtml(ev.category)}</span>
                </div>
              </div>
              <div class="editorial-body">
                <h2 class="editorial-title">${escapeHtml(ev.title)}</h2>
                <p class="editorial-summary">${escapeHtml(ev.description)}</p>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                  <span style="font-size:0.74rem; color:var(--text-muted); max-width:65%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                    منبع: ${escapeHtml(ev.source)}
                  </span>
                  <button type="button" class="btn btn-secondary btn-sm" data-route="timeline/${escapeHtml(ev.id)}">
                    مشاهده جزئیات
                  </button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      `;
    };

    renderNodes();

    catWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tl-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.tlCat;
      catWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderNodes();
    });
  }
};