/**
 * دانا — دستیار هوشمند ریشه
 * چت‌بات آفلاین با پاسخ‌های از‌پیش‌تعریف‌شده و سیستم ثبت تیکت
 */

import { Store } from './store.js';
import { DataService } from './dataService.js';
import { escapeHtml } from './utils/persian.js';

// =====================================================
//  پایگاه دانش دانا — جفت‌های سؤال/پاسخ
// =====================================================
const KB = [
  {
    keys: ['سلام', 'درود', 'خوبی', 'هستی', 'چطوری'],
    answer: 'سلام! من دانا هستم، دستیار هوشمند ریشه. آماده‌ام هر سؤالی درباره این اپلیکیشن داری جواب بدم 🌱'
  },
  {
    keys: ['ریشه', 'معرفی', 'چیست', 'چیه', 'برنامه', 'اپ', 'اپلیکیشن'],
    answer: '«ریشه» یک اپلیکیشن آموزشی، فرهنگی و تعاملی است که امید، مقاومت و همبستگی ایرانیان را روایت می‌کند. از نقشه سه‌بعدی ۳۱ استان تا درس‌های کوتاه و روایت‌های مستند — همه اینجا هستند.'
  },
  {
    keys: ['اطلس', 'نقشه', 'استان', 'ایران'],
    answer: 'بخش «اطلس امید ایران» شامل نقشه تعاملی تمام ۳۱ استان کشور است. روی هر استان بزنی می‌تونی اطلاعات، روایت‌ها و چهره‌های اثرگذار اون رو ببینی.'
  },
  {
    keys: ['نهال', 'آگاهی', 'درس', 'یادگیری', 'آموزش'],
    answer: 'بخش «نهال آگاهی» شامل درس‌های کوتاه آموزشی درباره تاریخ، فرهنگ و دستاوردهای ایران است. هر درس یک آزمونک کوتاه هم داره که پیشرفتت رو در پروفایلت نشون میده.'
  },
  {
    keys: ['روایت', 'داستان', 'مستند'],
    answer: 'بخش «روایت‌ها» شامل داستان‌های مستند از لحظات امید، مقاومت و همبستگی مردم ایران در سراسر کشور است. هر روایت منابع و مراجع دقیق داره.'
  },
  {
    keys: ['پروفایل', 'حساب', 'کاربری'],
    answer: 'در بخش «پروفایل» می‌تونی پیشرفت مطالعه‌ات، نتایج آزمونک‌ها، تاریخچه فعالیت و علاقه‌مندی‌هات رو ببینی. اطلاعات فقط روی دستگاه خودت ذخیره میشه.'
  },
  {
    keys: ['تنظیمات', 'تم', 'رنگ', 'ظاهر', 'فونت'],
    answer: 'از بخش «پروفایل» می‌تونی تم رنگی اپ رو عوض کنی. چهار تم زرد، صورتی، آبی و سبز در کنار تم‌های اصلی روشن و تیره موجودند.'
  },
  {
    keys: ['علاقه', 'ذخیره', 'بوک‌مارک', 'نشانک'],
    answer: 'با زدن آیکن ذخیره روی هر درس یا روایت، اون محتوا به بخش «علاقه‌مندی‌ها» اضافه میشه و هر وقت بخوای دسترسی داری.'
  },
  {
    keys: ['جست‌وجو', 'سرچ', 'پیدا کردن', 'جستجو'],
    answer: 'از آیکن ذره‌بین بالای صفحه می‌تونی در تمام محتوای اپ — از استان‌ها تا درس‌ها و روایت‌ها — جست‌وجو کنی.'
  },
  {
    keys: ['تیکت', 'مشکل', 'خطا', 'گزارش', 'باگ', 'پشتیبانی'],
    answer: 'برای گزارش مشکل می‌تونی یه تیکت ثبت کنی. دکمه «ثبت مشکل» رو در پایین همین چت بزن تا یه کد پیگیری اختصاصی بگیری.'
  },
  {
    keys: ['مدیا تکنیک', 'سازنده', 'تیم', 'سازندگان'],
    answer: 'ریشه ساخته‌ی گروه «مدیا تکنیک» است. اعضای تیم: امیررضا واحدی و امیرمحمد باقرزاده. این پروژه برای رویداد تولید محتوای دیجیتال ساخته شده.'
  },
  {
    keys: ['آفلاین', 'اینترنت', 'بدون اینترنت'],
    answer: 'بله! ریشه کاملاً آفلاین کار می‌کنه. تمام محتوا، نقشه و داده‌ها داخل اپ هستن و نیازی به اینترنت نداری.'
  },
  {
    keys: ['ممنون', 'مرسی', 'خداحافظ', 'بای'],
    answer: 'خوشحالم که تونستم کمک کنم! هر وقت سؤالی داشتی اینجام 🌿'
  }
];

