import {
  INLINE_PROVINCES,
  INLINE_LESSONS,
  INLINE_STORIES,
  INLINE_INITIATIVES,
  INLINE_TIMELINE,
  INLINE_MEDIA,
  INLINE_MAP_SVG
} from './inlineData.js';

const cache = {
  loaded: false,
  provinces: INLINE_PROVINCES,
  lessons: INLINE_LESSONS,
  stories: INLINE_STORIES,
  initiatives: INLINE_INITIATIVES,
  timeline: INLINE_TIMELINE,
  media: INLINE_MEDIA,
  iranMapSvg: INLINE_MAP_SVG
};

async function fetchJsonSafe(url, fallback = []) {
  try {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) return fallback;
    const text = await response.text();
    if (!text.trim()) return fallback;
    return JSON.parse(text);
  } catch (err) {
    console.warn(`خطا در خواندن ${url}:`, err); return fallback; } }  async function fetchTextSafe(url, fallback = '') { try { const response = await fetch(url, { cache: 'no-cache' }); if (!response.ok) return fallback; return await response.text(); } catch (err) { console.warn(`خطا در خواندن ${url}:`, err);
    return fallback;
  }
}

export const DataService = {
  /**
   * بارگذاری داده‌ها:
   * - اگه محیط file:// باشه یا fetch شکست بخوره، از inline data استفاده می‌کنه
   * - اگه روی سرور باشه، داده‌های تازه رو fetch می‌کنه
   */
  async loadAll(force = false) {
    if (cache.loaded && !force) return cache;

    // داده‌های inline همیشه آماده‌ن — اپ بدون fetch هم کار می‌کنه
    cache.loaded = true;

    // تلاش اختیاری برای fetch (فقط در محیط سرور موفق میشه)
    try {
      const isFileProtocol = typeof location !== 'undefined' && location.protocol === 'file:';
      if (!isFileProtocol) {
        const [
          provinces,
          lessons,
          stories,
          initiatives,
          timeline,
          media,
          iranMapSvg
        ] = await Promise.all([
          fetchJsonSafe('./data/provinces.json', cache.provinces),
          fetchJsonSafe('./data/lessons.json', cache.lessons),
          fetchJsonSafe('./data/stories.json', cache.stories),
          fetchJsonSafe('./data/initiatives.json', cache.initiatives),
          fetchJsonSafe('./data/timeline.json', cache.timeline),
          fetchJsonSafe('./data/media.json', cache.media),
          fetchTextSafe('./assets/svg/iran-map.svg', cache.iranMapSvg)
        ]);

        cache.provinces   = Array.isArray(provinces)   ? provinces   : cache.provinces;
        cache.lessons     = Array.isArray(lessons)     ? lessons.filter((l) => l.isPublished !== false) : cache.lessons;
        cache.stories     = Array.isArray(stories)     ? stories     : cache.stories;
        cache.initiatives = Array.isArray(initiatives) ? initiatives : cache.initiatives;
        cache.timeline    = Array.isArray(timeline)    ? timeline    : cache.timeline;
        cache.media       = Array.isArray(media)       ? media       : cache.media;
        cache.iranMapSvg  = iranMapSvg || cache.iranMapSvg;
      }
    } catch {
      // fetch شکست خورد — inline data معتبره، ادامه میدیم
    }

    return cache;
  },

  // --- استان‌ها ---
  getProvinces() {
    return cache.provinces;
  },
  getProvinceById(id) {
    return cache.provinces.find((p) => p.id === id) || null;
  },
  getIranMapSvg() {
    return cache.iranMapSvg;
  },

  // --- درس‌های نهال آگاهی ---
  getLessons() {
    return cache.lessons;
  },
  getLessonById(id) {
    return cache.lessons.find((l) => l.id === id) || null;
  },

  // --- روایت‌های مستند ---
  getStories() {
    return cache.stories;
  },
  getStoryById(id) {
    return cache.stories.find((s) => s.id === id) || null;
  },
  getStoriesByProvince(provinceId) {
    return cache.stories.filter((s) => s.provinceId === provinceId);
  },

  // --- فعالیت‌های مردمی (فردای روشن) ---
  getInitiatives() {
    return cache.initiatives;
  },
  getInitiativeById(id) {
    return cache.initiatives.find((i) => i.id === id) || null;
  },
  getInitiativesByProvince(provinceId) {
    return cache.initiatives.filter((i) => i.provinceId === provinceId);
  },

  // --- خط زمانی ---
  getTimeline() {
    return cache.timeline;
  },
  getTimelineEventById(id) {
    return cache.timeline.find((e) => e.id === id) || null;
  },

  // --- رسانه ریشه ---
  getMedia() {
    return cache.media;
  },
  getMediaById(id) {
    return cache.media.find((m) => m.id === id) || null;
  },

  /**
   * بازیابی نام فارسی استان از روی شناسه
   */
  getProvinceName(provinceId) {
    const province = this.getProvinceById(provinceId);
    return province ? province.name : '';
  },

  /**
   * بازیابی یک آیتم عمومی برای صفحه علاقه‌مندی‌ها
   */
  resolveContent(contentId, contentType) {
    switch (contentType) {
      case 'lesson': {
        const item = this.getLessonById(contentId);
        return item ? { ...item, route: `lesson/${item.id}`, typeLabel: 'نهال آگاهی' } : null; } case 'story': { const item = this.getStoryById(contentId); return item ? { ...item, route: `story/${item.id}`, typeLabel: 'روایت مستند' } : null;
      }
      case 'initiative': {
        const item = this.getInitiativeById(contentId);
        return item ? { ...item, route: `initiatives/${item.id}`, typeLabel: 'فردای روشن' } : null; } case 'media': { const item = this.getMediaById(contentId); return item ? { ...item, route: `media/${item.id}`, typeLabel: 'رسانه ریشه' } : null;
      }
      default:
        return null;
    }
  }
};