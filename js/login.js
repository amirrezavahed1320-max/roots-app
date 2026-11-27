import { Store } from './store.js';
import { DataService } from './dataService.js';

/**
 * نمایش فرم ورود (لاگین) برای اولین بار
 * اگر کاربر قبلاً وارد شده، بدون نمایش فرم، resolve می‌شه
 */
export function initLogin() {
  return new Promise((resolve) => {
    const state = Store.load();
    if (state.profile && state.profile.registered) {
      resolve();
      return;
    }

    const overlay = document.createElement('div');
    overlay.id = 'login-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'ورود به ریشه');

    const provinces = DataService.getProvinces();

    overlay.innerHTML = `
      <div class="login-card">
        <div class="login-logo">
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M60 66 C60 80, 48 88, 34 96 M60 66 C60 82, 72 88, 86 96 M60 72 C60 88, 56 98, 50 106 M60 72 C60 88, 66 96, 72 104"
              stroke="#D6A84F" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M60 66 L60 30" stroke="#31B8AD" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M60 44 C60 28, 78 22, 86 28 C82 40, 70 46, 60 44 Z"
              fill="#31B8AD" fill-opacity="0.22" stroke="#31B8AD" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M60 36 C60 22, 44 18, 36 24 C40 35, 50 39, 60 36 Z"
              fill="#D6A84F" fill-opacity="0.2" stroke="#D6A84F" stroke-width="2.6" stroke-linejoin="round"/>
          </svg>
        </div>

        <h2 class="login-title">به ریشه خوش آمدید</h2>
        <p class="login-subtitle">برای شروع، اطلاعات خود را وارد کنید</p>

        <form id="login-form" class="login-form" novalidate>

          <div class="login-row">
            <div class="login-field">
              <label for="login-fname">نام</label>
              <input
                id="login-fname"
                type="text"
                name="firstName"
                placeholder="مثلاً: علی"
                autocomplete="given-name"
                maxlength="40"
                required
              />
              <span class="login-err" id="err-fname" aria-live="polite"></span>
            </div>
            <div class="login-field">
              <label for="login-lname">نام خانوادگی</label>
              <input
                id="login-lname"
                type="text"
                name="lastName"
                placeholder="مثلاً: احمدی"
                autocomplete="family-name"
                maxlength="60"
                required
              />
              <span class="login-err" id="err-lname" aria-live="polite"></span>
            </div>
          </div>

          <div class="login-field">
            <label for="login-province">استان</label>
            <div class="login-select-wrap">
              <select id="login-province" name="province" required>
                <option value="">— انتخاب استان —</option>
                ${provinces.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}
              </select>
              <svg class="select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </div>
            <span class="login-err" id="err-province" aria-live="polite"></span>
          </div>

          <div class="login-field">
            <label for="login-city">شهر</label>
            <div class="login-select-wrap">
              <select id="login-city" name="city" required disabled>
                <option value="">— ابتدا استان انتخاب کنید —</option>
              </select>
              <svg class="select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </div>
            <span class="login-err" id="err-city" aria-live="polite"></span>
          </div>

          <button type="submit" class="btn btn-primary btn-block login-submit" id="login-submit-btn">
            ورود به ریشه
          </button>

        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    // --- منطق وابستگی استان → شهر ---
    const provinceSelect = overlay.querySelector('#login-province');
    const citySelect = overlay.querySelector('#login-city');

    provinceSelect.addEventListener('change', () => {
      const pId = provinceSelect.value;
      citySelect.innerHTML = '';

      if (!pId) {
        citySelect.innerHTML = '<option value="">— ابتدا استان انتخاب کنید —</option>';
        citySelect.disabled = true;
        return;
      }

      const province = provinces.find((p) => p.id === pId);
      const cities = (province && province.cities) ? province.cities : [];

      if (cities.length === 0) {
        citySelect.innerHTML = `<option value="${pId}-other">مرکز استان</option>`;
      } else {
        citySelect.innerHTML =
          '<option value="">— انتخاب شهر —</option>' +
          cities.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
      }

      citySelect.disabled = false;
      overlay.querySelector('#err-province').textContent = '';
    });

    // --- اعتبارسنجی و ثبت ---
    const form = overlay.querySelector('#login-form');

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const firstName = form.querySelector('#login-fname').value.trim();
      const lastName  = form.querySelector('#login-lname').value.trim();
      const province  = provinceSelect.value;
      const city      = citySelect.value;

      let valid = true;

      const setErr = (id, msg) => {
        overlay.querySelector(id).textContent = msg;
        if (msg) valid = false;
      };

      setErr('#err-fname',     firstName ? '' : 'نام را وارد کنید');
      setErr('#err-lname',     lastName  ? '' : 'نام خانوادگی را وارد کنید');
      setErr('#err-province',  province  ? '' : 'استان را انتخاب کنید');
      setErr('#err-city',      city      ? '' : 'شهر را انتخاب کنید');

      if (!valid) return;

      const provinceName = provinceSelect.options[provinceSelect.selectedIndex].text;
      const cityName     = citySelect.options[citySelect.selectedIndex].text;

      Store.update((s) => {
        s.profile.firstName    = firstName;
        s.profile.lastName     = lastName;
        s.profile.displayName  = `${firstName} ${lastName}`;
        s.profile.provinceId   = province;
        s.profile.provinceName = provinceName;
        s.profile.cityId       = city;
        s.profile.cityName     = cityName;
        s.profile.registered   = true;
        return s;
      });

      // انیمیشن خروج
      overlay.classList.add('login-exit');
      overlay.addEventListener('animationend', () => {
        overlay.remove();
        resolve();
      }, { once: true });
    });

    // ورود لمسی فیلد اول
    setTimeout(() => {
      const firstInput = overlay.querySelector('#login-fname');
      if (firstInput) firstInput.focus();
    }, 300);
  });
}
