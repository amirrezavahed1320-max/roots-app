import { attach3D } from '../map3d.js';
import { DataService } from '../dataService.js';
import { escapeHtml, matchesPersianQuery, toPersianDigits } from '../utils/persian.js';

const REGION_FILTERS = [
  { key: 'all', label: 'همه مناطق (۳۱)' },
  { key: 'مرکز', label: 'مرکز' },
  { key: 'شمال', label: 'شمال' },
  { key: 'جنوب', label: 'جنوب' },
  { key: 'غرب', label: 'غرب' },
  { key: 'شرق', label: 'شرق' }
];

function renderProvinceCard(province) {
  const storyCount = DataService.getStoriesByProvince(province.id).length;
  const initCount = DataService.getInitiativesByProvince(province.id).length;
  const citiesCount = Array.isArray(province.cities) ? province.cities.length : 0;
  const searchBlob = `${province.name} ${province.region} ${(province.cities || []).map((c) => c.name).join(' ')}`;

  return `
    <article
      class="card card-interactive atlas-province-card"
      data-route="province/${escapeHtml(province.id)}"
      data-search-text="${escapeHtml(searchBlob)}"
      data-region="${escapeHtml(province.region || '')}"
      style="display:flex; align-items:center; gap:12px; padding:11px;"
    >
      <img
        src="${escapeHtml(province.image)}"
        alt="${escapeHtml(province.name)}"
        loading="lazy"
        style="width:76px; height:64px; border-radius:12px; object-fit:cover; flex-shrink:0;"
      />
      <div style="flex:1; min-width:0;">
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <h3 style="font-size:0.96rem; font-weight:800;">${escapeHtml(province.name)}</h3>
          <span class="badge ${storyCount > 0 ? 'badge-gold' : 'badge-neutral'}" style="font-size:0.68rem;">${escapeHtml(province.region)}</span>
        </div>
        <p style="font-size:0.78rem; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin:2px 0 4px;">
          ${escapeHtml(province.tagline)}
        </p>
        <div class="meta-row" style="font-size:0.72rem;">
          ${storyCount > 0 ? `<span style="color:var(--accent-gold);">${toPersianDigits(storyCount)} روایت</span><span>•</span>` : ''}
          ${initCount > 0 ? `<span>${toPersianDigits(initCount)} فعالیت مردمی</span><span>•</span>` : ''}
          <span>${toPersianDigits(citiesCount)} شهر شاخص</span>
        </div>
      </div>
      <svg width="18" height="18" style="color:var(--accent-teal); flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
    </article>
  `;
}

