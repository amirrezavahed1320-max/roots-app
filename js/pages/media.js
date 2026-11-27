import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, formatTime, toPersianDigits } from '../utils/persian.js';

const SPEEDS = [1, 1.25, 1.5, 0.75];

function bookmarkIcon(saved) {
  if (saved) {
    return '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>';
}

function playIcon(isPlaying) {
  if (isPlaying) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  }
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,5 19,12 7,19"/></svg>';
}

function renderMediaBody(item) {
  if (item.type === 'audio' || item.type === 'podcast') {
    const totalSec = item.durationSeconds || 120;
    const modeLabel = item.audioUrl ? 'پخش فایل صوتی محلی' : 'پخش‌کننده تعاملی نسخه آفلاین (همراه با متن روایت)';
    const transcript = Array.isArray(item.transcript) ? item.transcript : [];
    const transcriptHtml = transcript.length
      ? `
        <section class="card stack-sm">
          <h2 style="font-size:0.96rem; font-weight:800; color:var(--accent-gold);">متن روایت صوتی</h2>
          <div id="media-transcript-lines" class="stack-sm">
            ${transcript.map((line, i) => `
              <p class="transcript-line" data-line-idx="${i}" style="font-size:0.9rem; line-height:1.9; color:var(--text-secondary); padding:8px 10px; border-radius:10px; transition:background-color 0.2s ease, color 0.2s ease;">
                ${escapeHtml(line)}
              </p>
            `).join('')}
          </div>
        </section>
      `
      : '';

    return `
      <section class="audio-player" id="roots-audio-player">
        <div class="audio-header">
          <div>
            <span class="badge badge-teal">${escapeHtml(item.typeLabel)}</span>
            <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">${modeLabel}</p>
          </div>
          <button type="button" class="audio-skip-btn" id="audio-speed-btn" aria-label="تغییر سرعت پخش">۱x</button>
        </div>

        <input type="range" id="audio-range" class="audio-range" min="0" max="${totalSec}" value="0" step="1" aria-label="نوار پیشرفت صوت" />
        <div class="audio-times">
          <span id="audio-current-time">۰۰:۰۰</span>
          <span id="audio-total-time">${formatTime(totalSec)}</span>
        </div>

        <div class="audio-controls">
          <button type="button" class="audio-skip-btn" id="audio-back-btn">۱۰- ثانیه</button>
          <button type="button" class="audio-play-btn" id="audio-play-btn" aria-label="پخش یا توقف">
            ${playIcon(false)}
          </button>
          <button type="button" class="audio-skip-btn" id="audio-fwd-btn">۱۰+ ثانیه</button>
        </div>
      </section>
      ${transcriptHtml}
    `;
  }

  if (item.type === 'video') {
    const transcript = Array.isArray(item.transcript) ? item.transcript : [];
    const playerHtml = item.videoUrl
      ? `
        <section class="card" style="padding:10px;">
          <video controls playsinline preload="metadata" poster="${escapeHtml(item.image)}" style="width:100%; max-height:460px; border-radius:12px; background:#05080f;">
            <source src="${escapeHtml(item.videoUrl)}" type="video/mp4" />
            مرورگر شما از پخش ویدئو پشتیبانی نمی‌کند.
          </video>
        </section>
      `
      : `
        <section class="card stack-sm" style="border-color:rgba(214,168,79,0.35);">
          <span class="badge badge-gold" style="align-self:flex-start;">نمایش ویدئوی مستند</span>
          <p style="font-size:0.86rem; color:var(--text-secondary); line-height:1.85;">
            ${escapeHtml(item.videoNote || 'فایل ویدئو در این نسخه آفلاین قرار نگرفته است و متن مستند آن در ادامه قابل مطالعه است.')}
          </p>
        </section>
      `;

    const transcriptHtml = transcript.length
      ? `
        <section class="card article-content">
          <h2 style="font-size:0.96rem; font-weight:800; color:var(--accent-teal); margin-bottom:10px;">خلاصه روایت مستند</h2>
          ${transcript.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        </section>
      `
      : '';

    return playerHtml + transcriptHtml;
  }

  if (item.type === 'photo-essay') {
    const frames = Array.isArray(item.frames) ? item.frames : [];
    return `
      <section class="stack-md">
        ${frames.map((frame, i) => `
          <figure class="editorial-card">
            <div class="editorial-cover">
              <img src="${escapeHtml(frame.image)}" alt="قاب ${toPersianDigits(i + 1)}" loading="lazy" />
            </div>
            <figcaption class="editorial-body" style="font-size:0.9rem; line-height:1.85;">
              ${escapeHtml(frame.caption)}
            </figcaption>
          </figure>
        `).join('')}
      </section>
    `;
  }

  if (item.type === 'infographic') {
    const steps = Array.isArray(item.infographicSteps) ? item.infographicSteps : [];
    return `
      <section class="stack-sm">
        ${steps.map((st) => `
          <div class="card" style="display:flex; gap:12px; align-items:flex-start;">
            <span class="takeaway-num" style="width:30px; height:30px; font-size:0.9rem;">${escapeHtml(st.step)}</span>
            <div>
              <h2 style="font-size:0.95rem; font-weight:800; color:var(--accent-teal); margin-bottom:4px;">${escapeHtml(st.title)}</h2>
              <p style="font-size:0.86rem; color:var(--text-secondary); line-height:1.8;">${escapeHtml(st.text)}</p>
            </div>
          </div>
        `).join('')}
      </section>
    `;
  }

  return '';
}