function findAnswer(text) {
  const normalized = text.trim().toLowerCase();
  for (const item of KB) {
    if (item.keys.some((k) => normalized.includes(k))) {
      return item.answer;
    }
  }
  return 'سؤال جالبیه! این موضوع خارج از دانش فعلی من هست. اگه مشکلی داری می‌تونی یه تیکت ثبت کنی تا تیم ریشه بررسی کنه 🙏';
}

// =====================================================
//  تولید کد پیگیری تیکت
// =====================================================
function generateTicketId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = 'TKT-';
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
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
//  رندر باکس چت
// =====================================================
let danaOpen = false;
let chatHistory = []; // [{ from: 'dana'|'user', text }]

function buildChatBubble({ from, text }) {
  const cls = from === 'dana' ? 'dana-bubble dana-bubble--bot' : 'dana-bubble dana-bubble--user';
  return `<div class="${cls}">${escapeHtml(text)}</div>`;
}

function buildTicketForm() {
  return `
    <div class="dana-ticket-form" id="dana-ticket-form">
      <p class="dana-ticket-title">ثبت مشکل / درخواست پشتیبانی</p>
      <input id="dana-ticket-subject" class="dana-ticket-input" type="text" placeholder="موضوع مشکل..." maxlength="80" />
      <textarea id="dana-ticket-body" class="dana-ticket-textarea" placeholder="توضیح کامل مشکل را بنویسید..." maxlength="500" rows="3"></textarea>
      <div style="display:flex; gap:8px;">
        <button type="button" id="dana-ticket-submit" class="btn btn-primary btn-sm" style="flex:1;">ارسال تیکت</button>
        <button type="button" id="dana-ticket-cancel" class="btn btn-secondary btn-sm">انصراف</button>
      </div>
    </div>
  `;
}

function renderMessages(container) {
  const feed = container.querySelector('#dana-feed');
  if (!feed) return;
  feed.innerHTML = chatHistory.map(buildChatBubble).join('');
  feed.scrollTop = feed.scrollHeight;
}

