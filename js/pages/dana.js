/**
 * دانا — دستیار هوشمند ریشه (صفحه روتر)
 */

import { Store } from '../store.js';
import { escapeHtml } from '../utils/persian.js';

// =====================================================
//  پایگاه دانش
// =====================================================
const KB = [
  {
    keys: ['سلام', 'درود', 'خوبی', 'هستی', 'چطوری', 'hello', 'hi'],
    answer: 'سلام! خوشحالم که اینجایی 🌱 من دانا هستم، دستیار هوشمند ریشه. هر سؤالی درباره اپ داری بپرس!',
    link: null
  },
  {
    keys: ['ریشه چیست', 'ریشه چیه', 'معرفی', 'برنامه چیست', 'اپ چیه', 'اپلیکیشن'],
    answer: '«ریشه» یک اپلیکیشن آموزشی، فرهنگی و تعاملی است که امید، مقاومت و همبستگی ایرانیان را روایت می‌کند. از نقشه سه‌بعدی ۳۱ استان تا درس‌های کوتاه و روایت‌های مستند — همه اینجا هستند.',
    link: null
  },
  {
    keys: ['بخش', 'قسمت', 'صفحه', 'اپ چی داره', 'چی داره'],
    answer: 'ریشه ۵ بخش اصلی داره:\n🏠 خانه — خلاصه کلی\n🗺 اطلس ایران — نقشه ۳۱ استان\n🌱 نهال آگاهی — درس‌های کوتاه\n📖 روایت‌ها — داستان‌های مستند\n👤 پروفایل — پیشرفت و تنظیمات',
    link: null
  },
  {
    keys: ['اطلس', 'نقشه', 'استان', 'ایران', 'province'],
    answer: 'بخش «اطلس امید ایران» شامل نقشه تعاملی تمام ۳۱ استان کشور است. روی هر استان بزنی اطلاعات، روایت‌ها و چهره‌های اثرگذار اون رو می‌بینی.',
    link: { label: 'رفتن به اطلس', route: 'atlas' }
  },
  {
    keys: ['نهال', 'آگاهی', 'درس', 'یادگیری', 'آموزش', 'quiz', 'آزمون'],
    answer: 'بخش «نهال آگاهی» شامل درس‌های کوتاه درباره تاریخ، فرهنگ و دستاوردهای ایران است. هر درس یک آزمونک کوتاه هم داره که پیشرفتت رو در پروفایل نشون میده.',
    link: { label: 'رفتن به نهال آگاهی', route: 'learning' }
  },
  {
    keys: ['روایت', 'داستان', 'مستند', 'story'],
    answer: 'بخش «روایت‌ها» شامل داستان‌های مستند از لحظات امید، مقاومت و همبستگی مردم ایران در سراسر کشور است. هر روایت منابع و مراجع دقیق داره.',
    link: { label: 'رفتن به روایت‌ها', route: 'stories' }
  },
  {
    keys: ['پروفایل', 'حساب', 'کاربری', 'پیشرفت'],
    answer: 'در بخش «پروفایل» می‌تونی پیشرفت مطالعه، نتایج آزمونک‌ها، تاریخچه فعالیت و علاقه‌مندی‌هات رو ببینی. اطلاعات فقط روی دستگاه خودت ذخیره میشه.',
    link: { label: 'رفتن به پروفایل', route: 'profile' }
  },
  {
    keys: ['تم', 'رنگ', 'ظاهر', 'فونت', 'تنظیمات'],
    answer: 'از بخش «پروفایل» می‌تونی تم رنگی اپ رو عوض کنی — زرد طلایی، صورتی، آبی اقیانوسی یا سبز طبیعت. همچنین تم روشن/تیره از تنظیمات قابل تغییره.',
    link: { label: 'رفتن به پروفایل', route: 'profile' }
  },
  {
    keys: ['علاقه', 'ذخیره', 'بوک‌مارک', 'نشانک', 'favorites'],
    answer: 'با زدن آیکن ذخیره روی هر درس یا روایت، اون محتوا به بخش «علاقه‌مندی‌ها» اضافه میشه. از آیکن نشانک در هدر می‌تونی همیشه بهشون دسترسی داشته باشی.',
    link: { label: 'رفتن به علاقه‌مندی‌ها', route: 'favorites' }
  },
  {
    keys: ['جست‌وجو', 'سرچ', 'پیدا', 'جستجو', 'search'],
    answer: 'از آیکن ذره‌بین بالای صفحه می‌تونی در تمام محتوای اپ — از استان‌ها تا درس‌ها و روایت‌ها — جست‌وجو کنی.',
    link: { label: 'رفتن به جست‌وجو', route: 'search' }
  },
  {
    keys: ['تیکت', 'مشکل', 'خطا', 'گزارش', 'باگ', 'پشتیبانی'],
    answer: 'برای گزارش مشکل می‌تونی یه تیکت ثبت کنی. دکمه «ثبت تیکت» رو در پایین صفحه بزن تا یه کد پیگیری اختصاصی بگیری.',
    link: null
  },
  {
    keys: ['مدیا تکنیک', 'سازنده', 'تیم', 'سازندگان', 'who'],
    answer: 'ریشه ساخته‌ی گروه «مدیا تکنیک» است.\n👨‍💻 امیررضا واحدی\n👨‍💻 امیرمحمد باقرزاده\nاین پروژه برای رویداد تولید محتوای دیجیتال ساخته شده.',
    link: null
  },
  {
    keys: ['آفلاین', 'اینترنت', 'بدون اینترنت', 'offline'],
    answer: 'بله! ریشه کاملاً آفلاین کار می‌کنه. تمام محتوا، نقشه و داده‌ها داخل اپ هستن و نیازی به اینترنت نداری.',
    link: null
  },
  {
    keys: ['ممنون', 'مرسی', 'خداحافظ', 'بای', 'thanks'],
    answer: 'خوشحالم که تونستم کمک کنم! هر وقت سؤالی داشتی اینجام 🌿',
    link: null
  }
];