function renderDetailView(item, setHeader) {
  setHeader('رسانه ریشه', item.typeLabel);
  const saved = Store.isFavorite(item.id, 'media');
  const province = DataService.getProvinceById(item.provinceId);

  const provinceBtn = province
    ? `<button type="button" class="btn btn-secondary" data-route="province/${escapeHtml(province.id)}" style="flex:1;">استان ${escapeHtml(province.name)}</button>`
    : '';

  const relatedBtn = item.relatedRoute
    ? `<button type="button" class="btn btn-primary" data-route="${escapeHtml(item.relatedRoute)}" style="flex:1;">مطالعه محتوای مرتبط</button>`
    : '';

  const sourceHtml = item.source
    ? `<section class="source-box"><strong>منبع محتوا</strong><span>${escapeHtml(item.source)}</span></section>`
    : '';

  return `
    <article class="page-stack">

      <section class="article-hero">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
        <div style="padding:16px; background:var(--bg-card);">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="badge badge-teal">${escapeHtml(item.typeLabel)}</span>
              <span class="badge badge-neutral">${escapeHtml(item.durationLabel)}</span>
            </div>
            <button type="button" class="fav-btn ${saved ? 'saved' : ''}" data-media-detail-fav aria-label="ذخیره رسانه" style="position:static;">
              ${bookmarkIcon(saved)}
            </button>
          </div>
          <h1 style="font-size:1.22rem; font-weight:800; line-height:1.5; margin-bottom:6px;">${escapeHtml(item.title)}</h1>
          <p style="font-size:0.88rem; color:var(--text-secondary); line-height:1.8;">${escapeHtml(item.summary)}</p>
        </div>
      </section>

      ${renderMediaBody(item)}

      ${(relatedBtn || provinceBtn) ? `<section style="display:flex; gap:10px; flex-wrap:wrap;">${relatedBtn}${provinceBtn}</section>` : ''}

      ${sourceHtml}

    </article>
  `;
}

function renderMediaCard(item) {
  const saved = Store.isFavorite(item.id, 'media');
  const safeId = escapeHtml(item.id);

  return `
    <article class="editorial-card card-interactive" data-route="media/${safeId}">
      <div class="editorial-cover" style="aspect-ratio:21/9;">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
        <div class="editorial-cover-badges">
          <div style="display:flex; gap:6px;">
            <span class="badge badge-teal">${escapeHtml(item.typeLabel)}</span>
            <span class="badge badge-neutral">${escapeHtml(item.durationLabel)}</span>
          </div>
          <button type="button" class="fav-btn ${saved ? 'saved' : ''}" data-stop-nav data-media-fav="${safeId}" aria-label="ذخیره رسانه">
            ${bookmarkIcon(saved)}
          </button>
        </div>
      </div>
      <div class="editorial-body">
        <h2 class="editorial-title">${escapeHtml(item.title)}</h2>
        <p class="editorial-summary">${escapeHtml(item.summary)}</p>
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <span style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(item.category)}</span>
          <button type="button" class="btn btn-primary btn-sm" data-route="media/${safeId}">مشاهده / پخش</button>
        </div>
      </div>
    </article>
  `;
}