export function initDana() {
  if (document.getElementById('dana-root')) return;

  // ریشه چت
  const root = document.createElement('div');
  root.id = 'dana-root';
  root.setAttribute('aria-label', 'دستیار هوشمند دانا');

  root.innerHTML = `
    <!-- دکمه شناور -->
    <button id="dana-fab" type="button" aria-label="باز کردن دستیار دانا" title="دانا — دستیار ریشه">
      <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="18" fill="url(#dana-grad)"/>
        <defs>
          <linearGradient id="dana-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stop-color="#31B8AD"/>
            <stop offset="1" stop-color="#D6A84F"/>
          </linearGradient>
        </defs>
        <path d="M10 13h16M10 18h10M10 23h13" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="27" cy="23" r="4" fill="#D6A84F"/>
        <path d="M25.5 23h3M27 21.5v3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
      </svg>
      <span class="dana-fab-label">دانا</span>
    </button>

    <!-- پنل چت -->
    <div id="dana-panel" class="dana-panel" aria-modal="true" role="dialog" aria-label="چت با دانا" hidden>
      <div class="dana-header">
        <div class="dana-header-info">
          <span class="dana-avatar">🌱</span>
          <div>
            <strong>دانا</strong>
            <span class="dana-status">دستیار هوشمند ریشه</span>
          </div>
        </div>
        <button type="button" id="dana-close" aria-label="بستن دانا">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <div class="dana-feed" id="dana-feed" role="log" aria-live="polite"></div>

      <div class="dana-quick-wrap" id="dana-quick-wrap">
        <button type="button" class="dana-quick" data-q="ریشه چیست؟">ریشه چیست؟</button>
        <button type="button" class="dana-quick" data-q="بخش‌های اپ">بخش‌های اپ</button>
        <button type="button" class="dana-quick" data-q="نقشه استان‌ها">نقشه استان‌ها</button>
        <button type="button" class="dana-quick" data-q="درس‌های نهال آگاهی">نهال آگاهی</button>
        <button type="button" class="dana-quick" data-q="تیم سازنده">تیم سازنده</button>
      </div>

      <div class="dana-compose">
        <input
          id="dana-input"
          type="text"
          placeholder="پیامت رو بنویس..."
          autocomplete="off"
          maxlength="200"
          aria-label="پیام به دانا"
        />
        <button type="button" id="dana-send" aria-label="ارسال">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
          </svg>
        </button>
      </div>

      <button type="button" id="dana-open-ticket" class="dana-ticket-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
          <path d="M15 5H9a2 2 0 0 0-2 2v12l3-2 2 2 2-2 3 2V7a2 2 0 0 0-2-2z"/>
        </svg>
        ثبت مشکل / تیکت پشتیبانی
      </button>
    </div>
  `;

  document.body.appendChild(root);

  // پیام خوش‌آمد
  chatHistory = [{
    from: 'dana',
    text: 'سلام! من دانا هستم 🌱 دستیار هوشمند اپلیکیشن ریشه. درباره هر بخشی از برنامه سؤال داری بپرس!'
  }];

  const panel = root.querySelector('#dana-panel');
  const fab   = root.querySelector('#dana-fab');
  const close = root.querySelector('#dana-close');
  const input = root.querySelector('#dana-input');
  const send  = root.querySelector('#dana-send');
  const feed  = root.querySelector('#dana-feed');
  const quickWrap = root.querySelector('#dana-quick-wrap');
  const ticketBtn = root.querySelector('#dana-open-ticket');

  renderMessages(root);

  const toggle = () => {
    danaOpen = !danaOpen;
    panel.hidden = !danaOpen;
    fab.classList.toggle('dana-fab--open', danaOpen);
    if (danaOpen) {
      input.focus();
      feed.scrollTop = feed.scrollHeight;
    }
  };

  fab.addEventListener('click', toggle);
  close.addEventListener('click', toggle);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    chatHistory.push({ from: 'user', text: trimmed });
    renderMessages(root);
    input.value = '';

    // تایپینگ ایندیکاتور
    const typingEl = document.createElement('div');
    typingEl.className = 'dana-bubble dana-bubble--bot dana-typing';
    typingEl.innerHTML = '<span></span><span></span><span></span>';
    feed.appendChild(typingEl);
    feed.scrollTop = feed.scrollHeight;

    setTimeout(() => {
      typingEl.remove();
      const reply = findAnswer(trimmed);
      chatHistory.push({ from: 'dana', text: reply });
      renderMessages(root);
    }, 650);
  };

  send.addEventListener('click', () => sendMessage(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage(input.value);
  });

  quickWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-q]');
    if (!btn) return;
    sendMessage(btn.dataset.q);
  });

  // ---- تیکت ----
  ticketBtn.addEventListener('click', () => {
    if (root.querySelector('#dana-ticket-form')) return;
    const formEl = document.createElement('div');
    formEl.innerHTML = buildTicketForm();
    const formNode = formEl.firstElementChild;
    panel.insertBefore(formNode, ticketBtn);

    panel.querySelector('#dana-ticket-cancel').addEventListener('click', () => {
      formNode.remove();
    });

    panel.querySelector('#dana-ticket-submit').addEventListener('click', () => {
      const subject = panel.querySelector('#dana-ticket-subject').value.trim();
      const body    = panel.querySelector('#dana-ticket-body').value.trim();
      if (!subject || !body) {
        panel.querySelector('#dana-ticket-subject').style.borderColor = 'var(--accent-danger)';
        return;
      }
      const ticket = saveTicket(subject, body);
      formNode.remove();
      chatHistory.push({
        from: 'dana',
        text: `✅ تیکت شما با موفقیت ثبت شد!\n\nکد پیگیری: ${ticket.id}\n\nاین کد را یادداشت کنید. تیم ریشه در اسرع وقت بررسی می‌کند.`
      });
      renderMessages(root);
    });
  });
}