function findAnswer(text) {
  const normalized = text.trim().toLowerCase();
  for (const item of KB) {
    if (item.keys.some((k) => normalized.includes(k))) {
      return item;
    }
  }
  return {
    answer: 'سؤال جالبیه! این موضوع خارج از دانش فعلی من هست. اگه مشکلی داری می‌تونی یه تیکت ثبت کنی تا تیم ریشه بررسی کنه 🙏',
    link: null
  };
}

// =====================================================
//  تیکت
// =====================================================
function generateTicketId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = 'TKT-';
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function saveTicket(subject, body) {
  const ticket = {
    id: generateTicketId(),
    subject,
    body,
    createdAt: new Date().toISOString(),
    status: 'open'
  };
  Store.update((s) => {
    if (!Array.isArray(s.tickets)) s.tickets = [];
    s.tickets.unshift(ticket);
    return s;
  });
  return ticket;
}

// =====================================================
//  حالت چت (state ماژول)
// =====================================================
let chatHistory = [];
let ticketFormVisible = false;

function initChatHistory() {
  if (chatHistory.length === 0) {
    chatHistory = [{
      from: 'dana',
      text: 'سلام! من دانا هستم 🌱 دستیار هوشمند اپلیکیشن ریشه.\nدرباره هر بخشی از برنامه سؤال داری بپرس، یا از سؤال‌های سریع زیر استفاده کن.',
      link: null
    }];
  }
}

function buildBubble({ from, text, link }, navigate) {
  const isBot = from === 'dana';
  const cls = isBot ? 'dana-bubble dana-bubble--bot' : 'dana-bubble dana-bubble--user';
  const safeText = escapeHtml(text);
  const linkHtml = (isBot && link)
    ? `<button type="button" class="dana-link-btn" data-route="${escapeHtml(link.route)}">${escapeHtml(link.label)} ←</button>`
    : '';
  return `<div class="${cls}">${safeText}${linkHtml}</div>`;
}

function renderFeed(feed, navigate) {
  feed.innerHTML = chatHistory.map((m) => buildBubble(m, navigate)).join('');
  feed.scrollTop = feed.scrollHeight;
}

