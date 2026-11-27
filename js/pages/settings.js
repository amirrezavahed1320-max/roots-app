import { PHOTO_CREDITS } from '../credits.js';
import { Store } from '../store.js';
import { startSplash } from '../splash.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

const APP_META = {
  appName: 'ریشه | ROOTS',
  version: '2.0.0',
  creator: 'گروه مدیا تکنیک',
  slogan: 'هر شهر، یک ریشه؛ هر ریشه، یک داستان'
};

const FONT_SIZES = [
  { label: 'کوچک', scale: 0.92 },
  { label: 'استاندارد', scale: 1 },
  { label: 'بزرگ', scale: 1.12 }
];

const FONT_PRESETS = [
  { key: 'editorial', label: 'ترکیبی ریشه (لالزار + نسخ)' },
  { key: 'modern', label: 'مدرن (وزیرمتن)' },
  { key: 'classic', label: 'کتابی (نوتو نسخ)' }
];

export const settingsPage = {
  title: 'تنظیمات',
  subtitle: 'شخصی‌سازی، منابع و درباره ریشه',
  parentTab: 'profile',

  render() {
    const { settings } = Store.load();
    const isLight = settings.theme === 'light';
    const currentScale = Number(settings.fontScale || 1);
    const currentPreset = settings.fontPreset || 'editorial';

    const fontButtonsHtml = FONT_SIZES.map((fs) => {
      const active = Math.abs(currentScale - fs.scale) < 0.02 ? 'active' : '';
      return `<button type="button" class="chip ${active}" data-font-scale="${fs.scale}">${fs.label}</button>`;
    }).join('');

    const presetButtonsHtml = FONT_PRESETS.map((fp) => {
      const active = currentPreset === fp.key ? 'active' : '';
      return `<button type="button" class="chip ${active}" data-font-preset="${fp.key}">${fp.label}</button>`;
    }).join('');

    return `
      <div class="page-stack">

        <!-- ظاهر و خوانایی -->
        <section class="card">
          <h2 class="section-title" style="margin-bottom:6px;">ظاهر و خوانایی</h2>

          <div class="setting-row">
            <div>
              <div class="setting-title">حالت روشن</div>
              <div class="setting-sub">تم پیش‌فرض سرمه‌ای تیره است؛ در صورت تمایل به حالت روشن تغییر دهید.</div>
            </div>
            <button
              type="button"
              id="toggle-theme-btn"
              class="switch ${isLight ? 'on' : ''}"
              role="switch"
              aria-checked="${isLight ? 'true' : 'false'}"
              aria-label="تغییر تم روشن و تاریک"
            ></button>
          </div>

          <div class="setting-row" style="flex-direction:column; align-items:stretch;">
            <div>
              <div class="setting-title">اندازه متن</div>
              <div class="setting-sub">تنظیم اندازه فونت برای مطالعه راحت‌تر درس‌ها و روایت‌ها</div>
            </div>
            <div id="font-size-group" style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
              ${fontButtonsHtml}
            </div>
          </div>

          <div class="setting-row" style="flex-direction:column; align-items:stretch;">
            <div>
              <div class="setting-title">سبک تایپوگرافی و فونت</div>
              <div class="setting-sub">انتخاب ترکیب فونت تیترها و متن روایت‌ها</div>
            </div>
            <div id="font-preset-group" style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
              ${presetButtonsHtml}
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">یادآور مطالعه و اعلان‌ها</div>
              <div class="setting-sub">ذخیره ترجیح دریافت پیام‌های یادآور مطالعه در حافظه دستگاه</div>
            </div>
            <button
              type="button"
              id="toggle-notif-btn"
              class="switch ${settings.notifications ? 'on' : ''}"
              role="switch"
              aria-checked="${settings.notifications ? 'true' : 'false'}"
              aria-label="مدیریت اعلان‌ها"
            ></button>
          </div>
        </section>

        <!-- مدیریت داده‌ها و معرفی -->
        <section class="card stack-sm">
          <h2 class="section-title">تجربه ورود و داده‌ها</h2>

          <div class="setting-row">
            <div>
              <div class="setting-title">تماشای دوباره اینتروی ویدیویی</div>
              <div class="setting-sub">پخش مجدد ویدیوی ورودی «ریشه» همراه با صدا</div>
            </div>
            <button type="button" id="replay-intro-btn" class="btn btn-secondary btn-sm">پخش</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">نمایش دوباره معرفی اولیه</div>
              <div class="setting-sub">مرور مجدد ۳ اسلاید آشنایی با اپلیکیشن ریشه</div>
            </div>
            <button type="button" id="replay-onboarding-btn" class="btn btn-secondary btn-sm">مشاهده</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title" style="color:var(--accent-danger);">پاک کردن داده‌های محلی</div>
              <div class="setting-sub">حذف پیشرفت درس‌ها، نتایج آزمونک، علاقه‌مندی‌ها و تاریخچه</div>
            </div>
            <button type="button" id="clear-data-btn" class="btn btn-danger btn-sm">پاک‌سازی</button>
          </div>
        </section>

        <!-- درباره ما -->
        <section class="card stack-sm about-text">
          <h2 class="section-title">درباره‌ی ما | گروه مدیا تکنیک</h2>
          <p>ما در گروه مدیا تکنیک، خلاقیت، فناوری و ایده‌های نو را کنار هم می‌گذاریم تا تجربه‌ای متفاوت و اثرگذار بسازیم.</p>
          <p>«ریشه» حاصل کار تیمی ماست؛ بستری تعاملی برای آشنایی با همبستگی ملی، مقاومت مردمی، امید و اقتدار ایران. از نقشه‌ی سه‌بعدی ۳۱ استان تا درس‌های کوتاه و روایت‌های مستند، با هم مسیر را می‌رویم.</p>
          <p>باور داریم قدرت واقعی یک جامعه در همدلی، آگاهی، امید و مشارکت مردم آن است. فناوری برای ما فقط ابزار انتقال اطلاعات نیست؛ فرصتی است برای آگاهی‌بخشی، مشارکت و الهام‌بخشی به نسل آینده.</p>
          <p style="color:var(--accent-gold);">«ایده می‌سازیم، خلاقیت را به تصویر می‌کشیم و با فناوری تأثیر می‌گذاریم.»</p>
          <p><strong>اعضای تیم:</strong> امیررضا واحدی · امیرمحمد باقرزاده</p>
          <p>این اپلیکیشن برای شرکت در «رویداد تولید محتوای دیجیتال فضای مجازی» ساخته شده است.</p>
          <p style="color:var(--text-primary);">با هم، برای ایران؛ با امید، آگاهی و همبستگی.</p>
        </section>

        <!-- منابع -->
        <section class="card stack-sm">
          <h2 class="section-title">منابع و اعتبارسنجی</h2>
          <ul class="src-list" style="max-height:none;">
            <li><strong>مرز واقعی ۳۱ استان ایران:</strong> geoBoundaries (geoBoundaries.org)، مجوز CC BY 4.0؛ پردازش‌شده برای اجرای آفلاین دوبعدی و سه‌بعدی.</li>
            <li><strong>تصاویر استان‌ها و روایت‌ها:</strong> ویکی‌مدیا کامنز (Wikimedia Commons) با فهرست کامل منابع در زیر.</li>
            <li><strong>فونت‌ها:</strong> وزیرمتن (Vazirmatn)، لالزار (Lalezar) و Noto Naskh Arabic با مجوز آزاد SIL Open Font License.</li>
            <li><strong>ویدیو، موسیقی و تصاویر معرفی (اینترو):</strong> تولید اختصاصی گروه مدیا تکنیک.</li>
            <li><strong>محتوای استان‌ها، روایت‌ها و درس‌ها:</strong> فهرست میراث جهانی یونسکو، مرکز اسناد و تحقیقات دفاع مقدس، دایرةالمعارف بزرگ اسلامی، دانشنامه ایرانیکا و گزارش‌های رسمی نهادهای امدادی و مردمی.</li>
          </ul>
          <details>
            <summary style="font-size:.84rem;color:var(--accent-gold);cursor:pointer;">فهرست تصاویر (${toPersianDigits(PHOTO_CREDITS.length)} مورد)</summary>
            <ul class="src-list">
              ${PHOTO_CREDITS.map(([n, t, u]) => `<li>${escapeHtml(n)}: <a href="${u}" target="_blank" rel="noopener">${escapeHtml(t)}</a></li>`).join('')}
            </ul>
          </details>
        </section>

        <!-- درباره اپلیکیشن -->
        <section class="card" style="text-align:center;">
          <h2 style="font-size:1.1rem;">${escapeHtml(APP_META.appName)}</h2>
          <p style="font-size:0.84rem; color:var(--accent-gold); margin:4px 0 8px;">${escapeHtml(APP_META.slogan)}</p>
          <p style="font-size:0.8rem; color:var(--text-secondary);">نسخه <bdi dir="ltr">${toPersianDigits(APP_META.version)}</bdi> • ${escapeHtml(APP_META.creator)}</p>
          <p style="font-size:0.76rem; color:var(--text-muted); margin-top:8px;">اپلیکیشن کاملاً آفلاین و بدون دریافت اطلاعات شخصی حساس اجرا می‌شود.</p>
        </section>

      </div>
    `;
  },

  mount(container, { navigate, showToast, showConfirmModal }) {
    const themeBtn = container.querySelector('#toggle-theme-btn');
    const notifBtn = container.querySelector('#toggle-notif-btn');
    const fontGroup = container.querySelector('#font-size-group');
    const presetGroup = container.querySelector('#font-preset-group');
    const clearBtn = container.querySelector('#clear-data-btn');
    const replayBtn = container.querySelector('#replay-onboarding-btn');
    const replayIntroBtn = container.querySelector('#replay-intro-btn');

    themeBtn.addEventListener('click', () => {
      const nextState = Store.update((s) => {
        s.settings.theme = s.settings.theme === 'light' ? 'dark' : 'light';
        return s;
      });
      const isLight = nextState.settings.theme === 'light';
      themeBtn.classList.toggle('on', isLight);
      themeBtn.setAttribute('aria-checked', String(isLight));
      Store.applyPreferences();
      showToast(isLight ? 'تم روشن فعال شد' : 'تم سرمه‌ای تیره فعال شد');
    });

    notifBtn.addEventListener('click', () => {
      const nextState = Store.update((s) => {
        s.settings.notifications = !s.settings.notifications;
        return s;
      });
      const on = nextState.settings.notifications;
      notifBtn.classList.toggle('on', on);
      notifBtn.setAttribute('aria-checked', String(on));
      showToast(on ? 'یادآور مطالعه فعال شد' : 'یادآور مطالعه غیرفعال شد');
    });

    fontGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-font-scale]');
      if (!btn) return;
      const scale = Number(btn.dataset.fontScale);
      Store.update((s) => {
        s.settings.fontScale = scale;
        return s;
      });
      Store.applyPreferences();
      fontGroup.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      showToast('اندازه متن به‌روزرسانی شد');
    });

    presetGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-font-preset]');
      if (!btn) return;
      const preset = btn.dataset.fontPreset;
      Store.update((s) => {
        s.settings.fontPreset = preset;
        return s;
      });
      Store.applyPreferences();
      presetGroup.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      showToast('سبک فونت اپلیکیشن تغییر یافت');
    });

    replayIntroBtn.addEventListener('click', () => {
      const splashEl = document.getElementById('splash-screen');
      if (splashEl) {
        const endSplash = startSplash(splashEl);
        endSplash();
      }
    });

    replayBtn.addEventListener('click', () => {
      Store.update((s) => {
        s.onboardingSeen = false;
        return s;
      });
      window.location.reload();
    });

    clearBtn.addEventListener('click', async () => {
      const confirmed = await showConfirmModal({
        title: 'پاک کردن داده‌های محلی',
        description: 'تمام پیشرفت درس‌ها، نتایج آزمونک‌ها، علاقه‌مندی‌ها و تاریخچه مطالعه از روی این دستگاه پاک می‌شود. آیا مطمئن هستید؟',
        confirmText: 'بله، پاک شود',
        cancelText: 'انصراف'
      });

      if (!confirmed) return;
      Store.reset();
      showToast('داده‌های محلی با موفقیت پاک شد');
      navigate('home');
    });
  }
};
