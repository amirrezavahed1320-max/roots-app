import { Store } from '../store.js';

// اگر می‌خواهی برای ارائه در مسابقه هر بار بعد از اینترو نمایش داده شود، این مقدار را true بگذار
const ALWAYS_SHOW_FOR_DEMO = false;

const SLIDES = [
  { n: 1, title: 'کشف اطلس امید و مقاومت', bg: ['#0b151f', '#0e1623'] },
  { n: 2, title: 'نهال آگاهی و یادگیری تعاملی', bg: ['#0b1320', '#0c1421'] },
  { n: 3, title: 'روایت‌ها و فردای روشن', bg: ['#0c141f', '#0c141f'] }
];

function getImageCandidates(n) {
  return [
    `./assets/onboarding/${n}.jpg`,
    `./assets/onboarding/onboarding-${n}.jpg`,
    `./assets/onboarding/nboarding-${n}.jpg`,
    `./assets/photos/onboarding-${n}.jpg`,
    `./assets/photos/nboarding-${n}.jpg`
  ];
}

export function initOnboarding(onComplete, forceShow = false) {
  const overlay = document.getElementById('onboarding-overlay');
  if (!overlay) {
    onComplete?.();
    return;
  }

  const state = Store.load();
  if (!ALWAYS_SHOW_FOR_DEMO && state.onboardingSeenV2 && !forceShow) {
    overlay.classList.add('hidden');
    onComplete?.();
    return;
  }

  let currentIndex = 0;
  let startX = null;

  const finish = () => {
    Store.update((s) => {
      s.onboardingSeen = true;
      s.onboardingSeenV2 = true;
      return s;
    });
    overlay.classList.add('hidden');
    onComplete?.();
  };

  const renderSlide = () => {
    const slide = SLIDES[currentIndex];
    const isLast = currentIndex === SLIDES.length - 1;
    const candidates = getImageCandidates(slide.n);

    overlay.style.background = `linear-gradient(${slide.bg[0]}, ${slide.bg[1]})`;
    overlay.innerHTML = `
      <img
        id="ob-slide-img"
        src="${candidates[0]}"
        alt="${slide.title}"
        style="position:absolute; inset:0; width:100%; height:100%; object-fit:contain; object-position:center 6%; pointer-events:none; z-index:1;"
      />
      <div class="onboarding-top" style="position:relative; z-index:3;">
        <button class="onboarding-skip" id="ob-skip-btn" type="button">رد کردن</button>
      </div>
      <div class="onboarding-footer ob-footer" style="z-index:3;">
        <button class="btn ${isLast ? 'btn-gold' : 'btn-primary'} btn-block" id="ob-next-btn" type="button">
          ${isLast ? 'ورود به ریشه' : 'ادامه'}
        </button>
      </div>
    `;

    // تلاش خودکار برای نام‌های جایگزین فایل در صورت متفاوت بودن اسم عکس
    const imgEl = overlay.querySelector('#ob-slide-img');
    let tryIdx = 0;
    imgEl.addEventListener('error', () => {
      tryIdx += 1;
      if (tryIdx < candidates.length) {
        imgEl.src = candidates[tryIdx];
      }
    });

    overlay.querySelector('#ob-skip-btn').addEventListener('click', finish);
    overlay.querySelector('#ob-next-btn').addEventListener('click', () => {
      if (isLast) finish();
      else {
        currentIndex += 1;
        renderSlide();
      }
    });
  };

  overlay.onpointerdown = (e) => {
    if (e.target.closest('button')) return;
    startX = e.clientX;
  };
  overlay.onpointerup = (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) < 42) return;
    if (dx > 0 && currentIndex < SLIDES.length - 1) {
      currentIndex += 1;
      renderSlide();
    } else if (dx < 0 && currentIndex > 0) {
      currentIndex -= 1;
      renderSlide();
    }
  };

  overlay.classList.remove('hidden');
  renderSlide();
}