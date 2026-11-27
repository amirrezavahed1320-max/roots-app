import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

function bookmarkIcon(saved) {
  return saved
    ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`;
}

export const homePage = {
  title: 'ریشه',
  subtitle: 'نهال امید و مقاومت',
  parentTab: 'home',

  render() {
    const state = Store.load();
    const stories = DataService.getStories();
    const lessons = DataService.getLessons();
    const initiatives = DataService.getInitiatives();
    const mediaList = DataService.getMedia();
    const provinces = DataService.getProvinces();

    const featuredStory = stories.find((s) => s.featured) || stories[0] || null;
    const isFeaturedSaved = featuredStory ? Store.isFavorite(featuredStory.id, 'story') : false;

    const previewLessons = lessons.slice(0, 5);
    const previewInitiatives = initiatives.slice(0, 5);

    // ترکیب جدیدترین محتواها برای بخش «محتوای تازه»
    const freshItems = [
      stories[1] && {
        badge: 'روایت مستند',
        badgeClass: 'badge-teal',
        title: stories[1].title,
        meta: `${stories[1].locationLabel} • ${toPersianDigits(stories[1].duration)} دقیقه مطالعه`,
        route: `story/${stories[1].id}`
      },
      lessons[0] && {
        badge: 'نهال آگاهی',
        badgeClass: 'badge-gold',
        title: lessons[0].title,
        meta: `${lessons[0].category} • ${toPersianDigits(lessons[0].duration)} دقیقه`,
        route: `lesson/${lessons[0].id}`
      },
      mediaList[0] && {
        badge: mediaList[0].typeLabel || 'رسانه ریشه',
        badgeClass: 'badge-neutral',
        title: mediaList[0].title,
        meta: `${mediaList[0].category} • ${mediaList[0].durationLabel}`,
        route: `media/${mediaList[0].id}`
      },
      initiatives[0] && {
        badge: 'فردای روشن',
        badgeClass: 'badge-warning',
        title: initiatives[0].title,
        meta: `${initiatives[0].category} • ${initiatives[0].locationLabel}`,
        route: `initiatives/${initiatives[0].id}`
      }
    ].filter(Boolean);

    return `
      <div class="page-stack">

        <!-- PWA install banner (پیش‌فرض مخفی — با JS نمایش داده میشه) -->
        <div id="pwa-install-banner" class="pwa-banner" style="display:none;">
          <div class="pwa-banner-info">
            <span style="font-size:1.3rem;">🌱</span>
            <div>
              <strong style="font-size:0.88rem;">نصب ریشه</strong>
              <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:2px;">روی صفحه اصلی گوشیت نصب کن</p>
            </div>
          </div>
          <div style="display:flex; gap:6px;">
            <button id="pwa-install-btn" class="btn btn-primary btn-sm">نصب</button>
            <button id="pwa-install-dismiss" class="btn btn-secondary btn-sm">بعداً</button>
          </div>
        </div>

        <!-- خوشامدگویی کوتاه -->
        <section class="stack-sm">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <div>
              <p style="font-size:0.84rem; color:var(--text-secondary);">
                سلام <strong style="color:var(--text-primary);">${escapeHtml(state.profile.displayName)}</strong>؛ خوش آمدی
              </p>
              <p style="font-size:0.78rem; color:var(--text-muted);">
                هر شهر، یک ریشه؛ هر ریشه، یک داستان
              </p>
            </div>
            <span class="badge badge-teal">${toPersianDigits(provinces.length)} استان آماده کشف</span>
          </div>
        </section>

        <!-- کارت معرفی اصلی (Hero Card) -->
        <section class="hero-card">
          <img class="hero-bg" src="./assets/photos/mazandaran.jpg" alt="دماوند و نهال امید و ریشه" />
          <div class="hero-overlay">
            <span class="badge badge-gold">اطلس فرهنگی و آموزشی ایران</span>
            <h1 class="hero-title">هر شهر، داستانی برای گفتن دارد</h1>
            <p class="hero-desc">از دل روایت‌ها و تلاش‌های مردم ایران، ریشه‌های امید، همبستگی و مقاومت را کشف کن.</p>
            <button class="btn btn-primary" data-route="atlas" type="button">
              شروع کشف ایران
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
          </div>
        </section>

        <!-- دسترسی سریع به بخش‌های مکمل -->
        <section class="chips-row" aria-label="بخش‌های تکمیلی">
          <button class="chip" data-route="initiatives" type="button">فردای روشن (${toPersianDigits(initiatives.length)})</button>
          <button class="chip" data-route="timeline" type="button">خط زمانی تاریخ</button>
          <button class="chip" data-route="media" type="button">رسانه ریشه</button>
          <button class="chip" data-route="favorites" type="button">ذخیره‌شده‌ها</button>
        </section>

        <!-- کارت اطلس امید ایران -->
        <section class="atlas-banner card-interactive" data-route="atlas">
          <div style="flex:1; min-width:0;">
            <span class="badge badge-teal" style="margin-bottom:6px;">نقشه تعاملی آفلاین</span>
            <h2 class="section-title" style="font-size:1.02rem;">ایران را از دریچه امید ببین</h2>
            <p style="font-size:0.82rem; color:var(--text-secondary); margin:4px 0 12px;">
              روایت‌ها، چهره‌ها و ظرفیت‌های شهرهای مختلف ایران را روی نقشه کشف کن.
            </p>
            <button class="btn btn-secondary btn-sm" data-route="atlas" type="button">مشاهده نقشه</button>
          </div>
          <div class="atlas-banner-icon" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
              <path d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2-6-2z"/>
              <path d="M9 4v14M15 6v14"/>
            </svg>
          </div>
        </section>

        <!-- روایت منتخب -->
        ${featuredStory ? `
          <section>
            <div class="section-head">
              <div>
                <h2 class="section-title">روایت منتخب</h2>
                <p class="section-sub">داستان مستندی از همبستگی و ایستادگی</p>
              </div>
              <button class="section-link" data-route="stories" type="button">همه روایت‌ها</button>
            </div>

            <article class="editorial-card card-interactive" data-route="story/${escapeHtml(featuredStory.id)}">
              <div class="editorial-cover">
                <img src="${escapeHtml(featuredStory.image)}" alt="${escapeHtml(featuredStory.title)}" loading="lazy" />
                <div class="editorial-cover-badges">
                  <span class="badge badge-gold">${escapeHtml(featuredStory.category)}</span>
                  <button
                    class="fav-btn ${isFeaturedSaved ? 'saved' : ''}"
                    data-stop-nav
                    data-fav-id="${escapeHtml(featuredStory.id)}"
                    data-fav-type="story"
                    aria-label="ذخیره روایت"
                    type="button"
                  >
                    ${bookmarkIcon(isFeaturedSaved)}
                  </button>
                </div>
              </div>
              <div class="editorial-body">
                <h3 class="editorial-title">${escapeHtml(featuredStory.title)}</h3>
                <p class="editorial-summary">${escapeHtml(featuredStory.summary)}</p>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                  <div class="meta-row">
                    <span class="meta-item">${escapeHtml(featuredStory.locationLabel)}</span>
                    <span class="meta-item">${toPersianDigits(featuredStory.duration)} دقیقه مطالعه</span>
                  </div>
                  <button class="btn btn-primary btn-sm" data-route="story/${escapeHtml(featuredStory.id)}" type="button">
                    مشاهده کامل
                  </button>
                </div>
              </div>
            </article>
          </section>
        ` : ''}

        <!-- نهال آگاهی (درس‌های کوتاه) -->
        <section>
          <div class="section-head">
            <div>
              <h2 class="section-title">نهال آگاهی</h2>
              <p class="section-sub">درس‌های کوتاه ۲ تا ۵ دقیقه‌ای با آزمونک</p>
            </div>
            <button class="section-link" data-route="learning" type="button">مشاهده همه</button>
          </div>

          <div class="h-scroll">
            ${previewLessons.map((lesson) => {
              const prog = Store.getLessonProgress(lesson.id);
              return `
                <article class="mini-card card-interactive" data-route="lesson/${escapeHtml(lesson.id)}">
                  <img class="mini-card-img" src="${escapeHtml(lesson.image)}" alt="${escapeHtml(lesson.title)}" loading="lazy" />
                  <div class="mini-card-body">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                      <span class="badge badge-teal">${escapeHtml(lesson.category)}</span>
                      ${prog.isCompleted ? '<span class="badge badge-gold">تکمیل‌شده</span>' : ''}
                    </div>
                    <h3 class="mini-card-title">${escapeHtml(lesson.title)}</h3>
                    <p class="mini-card-desc">${escapeHtml(lesson.description)}</p>
                    <div class="meta-row" style="margin-top:auto; padding-top:4px;">
                      <span>${toPersianDigits(lesson.duration)} دقیقه</span>
                      <span>• ${toPersianDigits(lesson.questions.length)} پرسش</span>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>

        <!-- فردای روشن (فعالیت‌های مردمی) -->
        <section>
          <div class="section-head">
            <div>
              <h2 class="section-title">فردای روشن</h2>
              <p class="section-sub">نمونه‌های واقعی از امید در عمل</p>
            </div>
            <button class="section-link" data-route="initiatives" type="button">همه فعالیت‌ها</button>
          </div>

          <div class="h-scroll">
            ${previewInitiatives.map((item) => `
              <article class="mini-card card-interactive" data-route="initiatives/${escapeHtml(item.id)}">
                <img class="mini-card-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
                <div class="mini-card-body">
                  <span class="badge badge-warning" style="align-self:flex-start;">${escapeHtml(item.category)}</span>
                  <h3 class="mini-card-title">${escapeHtml(item.title)}</h3>
                  <p class="mini-card-desc">${escapeHtml(item.summary)}</p>
                  <div class="meta-row" style="margin-top:auto; padding-top:4px;">
                    <span>${escapeHtml(item.locationLabel)}</span>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </section>

        <!-- محتوای تازه -->
        <section>
          <div class="section-head">
            <div>
              <h2 class="section-title">محتوای تازه</h2>
              <p class="section-sub">گزیده‌ای از روایت‌ها، درس‌ها و رسانه‌ها</p>
            </div>
          </div>

          <div class="stack-sm">
            ${freshItems.map((item) => `
              <div class="card card-interactive" data-route="${escapeHtml(item.route)}" style="padding:13px 14px;">
                <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
                  <div style="min-width:0;">
                    <span class="badge ${item.badgeClass}" style="margin-bottom:6px;">${escapeHtml(item.badge)}</span>
                    <h3 style="font-size:0.93rem; font-weight:700; line-height:1.45;">${escapeHtml(item.title)}</h3>
                    <p style="font-size:0.78rem; color:var(--text-secondary); margin-top:4px;">${escapeHtml(item.meta)}</p>
                  </div>
                  <svg width="18" height="18" style="color:var(--text-muted); flex-shrink:0; margin-top:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

      </div>
    `;
  },

  mount(container, { showToast }) {
    const onFavClick = (e) => {
      const btn = e.target.closest('[data-fav-id]');
      if (!btn) return;
      e.stopPropagation();

      const id = btn.dataset.favId;
      const type = btn.dataset.favType;
      const added = Store.toggleFavorite(id, type);
      btn.classList.toggle('saved', added);
      btn.innerHTML = bookmarkIcon(added);
      showToast(added ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد');
    };

    container.addEventListener('click', onFavClick);

    // ---- PWA install prompt ----
    let deferredPrompt = null;
    const installBanner  = container.querySelector('#pwa-install-banner');
    const installBtn     = container.querySelector('#pwa-install-btn');
    const installDismiss = container.querySelector('#pwa-install-dismiss');

    const beforeInstallHandler = (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBanner) installBanner.style.display = 'flex';
    };
    window.addEventListener('beforeinstallprompt', beforeInstallHandler);

    installBtn?.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (installBanner) installBanner.style.display = 'none';
      if (outcome === 'accepted') showToast('ریشه روی صفحه اصلی نصب شد 🌱');
    });

    installDismiss?.addEventListener('click', () => {
      if (installBanner) installBanner.style.display = 'none';
    });

    window.addEventListener('appinstalled', () => {
      if (installBanner) installBanner.style.display = 'none';
    });

    return () => {
      container.removeEventListener('click', onFavClick);
      window.removeEventListener('beforeinstallprompt', beforeInstallHandler);
    };
  }
};