export const mediaPage = {
  title: 'رسانه ریشه',
  subtitle: 'صوت، پادکست، عکس‌نوشت و اینفوگرافیک',
  parentTab: 'home',

  render({ param, setHeader }) {
    if (param) {
      const item = DataService.getMediaById(param);
      if (!item) {
        return `
          <div class="empty-state">
            <h3>محتوای رسانه‌ای یافت نشد</h3>
            <p>برای دیدن همه محتواهای چندرسانه‌ای به بخش رسانه ریشه بازگردید.</p>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:14px;" data-route="media">
              بازگشت به رسانه ریشه
            </button>
          </div>
        `;
      }
      return renderDetailView(item, setHeader);
    }

    const mediaList = DataService.getMedia();
    const allFilterTypes = [
      { key: 'all', label: 'همه' },
      { key: 'video', label: 'ویدئو' },
      { key: 'photo-essay', label: 'عکس‌نوشت' },
      { key: 'infographic', label: 'اینفوگرافیک' },
      { key: 'audio', label: 'صوت و پادکست' }
    ];
    const filterTypes = allFilterTypes.filter((ft) => {
      if (ft.key === 'all') return true;
      if (ft.key === 'audio') return mediaList.some((m) => m.type === 'audio' || m.type === 'podcast');
      return mediaList.some((m) => m.type === ft.key);
    });

    const chipsHtml = filterTypes.map((ft, idx) => {
      const active = idx === 0 ? 'active' : '';
      return `<button type="button" class="chip ${active}" data-media-type="${ft.key}">${ft.label}</button>`;
    }).join('');

    return `
      <div class="page-stack">
        <section style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
          <div>
            <h1 class="section-title" style="font-size:1.2rem;">رسانه ریشه</h1>
            <p class="section-sub">تجربه شنیداری و دیداری از روایت‌های امید و سازندگی ایران</p>
          </div>
          <span class="badge badge-teal">${toPersianDigits(mediaList.length)} رسانه</span>
        </section>

        <section class="chips-row" id="media-type-chips">${chipsHtml}</section>

        <section id="media-list" class="stack-md"></section>
      </div>
    `;
  },

  mount(container, { param, showToast }) {
    // حالت صفحه جزئیات
    if (param) {
      const item = DataService.getMediaById(param);
      if (!item) return;

      Store.recordHistory({
        contentId: item.id,
        contentType: 'media',
        title: item.title,
        route: `media/${item.id}`
      });

      const favBtn = container.querySelector('[data-media-detail-fav]');
      if (favBtn) {
        favBtn.addEventListener('click', () => {
          const added = Store.toggleFavorite(item.id, 'media');
          favBtn.classList.toggle('saved', added);
          favBtn.innerHTML = bookmarkIcon(added);
          showToast(added ? 'رسانه در علاقه‌مندی‌ها ذخیره شد' : 'از علاقه‌مندی‌ها حذف شد');
        });
      }

      // راه‌اندازی پخش‌کننده صوتی (هم پشتیبانی از فایل MP3 واقعی و هم حالت شبیه‌ساز آفلاین)
      const playerRoot = container.querySelector('#roots-audio-player');
      if (!playerRoot) return;

      const playBtn = playerRoot.querySelector('#audio-play-btn');
      const backBtn = playerRoot.querySelector('#audio-back-btn');
      const fwdBtn = playerRoot.querySelector('#audio-fwd-btn');
      const speedBtn = playerRoot.querySelector('#audio-speed-btn');
      const range = playerRoot.querySelector('#audio-range');
      const curTimeEl = playerRoot.querySelector('#audio-current-time');
      const totalTimeEl = playerRoot.querySelector('#audio-total-time');
      const lines = Array.from(container.querySelectorAll('.transcript-line'));

      let speedIdx = 0;
      let isPlaying = false;
      let currentSec = 0;
      let totalSec = item.durationSeconds || 120;
      let timerId = null;
      let audioEl = null;

      if (item.audioUrl) {
        audioEl = new Audio(item.audioUrl);
        audioEl.preload = 'metadata';
        audioEl.addEventListener('loadedmetadata', () => {
          if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
            totalSec = Math.floor(audioEl.duration);
            range.max = String(totalSec);
            totalTimeEl.textContent = formatTime(totalSec);
          }
        });
        audioEl.addEventListener('timeupdate', () => {
          currentSec = audioEl.currentTime;
          updateUI();
        });
        audioEl.addEventListener('ended', () => {
          isPlaying = false;
          currentSec = 0;
          updateUI();
        });
      }

      const highlightTranscript = () => {
        if (!lines.length || totalSec <= 0) return;
        const ratio = Math.min(0.999, Math.max(0, currentSec / totalSec));
        const activeLine = Math.floor(ratio * lines.length);
        lines.forEach((el, idx) => {
          const active = isPlaying && idx === activeLine;
          el.style.backgroundColor = active ? 'var(--accent-teal-soft)' : 'transparent';
          el.style.color = active ? 'var(--text-primary)' : 'var(--text-secondary)';
        });
      };

      const updateUI = () => {
        range.value = String(Math.floor(currentSec));
        curTimeEl.textContent = formatTime(currentSec);
        playBtn.innerHTML = playIcon(isPlaying);
        highlightTranscript();
      };

      const stopTimer = () => {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      };

      const startTimer = () => {
        stopTimer();
        timerId = setInterval(() => {
          currentSec += 0.5 * SPEEDS[speedIdx];
          if (currentSec >= totalSec) {
            currentSec = totalSec;
            isPlaying = false;
            stopTimer();
          }
          updateUI();
        }, 500);
      };

      const togglePlay = () => {
        if (audioEl) {
          if (isPlaying) {
            audioEl.pause();
            isPlaying = false;
          } else {
            audioEl.playbackRate = SPEEDS[speedIdx];
            audioEl.play().catch(() => showToast('خطا در پخش فایل صوتی'));
            isPlaying = true;
          }
          updateUI();
          return;
        }

        if (isPlaying) {
          isPlaying = false;
          stopTimer();
        } else {
          if (currentSec >= totalSec) currentSec = 0;
          isPlaying = true;
          startTimer();
        }
        updateUI();
      };

      const seekTo = (sec) => {
        const clamped = Math.max(0, Math.min(totalSec, sec));
        currentSec = clamped;
        if (audioEl) audioEl.currentTime = clamped;
        updateUI();
      };

      playBtn.addEventListener('click', togglePlay);
      backBtn.addEventListener('click', () => seekTo(currentSec - 10));
      fwdBtn.addEventListener('click', () => seekTo(currentSec + 10));
      range.addEventListener('input', (e) => seekTo(Number(e.target.value)));

      speedBtn.addEventListener('click', () => {
        speedIdx = (speedIdx + 1) % SPEEDS.length;
        const spd = SPEEDS[speedIdx];
        speedBtn.textContent = `${toPersianDigits(spd)}x`;
        if (audioEl) audioEl.playbackRate = spd;
        showToast(`سرعت پخش: ${toPersianDigits(spd)} برابر`);
      });

      return () => {
        stopTimer();
        if (audioEl) {
          audioEl.pause();
          audioEl.src = '';
        }
      };
    }

    // حالت فهرست رسانه‌ها
    const mediaList = DataService.getMedia();
    const listEl = container.querySelector('#media-list');
    const chipsWrap = container.querySelector('#media-type-chips');
    let activeType = 'all';

    const renderList = () => {
      const filtered = mediaList.filter((item) => {
        if (activeType === 'all') return true;
        if (activeType === 'audio') return item.type === 'audio' || item.type === 'podcast';
        return item.type === activeType;
      });

      if (!filtered.length) {
        listEl.innerHTML = '<div class="empty-state"><h3>موردی در این بخش یافت نشد</h3><p>فیلتر نوع رسانه را تغییر دهید.</p></div>';
        return;
      }

      listEl.innerHTML = filtered.map(renderMediaCard).join('');
    };

    renderList();

    chipsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-media-type]');
      if (!btn) return;
      activeType = btn.dataset.mediaType;
      chipsWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderList();
    });

    const onListClick = (e) => {
      const favBtn = e.target.closest('[data-media-fav]');
      if (!favBtn) return;
      e.stopPropagation();
      const added = Store.toggleFavorite(favBtn.dataset.mediaFav, 'media');
      showToast(added ? 'رسانه در علاقه‌مندی‌ها ذخیره شد' : 'از علاقه‌مندی‌ها حذف شد');
      renderList();
    };

    listEl.addEventListener('click', onListClick);
    return () => listEl.removeEventListener('click', onListClick);
  }
};