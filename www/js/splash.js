// اسپلش ویدیویی ریشه با کنترل مطمئن صدا
export function startSplash(el) {
  el.classList.remove('hidden', 'exit', 'splash-fallback');
  el.querySelectorAll('.splash-video, .splash-skip, .splash-hint, .splash-sound-btn').forEach((n) => n.remove());

  const v = document.createElement('video');
  v.className = 'splash-video';
  v.src = './assets/video/intro.mp4';
  v.playsInline = true;
  v.setAttribute('playsinline', '');
  v.setAttribute('webkit-playsinline', '');
  v.preload = 'auto';
  v.volume = 1;
  el.prepend(v);

  const skip = document.createElement('button');
  skip.className = 'splash-skip';
  skip.type = 'button';
  skip.textContent = 'رد کردن';
  el.appendChild(skip);

  const soundBtn = document.createElement('button');
  soundBtn.className = 'splash-sound-btn';
  soundBtn.type = 'button';
  soundBtn.style.cssText =
    'position:absolute;z-index:5;top:max(16px,env(safe-area-inset-top));right:16px;padding:6px 14px;border-radius:999px;border:1px solid rgba(214,168,79,.55);background:rgba(11,18,32,.65);color:#D6A84F;font-size:.8rem;font-weight:700;backdrop-filter:blur(6px);cursor:pointer;';
  el.appendChild(soundBtn);

  const syncSoundLabel = () => {
    soundBtn.textContent = v.muted ? '🔇 روشن کردن صدا' : '🔊 صدا روشن است';
  };

  let settled = false;
  let fin;
  const done = new Promise((r) => { fin = r; });

  const finish = () => {
    if (settled) return;
    settled = true;
    fin();
  };

  skip.addEventListener('click', (e) => {
    e.stopPropagation();
    finish();
  });

  soundBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    v.muted = !v.muted;
    v.volume = 1;
    if (v.paused) v.play().catch(() => {});
    syncSoundLabel();
  });

  v.addEventListener('ended', finish);
  v.addEventListener('error', () => {
    el.classList.add('splash-fallback');
    v.remove();
    soundBtn.remove();
    setTimeout(finish, 2600);
  });

  const maxTimer = setTimeout(finish, 12500);

  v.muted = false;
  syncSoundLabel();
  v.play().catch(() => {
    v.muted = true;
    syncSoundLabel();
    v.play().catch(() => {
      el.classList.add('splash-fallback');
      setTimeout(finish, 2400);
    });

    const unmuteOnTap = (e) => {
      if (e.target.closest('.splash-skip') || e.target.closest('.splash-sound-btn')) return;
      v.muted = false;
      v.volume = 1;
      v.play().catch(() => {});
      syncSoundLabel();
    };
    el.addEventListener('pointerdown', unmuteOnTap, { once: true });
  });

  return async () => {
    await done;
    clearTimeout(maxTimer);
    el.classList.add('exit');
    await new Promise((r) => setTimeout(r, 700));
    try { v.pause(); } catch {}
    el.classList.add('hidden');
  };
}