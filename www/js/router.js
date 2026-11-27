let toastTimer = null;

/**
 * نمایش پیام شناور کوتاه (Toast) برای بازخورد عملیات کاربر
 */
export function showToast(message, duration = 2300) {
  const el = document.getElementById('toast');
  if (!el) return;

  el.textContent = message;
  el.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, duration);
}

/**
 * نمایش پنجره تأیید استاندارد (Promise-based) برای عملیات حساس مانند پاک‌سازی داده‌ها
 */
export function showConfirmModal({
  title = 'تأیید عملیات',
  description = 'آیا از انجام این کار مطمئن هستید؟',
  confirmText = 'تأیید',
  cancelText = 'انصراف'
} = {}) {
  return new Promise((resolve) => {
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    const confirmBtn = document.getElementById('modal-confirm');
    const cancelBtn = document.getElementById('modal-cancel');

    if (!backdrop) {
      resolve(window.confirm(description));
      return;
    }

    titleEl.textContent = title;
    descEl.textContent = description;
    confirmBtn.textContent = confirmText;
    cancelBtn.textContent = cancelText;
    backdrop.classList.remove('hidden');

    const cleanup = (result) => {
      backdrop.classList.add('hidden');
      confirmBtn.removeEventListener('click', onConfirm);
      cancelBtn.removeEventListener('click', onCancel);
      backdrop.removeEventListener('click', onBackdrop);
      resolve(result);
    };

    const onConfirm = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onBackdrop = (e) => {
      if (e.target === backdrop) cleanup(false);
    };

    confirmBtn.addEventListener('click', onConfirm);
    cancelBtn.addEventListener('click', onCancel);
    backdrop.addEventListener('click', onBackdrop);
  });
}

const ROOT_TABS = new Set(['home', 'atlas', 'learning', 'stories', 'profile', 'dana', 'initiatives']);

export class Router {
  constructor(routes, container) {
    this.routes = routes;
    this.container = container;
    this.currentCleanup = null;
    this.historyStack = [];

    this.headerTitleEl = document.getElementById('header-title');
    this.headerSubtitleEl = document.getElementById('header-subtitle');
    this.backBtn = document.getElementById('header-back-btn');

    this._bindGlobalNavigation();
  }

  _bindGlobalNavigation() {
    window.addEventListener('hashchange', () => this.resolve());

    if (this.backBtn) {
      this.backBtn.addEventListener('click', () => this.goBack());
    }

    // اتصال خودکار کلیک روی هر عنصر دارای data-route در کل اپلیکیشن
    document.addEventListener('click', (event) => {
      const target = event.target.closest('[data-route]');
      if (!target) return;

      // اگر دکمه علاقه‌مندی داخل کارت کلیک شد، ناوبری انجام نشود
      if (event.target.closest('[data-stop-nav]')) return;

      const route = target.getAttribute('data-route');
      if (route) {
        event.preventDefault();
        this.navigate(route);
      }
    });
  }

  setHeader(title, subtitle = '') {
    if (this.headerTitleEl && title) {
      this.headerTitleEl.textContent = title;
    }
    if (this.headerSubtitleEl) {
      this.headerSubtitleEl.textContent = subtitle;
    }
  }

  navigate(route) {
    const cleanRoute = String(route || 'home').replace(/^#/, '');
    const targetHash = `#${cleanRoute}`;

    if (window.location.hash === targetHash) {
      this.resolve();
      return;
    }
    window.location.hash = targetHash;
  }

  goBack(fallbackRoute = 'home') {
    if (this.historyStack.length > 1) {
      this.historyStack.pop();
      const previous = this.historyStack.pop();
      this.navigate(previous || fallbackRoute);
    } else {
      this.navigate(fallbackRoute);
    }
  }

  parseHash() {
    const raw = window.location.hash.replace(/^#/, '') || 'home';
    const [pathPart, queryPart] = raw.split('?');
    const segments = pathPart.split('/').filter(Boolean);
    const page = segments[0] || 'home';
    const param = segments[1] ? decodeURIComponent(segments[1]) : null;
    const query = new URLSearchParams(queryPart || '');
    return { raw, page, param, query };
  }

  async resolve() {
    const { raw, page, param, query } = this.parseHash();
    const routeDef = this.routes[page] || this.routes.home;
    const activePageKey = this.routes[page] ? page : 'home';

    // ثبت تاریخچه داخلی برای دکمه بازگشت مطمئن
    if (this.historyStack[this.historyStack.length - 1] !== raw) {
      this.historyStack.push(raw);
      if (this.historyStack.length > 30) this.historyStack.shift();
    }

    // پاک‌سازی صفحه قبلی (مثل توقف فایل صوتی یا حذف Event Listenerها)
    if (typeof this.currentCleanup === 'function') {
      try {
        this.currentCleanup();
      } catch (err) {
        console.warn('خطا در پاک‌سازی صفحه قبلی:', err);
      }
      this.currentCleanup = null;
    }

    // تنظیم هدر و دکمه بازگشت
    const isRootTab = ROOT_TABS.has(activePageKey) && !param;
    if (this.backBtn) {
      this.backBtn.classList.toggle('hidden', isRootTab);
    }
    this.setHeader(routeDef.title || 'ریشه', routeDef.subtitle || 'نهال امید و مقاومت');

    // هایلایت منوی پایین و آیکون‌های هدر
    const activeNavTab = routeDef.parentTab || activePageKey;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === activeNavTab);
    });
    document.querySelectorAll('.header-actions .icon-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === activePageKey);
    });

    // رندر صفحه جدید با انیمیشن نرم
    const ctx = {
      param,
      query,
      router: this,
      navigate: (r) => this.navigate(r),
      setHeader: (t, s) => this.setHeader(t, s),
      showToast,
      showConfirmModal
    };

    try {
      const html = await routeDef.render(ctx);

      // انیمیشن خروج صفحه قبلی
      const prev = this.container.querySelector('.view-enter');
      if (prev) {
        prev.classList.add('view-exit');
        await new Promise((r) => setTimeout(r, 120));
      }

      this.container.innerHTML = '';
      const wrapper = document.createElement('div');
      wrapper.className = 'view-enter';
      wrapper.innerHTML = html;
      this.container.appendChild(wrapper);
      this.container.scrollTop = 0;

      if (typeof routeDef.mount === 'function') {
        const cleanup = await routeDef.mount(wrapper, ctx);
        if (typeof cleanup === 'function') {
          this.currentCleanup = cleanup;
        }
      }
    } catch (err) {
      console.error(`خطا در رندر صفحه ${activePageKey}:`, err);
      this.container.innerHTML = `
        <div class="empty-state">
          <h3>خطا در بارگذاری صفحه</h3>
          <p>مشکلی در نمایش این بخش پیش آمد. لطفاً دوباره تلاش کنید.</p>
          <button class="btn btn-primary btn-sm" style="margin-top: 14px;" data-route="home">بازگشت به خانه</button>
        </div>
      `;
    }
  }
}