// =====================================================
//  صفحه روتر
// =====================================================
export const danaPage = {
  title: 'دانا',
  subtitle: 'دستیار هوشمند ریشه',
  parentTab: 'dana',

  render() {
    initChatHistory();
    const state = Store.load();
    const tickets = Array.isArray(state.tickets) ? state.tickets : [];

    // تیکت‌های قبلی برای نمایش در فید
    const ticketHistoryHtml = tickets.length > 0 ? `
      <div class="dana-history-title">— تیکت‌های قبلی —</div>
      ${tickets.slice(0, 5).map((t) => `
        <div class="dana-ticket-card">
          <div class="dana-ticket-card-top">
            <span class="badge badge-neutral" style="font-size:.68rem;">باز</span>
            <code class="dana-ticket-code">${escapeHtml(t.id)}</code>
          </div>
          <p class="dana-ticket-subject-text">${escapeHtml(t.subject)}</p>
        </div>
      `).join('')}
    ` : '';

    return `
      <div class="dana-page">

        <!-- هدر ثابت -->
        <div class="dana-page-header">
          <span class="dana-page-avatar">🌱</span>
          <div>
            <h1 class="dana-page-name">دانا</h1>
            <span class="dana-page-role">دستیار هوشمند ریشه</span>
          </div>
        </div>

        <!-- فید scrollable -->
        <div class="dana-page-feed" id="dana-page-feed" role="log" aria-live="polite">
          ${ticketHistoryHtml}
        </div>

        <!-- سؤال‌های سریع -->
        <div class="dana-quick-wrap--page" id="dana-quick-wrap">
          <button type="button" class="dana-quick" data-q="ریشه چیست">ریشه چیست؟</button>
          <button type="button" class="dana-quick" data-q="بخش‌های اپ چی داره">بخش‌های اپ</button>
          <button type="button" class="dana-quick" data-q="نقشه استان">نقشه استان‌ها</button>
          <button type="button" class="dana-quick" data-q="درس یادگیری">نهال آگاهی</button>
          <button type="button" class="dana-quick" data-q="تیم سازنده">تیم سازنده</button>
          <button type="button" class="dana-quick" data-q="آفلاین">آفلاین؟</button>
        </div>

        <!-- نوار تایپ ثابت -->
        <div class="dana-compose dana-compose--page">
          <input
            id="dana-page-input"
            type="text"
            placeholder="پیامت رو بنویس..."
            autocomplete="off"
            maxlength="200"
            aria-label="پیام به دانا"
          />
          <button type="button" id="dana-page-send" aria-label="ارسال">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
            </svg>
          </button>
        </div>

        <!-- تیکت ثابت پایین -->
        <div class="dana-ticket-section" id="dana-ticket-section">
          <button type="button" id="dana-toggle-ticket" class="dana-ticket-toggle-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
              <path d="M15 5H9a2 2 0 0 0-2 2v12l3-2 2 2 2-2 3 2V7a2 2 0 0 0-2-2z"/>
            </svg>
            ثبت تیکت پشتیبانی
            <svg id="dana-ticket-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" width="14" height="14" style="margin-right:auto; transition:transform .2s;">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>

          <div id="dana-ticket-form-wrap" class="dana-ticket-form-wrap" style="display:none;">
            <input id="dana-ticket-subject" class="dana-ticket-input" type="text" placeholder="موضوع مشکل..." maxlength="80" />
            <textarea id="dana-ticket-body" class="dana-ticket-textarea" placeholder="توضیح کامل مشکل را بنویسید..." maxlength="500" rows="3"></textarea>
            <button type="button" id="dana-ticket-submit" class="btn btn-primary btn-block">ارسال تیکت</button>
          </div>
        </div>

      </div>
    `;
  },

  mount(container, { navigate, showToast }) {
    // chat-mode روی app-view برای حذف padding و overflow
    const appView = document.getElementById('app-view');
    if (appView) appView.classList.add('chat-mode');

    const feed    = container.querySelector('#dana-page-feed');
    const input   = container.querySelector('#dana-page-input');
    const sendBtn = container.querySelector('#dana-page-send');
    const quickWrap = container.querySelector('#dana-quick-wrap');
    const ticketToggle = container.querySelector('#dana-toggle-ticket');
    const ticketFormWrap = container.querySelector('#dana-ticket-form-wrap');
    const ticketChevron = container.querySelector('#dana-ticket-chevron');

    // رندر اولیه چت
    renderFeed(feed, navigate);

    // کلیک روی لینک‌های داخل پیام‌ها
    feed.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-route]');
      if (btn) navigate(btn.dataset.route);
    });

    // ارسال پیام
    const sendMessage = (text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      chatHistory.push({ from: 'user', text: trimmed, link: null });
      renderFeed(feed, navigate);
      input.value = '';

      // تایپینگ
      const typingEl = document.createElement('div');
      typingEl.className = 'dana-bubble dana-bubble--bot dana-typing';
      typingEl.innerHTML = '<span></span><span></span><span></span>';
      feed.appendChild(typingEl);
      feed.scrollTop = feed.scrollHeight;

      setTimeout(() => {
        typingEl.remove();
        const result = findAnswer(trimmed);
        chatHistory.push({ from: 'dana', text: result.answer, link: result.link });
        renderFeed(feed, navigate);
      }, 600);
    };

    sendBtn.addEventListener('click', () => sendMessage(input.value));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(input.value); });

    quickWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-q]');
      if (btn) sendMessage(btn.dataset.q);
    });

    // باز/بسته کردن فرم تیکت
    ticketToggle.addEventListener('click', () => {
      ticketFormVisible = !ticketFormVisible;
      ticketFormWrap.style.display = ticketFormVisible ? 'flex' : 'none';
      ticketChevron.style.transform = ticketFormVisible ? 'rotate(180deg)' : 'rotate(0deg)';
    });

    // ارسال تیکت
    const submitBtn = container.querySelector('#dana-ticket-submit');
    submitBtn.addEventListener('click', () => {
      const subject = container.querySelector('#dana-ticket-subject').value.trim();
      const body    = container.querySelector('#dana-ticket-body').value.trim();

      if (!subject) {
        container.querySelector('#dana-ticket-subject').style.borderColor = 'var(--accent-danger)';
        showToast('لطفاً موضوع تیکت را وارد کنید');
        return;
      }
      if (!body) {
        container.querySelector('#dana-ticket-body').style.borderColor = 'var(--accent-danger)';
        showToast('لطفاً توضیحات مشکل را بنویسید');
        return;
      }

      const ticket = saveTicket(subject, body);

      // بستن فرم
      ticketFormVisible = false;
      ticketFormWrap.style.display = 'none';
      ticketChevron.style.transform = 'rotate(0deg)';
      container.querySelector('#dana-ticket-subject').value = '';
      container.querySelector('#dana-ticket-body').value = '';

      // نمایش کارت کد پیگیری در چت
      chatHistory.push({
        from: 'dana',
        text: `✅ تیکت شما ثبت شد!\n\n📋 کد پیگیری:\n${ticket.id}\n\nاین کد را یادداشت کنید. تیم ریشه در اسرع وقت پیگیری می‌کند.`,
        link: null,
        ticketId: ticket.id
      });
      renderFeed(feed, navigate);

      // کارت کد پیگیری برجسته
      const codeCard = document.createElement('div');
      codeCard.className = 'dana-ticket-result-card';
      codeCard.innerHTML = `
        <p class="dana-ticket-result-label">کد پیگیری شما</p>
        <code class="dana-ticket-result-code" id="ticket-result-code-${ticket.id}">${escapeHtml(ticket.id)}</code>
        <button type="button" class="dana-copy-btn" data-copy="${escapeHtml(ticket.id)}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="15" height="15">
            <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          کپی کد
        </button>
      `;
      feed.appendChild(codeCard);
      feed.scrollTop = feed.scrollHeight;

      codeCard.querySelector('.dana-copy-btn').addEventListener('click', () => {
        navigator.clipboard?.writeText(ticket.id).catch(() => {});
        showToast(`کد ${ticket.id} کپی شد`);
      });

      // ری‌رندر تیکت‌های قبلی در فید (نیازی نیست چون در فید اضافه شدن)
    });

    // cleanup — حذف chat-mode موقع رفتن به صفحه دیگه
    return () => {
      if (appView) appView.classList.remove('chat-mode');
    };
  }
};
