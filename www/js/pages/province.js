import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

function getProvinceNameFromSvg(provinceId) {
  const svg = DataService.getIranMapSvg();
  if (!svg || !provinceId) return '';
  const regex = new RegExp(`data-id="${provinceId}"\\s+data-name="([^"]+)"`);
  const match = svg.match(regex);
  return match ? match[1] : '';
}

export const provincePage = {
  title: 'صفحه استان',
  subtitle: 'اطلس امید ایران',
  parentTab: 'atlas',

  render({ param, setHeader }) {
    const province = DataService.getProvinceById(param);

    // حالت استان‌هایی که هنوز فایل محتوای کامل ندارند
    if (!province) {
      const fallbackName = getProvinceNameFromSvg(param) || 'استان انتخاب‌شده';
      setHeader(fallbackName, 'اطلس امید ایران');
      return `
        <div class="page-stack">
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
              <path d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2-6-2z"/>
              <path d="M9 4v14M15 6v14"/>
            </svg>
            <h3>محتوای اختصاصی استان ${escapeHtml(fallbackName)} در حال تکمیل است</h3>
            <p style="margin-top:6px;">
              ساختار داده‌ای ریشه به‌گونه‌ای طراحی شده که افزودن اطلاعات این استان تنها با اضافه کردن یک رکورد جدید در فایل
              <code>data/provinces.json</code>
              امکان‌پذیر است.
            </p>
            <button class="btn btn-primary btn-sm" style="margin-top:16px;" data-route="atlas" type="button">
              بازگشت به نقشه ایران
            </button>
          </div>
        </div>
      `;
    }

    setHeader(province.name, province.region || 'اطلس امید ایران');

    // بازیابی روایت‌ها و فعالیت‌های مردمی مرتبط با این استان
    const relatedStories = DataService.getStoriesByProvince(province.id);
    const relatedInitiatives = DataService.getInitiativesByProvince(province.id);

    const hasCities = Array.isArray(province.cities) && province.cities.length > 0;
    const hasFigures = Array.isArray(province.notableFigures) && province.notableFigures.length > 0;
    const hasCultural = Array.isArray(province.culturalHighlights) && province.culturalHighlights.length > 0;
    const hasAchievements = Array.isArray(province.hopefulAchievements) && province.hopefulAchievements.length > 0;
    const hasSources = Array.isArray(province.sources) && province.sources.length > 0;

    return `
      <div class="page-stack">

        <!-- تصویر شاخص و معرفی استان -->
        <section class="article-hero">
          <img src="${escapeHtml(province.image)}" alt="${escapeHtml(province.name)}" />
          <div style="padding:16px; background:var(--bg-card);">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
              <span class="badge badge-teal">${escapeHtml(province.region)}</span>
              ${province.isSampleData ? '<span class="badge badge-neutral">داده‌های نسخه اولیه</span>' : ''}
            </div>
            <h1 style="font-size:1.35rem; font-weight:800; margin-bottom:4px;">استان ${escapeHtml(province.name)}</h1>
            <p style="font-size:0.86rem; color:var(--accent-gold); font-weight:600; margin-bottom:10px;">
              ${escapeHtml(province.tagline)}
            </p>
            <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.85;">
              ${escapeHtml(province.description)}
            </p>
          </div>
        </section>

        <!-- شهرهای مهم -->
        ${hasCities ? `
          <section>
            <div class="section-head">
              <h2 class="section-title">شهرهای مهم</h2>
              <span class="badge badge-neutral">${toPersianDigits(province.cities.length)} شهر</span>
            </div>
            <div class="stack-sm">
              ${province.cities.map((city) => `
                <div class="card" style="padding:13px 14px;">
                  <h3 style="font-size:0.94rem; font-weight:800; color:var(--accent-teal); margin-bottom:4px;">
                    ${escapeHtml(city.name)}
                  </h3>
                  <p style="font-size:0.84rem; color:var(--text-secondary);">
                    ${escapeHtml(city.description)}
                  </p>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- روایت‌های مرتبط -->
        ${relatedStories.length > 0 ? `
          <section>
            <div class="section-head">
              <div>
                <h2 class="section-title">روایت‌های مرتبط</h2>
                <p class="section-sub">داستان‌های مستند از این استان</p>
              </div>
              <span class="badge badge-gold">${toPersianDigits(relatedStories.length)} روایت</span>
            </div>
            <div class="stack-sm">
              ${relatedStories.map((story) => `
                <article class="editorial-card card-interactive" data-route="story/${escapeHtml(story.id)}">
                  <div class="editorial-body">
                    <span class="badge badge-gold" style="margin-bottom:8px;">${escapeHtml(story.category)}</span>
                    <h3 class="editorial-title">${escapeHtml(story.title)}</h3>
                    <p class="editorial-summary">${escapeHtml(story.summary)}</p>
                    <div class="meta-row">
                      <span>${escapeHtml(story.date)}</span>
                      <span>• ${toPersianDigits(story.duration)} دقیقه مطالعه</span>
                    </div>
                  </div>
                </article>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- فعالیت‌های مردمی -->
        ${relatedInitiatives.length > 0 ? `
          <section>
            <div class="section-head">
              <div>
                <h2 class="section-title">فعالیت‌های مردمی</h2>
                <p class="section-sub">حرکت‌های امیدبخش و داوطلبانه در ${escapeHtml(province.name)}</p>
              </div>
            </div>
            <div class="stack-sm">
              ${relatedInitiatives.map((init) => `
                <article class="card card-interactive" data-route="initiatives/${escapeHtml(init.id)}">
                  <span class="badge badge-warning" style="margin-bottom:8px;">${escapeHtml(init.category)}</span>
                  <h3 style="font-size:0.96rem; font-weight:800; margin-bottom:6px;">${escapeHtml(init.title)}</h3>
                  <p style="font-size:0.84rem; color:var(--text-secondary); margin-bottom:8px;">${escapeHtml(init.summary)}</p>
                  <span style="font-size:0.8rem; color:var(--accent-teal); font-weight:600;">مشاهده جزئیات اقدام و اثر ←</span>
                </article>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- چهره‌های اثرگذار -->
        ${hasFigures ? `
          <section>
            <div class="section-head">
              <h2 class="section-title">چهره‌های اثرگذار</h2>
            </div>
            <div class="stack-sm">
              ${province.notableFigures.map((fig) => `
                <div class="card">
                  <h3 style="font-size:0.96rem; font-weight:800; color:var(--accent-gold);">${escapeHtml(fig.name)}</h3>
                  <p style="font-size:0.78rem; color:var(--accent-teal); margin:2px 0 8px;">${escapeHtml(fig.role)}</p>
                  <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:8px;">${escapeHtml(fig.summary)}</p>
                  <p style="font-size:0.74rem; color:var(--text-muted);">منبع: ${escapeHtml(fig.source)}</p>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- ظرفیت‌های فرهنگی و اجتماعی -->
        ${hasCultural ? `
          <section>
            <div class="section-head">
              <h2 class="section-title">ظرفیت‌های فرهنگی و اجتماعی</h2>
            </div>
            <div class="stack-sm">
              ${province.culturalHighlights.map((item, index) => `
                <div class="takeaway-item">
                  <span class="takeaway-num">${toPersianDigits(index + 1)}</span>
                  <span>${escapeHtml(item)}</span>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- دستاوردهای امیدبخش -->
        ${hasAchievements ? `
          <section>
            <div class="section-head">
              <h2 class="section-title">دستاوردهای امیدبخش</h2>
            </div>
            <div class="stack-sm">
              ${province.hopefulAchievements.map((ach) => `
                <div class="lesson-example">
                  <h3 style="font-size:0.94rem; font-weight:800; margin-bottom:6px;">${escapeHtml(ach.title)}</h3>
                  <p style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:8px;">${escapeHtml(ach.detail)}</p>
                  <span style="font-size:0.74rem; color:var(--text-muted);">منبع: ${escapeHtml(ach.source)}</span>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- منابع و مراجع -->
        ${hasSources ? `
          <section class="source-box">
            <strong>منابع و مراجع صفحه استان</strong>
            <ul style="padding-right:18px; margin-top:4px;">
              ${province.sources.map((src) => `<li>${escapeHtml(src)}</li>`).join('')}
            </ul>
          </section>
        ` : ''}

      </div>
    `;
  },

  mount(_container, { param }) {
    const province = DataService.getProvinceById(param);
    if (province) {
      Store.recordHistory({
        contentId: province.id,
        contentType: 'province',
        title: `استان ${province.name}`,
        route: `province/${province.id}`
      });
    }
  }
};