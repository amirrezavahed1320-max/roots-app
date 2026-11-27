const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/**
 * تبدیل ارقام انگلیسی به ارقام فارسی برای نمایش تمیز در رابط کاربری
 */
export function toPersianDigits(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/**
 * تبدیل ارقام فارسی و عربی به انگلیسی برای مقایسه یکسان در جست‌وجو
 */
export function toEnglishDigits(value) {
  if (!value) return '';
  return String(value)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}

/**
 * نرمال‌سازی متن فارسی طبق بند ۱۴ سند:
 * - یکسان‌سازی ی / ي / ى
 * - یکسان‌سازی ک / ك
 * - یکسان‌سازی آ / أ / إ -> ا و ة -> ه
 * - حذف اعراب و کشیده
 * - تبدیل نیم‌فاصله و فاصله‌های تکراری به یک فاصله ساده
 */
export function normalizePersian(text) {
  if (!text) return '';
  return toEnglishDigits(String(text))
    .toLowerCase()
    .replace(/[يیى]/g, 'ی')
    .replace(/[كک]/g, 'ک')
    .replace(/[آأإ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ی')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // حذف اعراب و کشیده
    .replace(/[\u200C\u200B\u00A0]/g, ' ')       // تبدیل نیم‌فاصله به فاصله
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * بررسی وجود عبارت جست‌وجو در متن (با پشتیبانی کامل از نیم‌فاصله و بدون فاصله)
 */
export function matchesPersianQuery(sourceText, query) {
  const normQuery = normalizePersian(query);
  if (!normQuery) return true;

  const normSource = normalizePersian(sourceText);
  if (normSource.includes(normQuery)) return true;

  // تطبیق حتی در حالت چسبیده (مثلاً «مدرسه‌سازی» با «مدرسهسازی»)
  const compactSource = normSource.replace(/\s+/g, '');
  const compactQuery = normQuery.replace(/\s+/g, '');
  return compactSource.includes(compactQuery);
}

/**
 * فرمت‌دهی ثانیه به دقیقه:ثانیه فارسی برای پخش‌کننده صوتی
 */
export function formatTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return toPersianDigits(formatted);
}

/**
 * ایمن‌سازی متن پیش از قرار دادن در HTML
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}