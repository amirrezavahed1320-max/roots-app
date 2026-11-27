const V = 'roots-v4';
const CORE = ["./", "index.html", "manifest.json", "assets/css/variables.css", "assets/css/main.css", "assets/css/components.css", "assets/css/polish.css", "assets/fonts/Lalezar-Regular.ttf", "assets/fonts/NotoNaskhArabic.ttf", "assets/fonts/Vazirmatn-Regular.woff2", "assets/fonts/Vazirmatn-Medium.woff2", "assets/fonts/Vazirmatn-Bold.woff2", "assets/fonts/Vazirmatn-ExtraBold.woff2", "assets/svg/iran-map.svg", "data/provinces.json", "data/stories.json", "data/lessons.json", "data/initiatives.json", "data/timeline.json", "data/media.json", "js/app.js", "js/art.js", "js/credits.js", "js/dataService.js", "js/map3d.js", "js/router.js", "js/splash.js", "js/store.js", "js/utils/persian.js", "js/pages/atlas.js", "js/pages/favorites.js", "js/pages/home.js", "js/pages/initiatives.js", "js/pages/learning.js", "js/pages/lesson.js", "js/pages/media.js", "js/pages/onboarding.js", "js/pages/profile.js", "js/pages/province.js", "js/pages/search.js", "js/pages/settings.js", "js/pages/stories.js", "js/pages/storyDetail.js", "js/pages/timeline.js"];
const MEDIA = ["assets/onboarding/1.jpg", "assets/onboarding/2.jpg", "assets/onboarding/3.jpg", "assets/video/intro.mp4", "assets/photos/story-baghcheban.jpg", "assets/photos/story-bam.jpg", "assets/photos/tehran.jpg", "assets/photos/khuzestan.jpg", "assets/photos/sistan-baluchestan.jpg", "assets/photos/kerman.jpg", "assets/photos/gilan.jpg", "assets/photos/east-azerbaijan.jpg", "assets/photos/west-azerbaijan.jpg", "assets/photos/ardabil.jpg", "assets/photos/zanjan.jpg", "assets/photos/kurdistan.jpg", "assets/photos/kermanshah.jpg", "assets/photos/ilam.jpg", "assets/photos/lorestan.jpg", "assets/photos/hamadan.jpg", "assets/photos/markazi.jpg", "assets/photos/qazvin.jpg", "assets/photos/alborz.jpg", "assets/photos/mazandaran.jpg", "assets/photos/golestan.jpg", "assets/photos/north-khorasan.jpg", "assets/photos/razavi-khorasan.jpg", "assets/photos/south-khorasan.jpg", "assets/photos/semnan.jpg", "assets/photos/qom.jpg", "assets/photos/isfahan.jpg", "assets/photos/yazd.jpg", "assets/photos/chaharmahal.jpg", "assets/photos/kohgiluyeh.jpg", "assets/photos/fars.jpg", "assets/photos/bushehr.jpg", "assets/photos/hormozgan.jpg"];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(V).then(async (c) => {
      await c.addAll(CORE);
      await Promise.allSettled(MEDIA.map((u) => c.add(u)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.headers.has('range')) {
    e.respondWith(
      caches.match(req.url).then((r) => {
        if (!r) return fetch(req);
        return r.arrayBuffer().then((buf) => {
          const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
          if (!m) return r;
          const start = Number(m[1]);
          const end = m[2] ? Number(m[2]) : buf.byteLength - 1;
          return new Response(buf.slice(start, end + 1), {
            status: 206,
            headers: {
              'Content-Type': 'video/mp4',
              'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
              'Accept-Ranges': 'bytes'
            }
          });
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((net) => {
        if (net && net.ok && req.method === 'GET') {
          const cp = net.clone();
          caches.open(V).then((c) => c.put(req, cp)).catch(() => {});
        }
        return net;
      }).catch(() => caches.match('index.html'));
    })
  );
});
