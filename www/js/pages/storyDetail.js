import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

function bookmarkIcon(saved) {
  return saved
    ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`;
}

export const storyDetailPage = {
  title: 'جزئیات روایت',
  subtitle: 'ریشه‌های ماندگار',
  parentTab: 'stories',

  render({ param, setHeader }) {
    const story = DataService.getStoryById(param);
    if (!story) {
      return `
        <div class="empty-state">
          <h3>روایت مورد نظر یافت نشد</h3>
          <p>ممکن است شناسه این روایت تغییر کرده یا حذف شده باشد.</p>
          <button class="btn btn-primary btn-sm" style="margin-top:14px;" data-route="stories" type="button">
            بازگشت به روایت‌ها
          </button>
        </div>
      `;
    }

    setHeader('ریشه‌های ماندگار', story.category);

    const saved = Store.isFavorite(story.id, 'story');
    const province = DataService.getProvinceById(story.provinceId);
    const linkedMedia = story.mediaId ? DataService.getMediaById(story.mediaId) : null;

    const paragraphs = Array.isArray(story.content)
      ? story.content
      : story.content
        ? [story.content]
        : [];

    const gallery = Array.isArray(story.gallery)
      ? story.gallery.filter((img) => img && img !== story.image)
      : [];

    const sources = Array.isArray(story.sources) ? story.sources : [];

    // انتخاب حداکثر ۳ روایت مرتبط (ابتدا هم‌استان یا هم‌دسته)
    const allStories = DataService.getStories().filter((s) => s.id !== story.id);
    const relatedStories = allStories
      .sort((a, b) => {
        const scoreA = (a.provinceId === story.provinceId ? 2 : 0) + (a.category === story.category ? 1 : 0);
        const scoreB = (b.provinceId === story.provinceId ? 2 : 0) + (b.category === story.category ? 1 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 3);

    return `
      <article class="page-stack">

        <!-- تصویر بزرگ بالای صفحه و شناسنامه مجله‌ای روایت -->
        <section class="article-hero">
          <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.title)}" />
          <div style="padding:16px; background:var(--bg-card);">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <span class="badge badge-gold">${escapeHtml(story.category)}</span>
                <span class="badge badge-neutral">${toPersianDigits(story.duration)} دقیقه مطالعه</span>
              </div>
              <button
                type="button"
                class="fav-btn ${saved ? 'saved' : ''}"
                data-story-fav
                aria-label="ذخیره روایت"
                style="position:static;"
              >
                ${bookmarkIcon(saved)}
              </button>
            </div>

            <h1 style="font-size:1.28rem; font-weight:800; line-height:1.5; margin-bottom:8px;">
              ${escapeHtml(story.title)}
            </h1>

            <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.8; margin-bottom:12px;">
              ${escapeHtml(story.summary)}
            </p>

            <!-- محل و زمان وقوع -->
            <div class="meta-row" style="padding-top:10px; border-top:1px solid var(--border-subtle);">
              ${story.locationLabel ? `
                <span class="meta-item" style="color:var(--accent-teal);">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/>
                    <circle cx="12" cy="11" r="2.2"/>
                  </svg>
                  ${escapeHtml(story.locationLabel)}
                </span>
              ` : ''}
              ${story.date ? `
                <span class="meta-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M12 7v5l3 2"/>
                  </svg>
                  ${escapeHtml(story.date)}
                </span>
              ` : ''}
            </div>

            ${province ? `
              <div style="margin-top:12px;">
                <button type="button" class="btn btn-secondary btn-sm" data-route="province/${escapeHtml(province.id)}">
                  مشاهده صفحه استان ${escapeHtml(province.name)}
                </button>
              </div>
            ` : ''}
          </div>
        </section>

        <!-- روایت صوتی مرتبط (در صورت وجود) -->
        ${story.audioUrl ? `
          <section class="card stack-sm">
            <span class="badge badge-teal" style="align-self:flex-start;">روایت صوتی</span>
            <audio controls style="width:100%;" preload="metadata">
              <source src="${escapeHtml(story.audioUrl)}" />
              مرورگر شما از پخش صوت پشتیبانی نمی‌کند.
            </audio>
          </section>
        ` : linkedMedia ? `
          <section class="card card-interactive" data-route="media/${escapeHtml(linkedMedia.id)}" style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div style="min-width:0;">
              <span class="badge badge-teal" style="margin-bottom:6px;">${escapeHtml(linkedMedia.typeLabel)} مرتبط</span>
              <h2 style="font-size:0.92rem; font-weight:800; line-height:1.45;">${escapeHtml(linkedMedia.title)}</h2>
              <p style="font-size:0.78rem; color:var(--text-secondary); margin-top:2px;">${escapeHtml(linkedMedia.durationLabel)}</p>
            </div>
            <span class="btn btn-primary btn-sm" style="flex-shrink:0;">پخش / مشاهده</span>
          </section>
        ` : ''}

        <!-- متن اصلی روایت -->
        <section class="card article-content">
          ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        </section>

        <!-- تصاویر مرتبط -->
        ${gallery.length > 0 ? `
          <section>
            <div class="section-head">
              <h2 class="section-title">تصاویر مرتبط</h2>
            </div>
            <div class="h-scroll">
              ${gallery.map((img, i) => `
                <div style="width:240px; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--border-subtle); background:var(--bg-card);">
                  <img
                    src="${escapeHtml(img)}"
                    alt="${escapeHtml(story.title)} - تصویر ${toPersianDigits(i + 1)}"
                    style="width:100%; aspect-ratio:16/9; object-fit:cover;"
                    loading="lazy"
                  />
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- منابع و مراجع -->
        ${sources.length > 0 ? `
          <section class="source-box">
            <strong>منابع و مراجع مستند</strong>
            <ul style="padding-right:18px; margin-top:6px;">
              ${sources.map((src) => `<li style="margin-bottom:4px;">${escapeHtml(src)}</li>`).join('')}
            </ul>
          </section>
        ` : ''}

        <!-- دکمه ذخیره روایت در پایین صفحه -->
        <section>
          <button
            type="button"
            id="story-bottom-save-btn"
            class="btn ${saved ? 'btn-secondary' : 'btn-gold'} btn-block"
            data-story-fav
          >
            ${saved ? 'این روایت در علاقه‌مندی‌ها ذخیره شده است (حذف)' : 'ذخیره این روایت در علاقه‌مندی‌ها'}
          </button>
        </section>

        <!-- روایت‌های مرتبط -->
        ${relatedStories.length > 0 ? `
          <section>
            <div class="section-head">
              <div>
                <h2 class="section-title">روایت‌های مرتبط</h2>
                <p class="section-sub">داستان‌های مشابه از دیگر شهرهای ایران</p>
              </div>
              <button type="button" class="section-link" data-route="stories">همه روایت‌ها</button>
            </div>

            <div class="stack-sm">
              ${relatedStories.map((rel) => `
                <div class="card card-interactive" data-route="story/${escapeHtml(rel.id)}" style="padding:13px 14px;">
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                    <div style="min-width:0;">
                      <span class="badge badge-gold" style="margin-bottom:6px;">${escapeHtml(rel.category)}</span>
                      <h3 style="font-size:0.92rem; font-weight:800; line-height:1.45;">${escapeHtml(rel.title)}</h3>
                      <p style="font-size:0.78rem; color:var(--text-secondary); margin-top:4px;">
                        ${escapeHtml(rel.locationLabel)} • ${toPersianDigits(rel.duration)} دقیقه
                      </p>
                    </div>
                    <svg width="18" height="18" style="color:var(--text-muted); flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

      </article>
    `;
  },

  mount(container, { param, showToast }) {
    const story = DataService.getStoryById(param);
    if (!story) return;

    // ثبت بازدید روایت برای گزارش پروفایل و تاریخچه مطالعه
    Store.recordStoryView(story.id);
    Store.recordHistory({
      contentId: story.id,
      contentType: 'story',
      title: story.title,
      route: `story/${story.id}`
    });

    const syncFavoriteButtons = (isSaved) => {
      container.querySelectorAll('.fav-btn[data-story-fav]').forEach((btn) => {
        btn.classList.toggle('saved', isSaved);
        btn.innerHTML = bookmarkIcon(isSaved);
      });

      const bottomBtn = container.querySelector('#story-bottom-save-btn');
      if (bottomBtn) {
        bottomBtn.className = `btn ${isSaved ? 'btn-secondary' : 'btn-gold'} btn-block`;
        bottomBtn.textContent = isSaved
          ? 'این روایت در علاقه‌مندی‌ها ذخیره شده است (حذف)'
          : 'ذخیره این روایت در علاقه‌مندی‌ها';
      }
    };

    const onClick = (e) => {
      const btn = e.target.closest('[data-story-fav]');
      if (!btn) return;
      const added = Store.toggleFavorite(story.id, 'story');
      syncFavoriteButtons(added);
      showToast(added ? 'روایت در علاقه‌مندی‌ها ذخیره شد' : 'روایت از علاقه‌مندی‌ها حذف شد');
    };

    container.addEventListener('click', onClick);
    return () => container.removeEventListener('click', onClick);
  }
};