export const atlasPage = {
  title: 'اطلس امید ایران',
  subtitle: 'نقشه سه‌بعدی و تعاملی ۳۱ استان',
  parentTab: 'atlas',

  render() {
    const provinces = [...DataService.getProvinces()].sort((a, b) => {
      const sa = DataService.getStoriesByProvince(a.id).length;
      const sb = DataService.getStoriesByProvince(b.id).length;
      if (sb !== sa) return sb - sa;
      return a.name.localeCompare(b.name, 'fa');
    });
    const mapSvg = DataService.getIranMapSvg();
    const withStoriesCount = provinces.filter((p) => DataService.getStoriesByProvince(p.id).length > 0).length;

    return `
      <div class="page-stack">

        <section>
          <h1 class="section-title" style="font-size:1.25rem;">اطلس امید ایران</h1>
          <p class="section-sub">از هر ۳۱ استان ایران، داستانی برای کشف وجود دارد. نقشه را بچرخانید، استان را لمس کنید یا نگه دارید تا نامش نمایان شود.</p>
        </section>

        <section class="stack-sm">
          <div class="atlas-stage" id="atlas-stage">
            <div class="atlas-viewport" id="atlas-viewport">
              ${mapSvg || '<p style="color:var(--text-secondary);">نقشه در دسترس نیست.</p>'}
            </div>

            <div class="atlas-controls" aria-label="کنترل بزرگ‌نمایی نقشه">
              <button class="atlas-ctrl-btn" id="atlas-zoom-in" type="button" aria-label="بزرگ‌نمایی">+</button>
              <button class="atlas-ctrl-btn" id="atlas-zoom-out" type="button" aria-label="کوچک‌نمایی">−</button>
              <button class="atlas-ctrl-btn" id="atlas-zoom-reset" type="button" aria-label="بازنشانی نما">⟲</button>
            </div>

            <div class="atlas-selected-bar" id="atlas-selected-bar">
              <div style="min-width:0;">
                <span style="display:block; font-size:0.7rem; color:#A7B1C0;">استان انتخاب‌شده</span>
                <span class="atlas-selected-name" id="atlas-selected-name">یک استان را لمس کنید</span>
              </div>
              <button class="btn btn-primary btn-sm" id="atlas-open-btn" type="button" style="display:none;">
                ورود به استان
              </button>
            </div>
          </div>

          <div class="atlas-legend">
            <span><i class="legend-dot" style="background:#265672; border:1px solid #D6A84F;"></i>دارای روایت ویژه (${toPersianDigits(withStoriesCount)})</span>
            <span><i class="legend-dot" style="background:#31B8AD;"></i>انتخاب‌شده</span>
            <span><i class="legend-dot" style="background:#1F3852; border:1px solid #9EE6DD;"></i>همه استان‌ها فعال (${toPersianDigits(provinces.length)})</span>
          </div>
        </section>

        <section class="stack-sm">
          <div class="search-input-wrap">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="M20 20l-3.5-3.5"/>
            </svg>
            <input
              type="search"
              id="atlas-search-input"
              class="search-input"
              placeholder="جست‌وجوی نام استان یا شهر (مثلاً خرمشهر، بم، یزد، تبریز)..."
              autocomplete="off"
            />
          </div>
        </section>

        <section>
          <div class="section-head">
            <div>
              <h2 class="section-title">فهرست سریع تمام ۳۱ استان</h2>
              <p class="section-sub">با لمس هر استان، موقعیت آن روی نقشه سه‌بعدی برجسته می‌شود</p>
            </div>
          </div>
          <div id="atlas-all-chips" style="display:flex; flex-wrap:wrap; gap:7px;"></div>
        </section>

        <section class="stack-sm">
          <div class="section-head">
            <div>
              <h2 class="section-title">استان‌های اطلس ایران</h2>
              <p class="section-sub">مرتب‌شده بر اساس روایت‌ها و معرفی کامل هر استان</p>
            </div>
          </div>

          <div class="chips-row" id="atlas-region-chips">
            ${REGION_FILTERS.map((rf, idx) => `
              <button type="button" class="chip ${idx === 0 ? 'active' : ''}" data-region-filter="${escapeHtml(rf.key)}">
                ${escapeHtml(rf.label)}
              </button>
            `).join('')}
          </div>

          <div class="stack-sm" id="atlas-featured-list">
            ${provinces.map(renderProvinceCard).join('')}
          </div>
        </section>

      </div>
    `;
  },

  mount(container, { navigate }) {
    const stage = container.querySelector('#atlas-stage');
    const viewport = container.querySelector('#atlas-viewport');
    const selectedNameEl = container.querySelector('#atlas-selected-name');
    const openBtn = container.querySelector('#atlas-open-btn');
    const searchInput = container.querySelector('#atlas-search-input');
    const allChipsWrap = container.querySelector('#atlas-all-chips');
    const regionChipsWrap = container.querySelector('#atlas-region-chips');
    const featuredCards = Array.from(container.querySelectorAll('.atlas-province-card'));

    const availableMap = new Map(DataService.getProvinces().map((p) => [p.id, p]));
    const provincePaths = Array.from(viewport.querySelectorAll('.iran-province'));

    provincePaths.forEach((path) => {
      const id = path.getAttribute('data-id');
      if (availableMap.has(id)) {
        path.classList.add('has-data');
        if (DataService.getStoriesByProvince(id).length > 0) {
          path.classList.add('has-stories');
        }
      }
    });

    const allProvincesMeta = provincePaths
      .map((el) => ({
        id: el.getAttribute('data-id'),
        name: el.getAttribute('data-name') || el.getAttribute('data-id'),
        hasStories: el.classList.contains('has-stories')
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'fa'));

    let selectedId = null;

    const selectProvince = (id, openIfAlreadySelected = false) => {
      const targetPath = provincePaths.find((p) => p.getAttribute('data-id') === id);
      if (!targetPath) return;

      const prov = availableMap.get(id);
      const name = prov ? prov.name : (targetPath.getAttribute('data-name') || id);

      if (openIfAlreadySelected && selectedId === id) {
        navigate(`province/${id}`);
        return;
      }

      selectedId = id;
      provincePaths.forEach((p) => p.classList.toggle('selected', p === targetPath));

      const sc = DataService.getStoriesByProvince(id).length;
      selectedNameEl.textContent = sc > 0
        ? `${name} (${toPersianDigits(sc)} روایت مستند)`
        : `${name} (پروفایل کامل آماده است)`;

      openBtn.style.display = 'inline-flex';
      openBtn.textContent = 'ورود به استان';
      openBtn.className = 'btn btn-primary btn-sm';
    };

    const cleanup3D = attach3D(stage, viewport, container, (id, allowOpen) => {
      selectProvince(id, Boolean(allowOpen));
    });

    openBtn.addEventListener('click', () => {
      if (!selectedId) return;
      navigate(`province/${selectedId}`);
    });

    if (availableMap.has('khuzestan')) {
      selectProvince('khuzestan', false);
    }

    const renderChips = (query = '') => {
      const filtered = allProvincesMeta.filter((item) => matchesPersianQuery(item.name, query));
      if (!filtered.length) {
        allChipsWrap.innerHTML = '<p style="font-size:0.82rem; color:var(--text-secondary);">استانی با این عبارت یافت نشد.</p>';
        return;
      }
      allChipsWrap.innerHTML = filtered
        .map((item) => {
          const cls = item.hasStories ? 'active' : '';
          return `<button type="button" class="chip ${cls}" data-chip-province="${escapeHtml(item.id)}">${escapeHtml(item.name)}</button>`;
        })
        .join('');
    };
    renderChips();

    let scale = 1, tx = 0, ty = 0, isDragging = false, movedDistance = 0, startX = 0, startY = 0;
    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    const applyTransform = () => {
      const limit = (scale - 1) * 165;
      tx = clamp(tx, -limit, limit);
      ty = clamp(ty, -limit, limit);
      viewport.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    };

    const zoomBy = (delta) => {
      if (stage.classList.contains('is3d')) return;
      scale = clamp(Number((scale + delta).toFixed(2)), 1, 2.8);
      if (scale === 1) { tx = 0; ty = 0; }
      applyTransform();
    };

    container.querySelector('#atlas-zoom-in').addEventListener('click', () => zoomBy(0.35));
    container.querySelector('#atlas-zoom-out').addEventListener('click', () => zoomBy(-0.35));
    container.querySelector('#atlas-zoom-reset').addEventListener('click', () => {
      if (stage.classList.contains('is3d')) return;
      scale = 1; tx = 0; ty = 0;
      applyTransform();
    });

    const onPointerDown = (e) => {
      if (stage.classList.contains('is3d')) return;
      if (e.target.closest('.atlas-controls') || e.target.closest('.atlas-selected-bar') || e.target.closest('.atlas-3d-toggle')) return;
      isDragging = true;
      movedDistance = 0;
      startX = e.clientX;
      startY = e.clientY;
      viewport.style.transition = 'none';
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      movedDistance += Math.abs(dx) + Math.abs(dy);
      startX = e.clientX;
      startY = e.clientY;
      if (scale > 1) {
        tx += dx;
        ty += dy;
        applyTransform();
      }
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      viewport.style.transition = 'transform 0.18s ease-out';
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    viewport.addEventListener('click', (e) => {
      if (movedDistance > 10) return;
      const provinceEl = e.target.closest('.iran-province');
      if (!provinceEl) return;
      selectProvince(provinceEl.getAttribute('data-id'), true);
    });

    allChipsWrap.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chip-province]');
      if (!chip) return;
      selectProvince(chip.getAttribute('data-chip-province'), false);
      stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    let activeRegion = 'all';
    const applyListFilter = () => {
      const q = searchInput.value;
      renderChips(q);
      featuredCards.forEach((card) => {
        const text = card.getAttribute('data-search-text') || '';
        const reg = card.getAttribute('data-region') || '';
        const matchQ = matchesPersianQuery(text, q);
        const matchR = activeRegion === 'all' || reg.includes(activeRegion);
        card.style.display = matchQ && matchR ? 'flex' : 'none';
      });
    };

    regionChipsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-region-filter]');
      if (!btn) return;
      activeRegion = btn.dataset.regionFilter;
      regionChipsWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      applyListFilter();
    });

    searchInput.addEventListener('input', applyListFilter);

    return () => {
      cleanup3D && cleanup3D();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }
};
