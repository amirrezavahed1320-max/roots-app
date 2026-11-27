// نقشه سه‌بعدی ایران (Canvas، بدون کتابخانه): چرخش نرم با لمس، پینچ زوم، و نمایش نام استان با نگه‌داشتن
const H = (s) => {
  let h = 7;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
const F = 1000;

export function attach3D(stage, viewport, container, pick) {
  const svg = viewport.querySelector('svg');
  if (!svg) return () => {};

  const cv = document.createElement('canvas');
  cv.className = 'map3d';
  stage.appendChild(cv);

  const tip = document.createElement('div');
  tip.className = 'map3d-tip';
  stage.appendChild(tip);

  const hint = document.createElement('div');
  hint.className = 'map3d-hint';
  hint.textContent = 'بکش تا بچرخد · روی استان نگه دار تا نامش بیاید';
  stage.appendChild(hint);
  const hintTimer = setTimeout(() => hint.classList.add('off'), 6500);

  const tg = document.createElement('button');
  tg.className = 'atlas-3d-toggle';
  tg.type = 'button';
  stage.appendChild(tg);

  const x = cv.getContext('2d');
  let W = 0, Hh = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let on = true;
  let yaw = -0.32, pit = 1.28, zm = 0.54;
  let vYaw = 0, vPit = 0;
  let gr = 0, idle = 0, held = null, hideT = null, holdT = null, drag = null, R = [];
  const pointers = new Map();
  let lastPinchDist = 0;

  const P = [...svg.querySelectorAll('.iran-province')].map((el) => {
    const id = el.getAttribute('data-id');
    const rings = (el.getAttribute('d') || '')
      .split('M')
      .slice(1)
      .map((t) => [...t.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [+m[1] - 350, +m[2] - 320]))
      .filter((r) => r.length >= 3);
    const big = rings.reduce((u, v) => (v.length > u.length ? v : u), rings[0] || [[0, 0]]);
    const hasStories = el.classList.contains('has-stories');
    const hasData = el.classList.contains('has-data');
    const baseH = hasStories ? 24 : hasData ? 14 + (H(id) % 6) : 9 + (H(id) % 5);
    return {
      id,
      name: el.getAttribute('data-name') || id,
      el,
      rings,
      hasStories,
      hasData,
      h: baseH,
      lift: 0,
      cx: big.reduce((u, q) => u + q[0], 0) / Math.max(big.length, 1),
      cz: big.reduce((u, q) => u + q[1], 0) / Math.max(big.length, 1)
    };
  });

  const set3d = (v) => {
    on = v;
    stage.classList.toggle('is3d', v);
    tg.textContent = v ? 'نمای ۲ بعدی' : 'نمای ۳ بعدی';
    cv.style.display = v ? 'block' : 'none';
  };
  set3d(true);
  tg.onclick = () => set3d(!on);

  const rs = () => {
    W = stage.clientWidth || 360;
    Hh = stage.clientHeight || 440;
    cv.width = W * dpr;
    cv.height = Hh * dpr;
  };
  rs();
  const ro = new ResizeObserver(rs);
  ro.observe(stage);

  const pr = (a, y, z) => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const X = a * c - z * s, Z = a * s + z * c;
    const cp = Math.cos(pit), sp = Math.sin(pit);
    const n = Z * cp + y * sp;
    const k = (F / (F - n)) * zm * Math.min(W / 420, 1.32);
    return [W / 2 + X * k, Hh * 0.42 + (Z * sp - y * cp) * k, n];
  };

  const selId = () => {
    const e = svg.querySelector('.iran-province.selected');
    return e && e.getAttribute('data-id');
  };

  const showTip = (p) => {
    held = p;
    tip.textContent = p.name;
    tip.classList.add('on');
  };

  const pos = (p) => {
    if (!p) return [W / 2, Hh / 2];
    const t = pr(p.cx, p.h + p.lift + 6, p.cz);
    return [t[0], t[1]];
  };

  const find = (mx, my) => {
    for (const r of R) {
      if (x.isPointInPath(r.path, mx * dpr, my * dpr, 'evenodd')) return r.p;
    }
    return null;
  };

  let rafId = 0;
  function frame(t) {
    if (!cv.isConnected) return;
    rafId = requestAnimationFrame(frame);
    if (!on || !cv.offsetParent) return;

    gr = Math.min(gr + 0.03, 1);
    const e = 1 - Math.pow(1 - gr, 3);

    if (!drag) {
      yaw += vYaw;
      pit = Math.max(0.52, Math.min(1.42, pit + vPit));
      vYaw *= 0.91;
      vPit *= 0.91;
      idle++;
      if (idle > 170 && Math.abs(vYaw) < 0.0002) {
        yaw += Math.sin(t / 2800) * 0.00055;
      }
    }

    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, Hh);

    const g = x.createRadialGradient(W / 2, Hh * 0.48, 12, W / 2, Hh * 0.48, W * 0.58);
    g.addColorStop(0, 'rgba(49,184,173,.22)');
    g.addColorStop(0.55, 'rgba(214,168,79,.07)');
    g.addColorStop(1, 'rgba(49,184,173,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, Hh);

    const sid = selId();
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const L = P.map((p) => {
      const tl = p.id === sid ? 16 : 0;
      p.lift += (tl - p.lift) * 0.18;
      return { p, n: pr(p.cx, 0, p.cz)[2] };
    }).sort((a, b) => a.n - b.n);

    R = [];
    for (const { p } of L) {
      const hh = (p.h + p.lift) * e;
      const sel = p.id === sid;
      const hs = p.hasStories;
      const base = sel
        ? [44, 178, 166]
        : hs
          ? [38, 86, 114]
          : [31, 56, 82];

      const tops = p.rings.map((r) => r.map((q) => pr(q[0], hh, q[1])));
      const bots = p.rings.map((r) => r.map((q) => pr(q[0], 0, q[1])));
      const sides = [];

      p.rings.forEach((r, ri) => {
        const n = r.length, top = tops[ri], bot = bots[ri];
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, a = r[i], b = r[j];
          const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
          const nx = (dz / l) * cs - (-dx / l) * sn;
          const nz = (dz / l) * sn + (-dx / l) * cs;
          sides.push({
            top, bot, i, j,
            br: 0.48 + 0.46 * (nz * 0.8 - nx * 0.5),
            k: (top[i][2] + top[j][2]) / 2
          });
        }
      });

      sides.sort((u, v) => u.k - v.k).forEach(({ top, bot, i, j, br }) => {
        x.beginPath();
        x.moveTo(bot[i][0], bot[i][1]);
        x.lineTo(bot[j][0], bot[j][1]);
        x.lineTo(top[j][0], top[j][1]);
        x.lineTo(top[i][0], top[i][1]);
        x.closePath();
        x.fillStyle = `rgb(${base.map((v) => Math.round(v * br * 0.78))})`;
        x.fill();
      });

      const path = new Path2D();
      x.beginPath();
      tops.forEach((top) => {
        top.forEach((q, i) => {
          if (i) {
            path.lineTo(q[0] * dpr, q[1] * dpr);
            x.lineTo(q[0], q[1]);
          } else {
            path.moveTo(q[0] * dpr, q[1] * dpr);
            x.moveTo(q[0], q[1]);
          }
        });
        path.closePath();
        x.closePath();
      });
      R.unshift({ p, path });

      x.fillStyle = `rgb(${base.map((v) => Math.min(255, v + (sel ? 26 : 20)))})`;
      x.fill('evenodd');
      x.strokeStyle = sel ? '#F5E3B3' : hs ? 'rgba(214,168,79,.75)' : 'rgba(158,230,221,.34)';
      x.lineWidth = sel ? 2 : hs ? 1.1 : 0.75;
      x.lineJoin = 'round';
      x.stroke();
    }

    if (held) {
      const [a, b] = pos(held);
      tip.style.transform = `translate(${a}px,${b}px) translate(-50%,-135%)`;
    }
  }
  rafId = requestAnimationFrame(frame);

  cv.addEventListener('pointerdown', (ev) => {
    cv.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      clearTimeout(holdT);
      drag = null;
      return;
    }

    const r = cv.getBoundingClientRect();
    const mx = ev.clientX - r.left, my = ev.clientY - r.top;
    idle = 0;
    vYaw = 0;
    vPit = 0;
    clearTimeout(hideT);
    drag = { x: ev.clientX, y: ev.clientY, mx, my, moved: false, heldTriggered: false };

    x.setTransform(1, 0, 0, 1, 0, 0);
    const hit = find(mx, my);
    if (hit) {
      holdT = setTimeout(() => {
        if (drag && !drag.moved) {
          drag.heldTriggered = true;
          showTip(hit);
          pick(hit.id, false);
          if (navigator.vibrate) navigator.vibrate(14);
        }
      }, 550);
    }
  });

  cv.addEventListener('pointermove', (ev) => {
    if (pointers.has(ev.pointerId)) {
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 0) {
        zm = Math.max(0.32, Math.min(2.1, zm * (dist / lastPinchDist)));
      }
      lastPinchDist = dist;
      return;
    }

    if (!drag) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 7) {
      drag.moved = true;
      clearTimeout(holdT);
    }
    if (drag.moved) {
      vYaw = dx * 0.0075;
      vPit = -dy * 0.0048;
      yaw += vYaw;
      pit = Math.max(0.52, Math.min(1.42, pit + vPit));
      drag.x = ev.clientX;
      drag.y = ev.clientY;
    }
  });

  const up = (ev) => {
    pointers.delete(ev.pointerId);
    if (pointers.size < 2) lastPinchDist = 0;

    if (!drag) return;
    clearTimeout(holdT);
    const d = drag;
    drag = null;
    if (!d.moved && !d.heldTriggered) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      const h = find(d.mx, d.my);
      if (h) {
        showTip(h);
        pick(h.id, true);
      }
    }
    if (held) {
      hideT = setTimeout(() => {
        tip.classList.remove('on');
        held = null;
      }, 2200);
    }
  };

  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (ev) => {
    if (!on) return;
    ev.preventDefault();
    zm = Math.max(0.32, Math.min(2.1, zm * (ev.deltaY < 0 ? 1.1 : 0.9)));
  }, { passive: false });

  const zin = container.querySelector('#atlas-zoom-in');
  const zout = container.querySelector('#atlas-zoom-out');
  const zr = container.querySelector('#atlas-zoom-reset');
  const onZin = () => { if (on) zm = Math.min(2.1, zm * 1.22); };
  const onZout = () => { if (on) zm = Math.max(0.32, zm * 0.82); };
  const onZr = () => { if (on) { zm = 0.54; yaw = -0.32; pit = 1.28; vYaw = 0; vPit = 0; } };

  zin && zin.addEventListener('click', onZin);
  zout && zout.addEventListener('click', onZout);
  zr && zr.addEventListener('click', onZr);

  stage.__m3 = { pos: (id) => pos(P.find((p) => p.id === id)) };

  return () => {
    cancelAnimationFrame(rafId);
    clearTimeout(hintTimer);
    clearTimeout(hideT);
    clearTimeout(holdT);
    ro.disconnect();
    zin && zin.removeEventListener('click', onZin);
    zout && zout.removeEventListener('click', onZout);
    zr && zr.removeEventListener('click', onZr);
  };
}
