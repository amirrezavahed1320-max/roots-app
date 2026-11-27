import { DataService } from '../dataService.js';
import { Store } from '../store.js';
import { escapeHtml, toPersianDigits } from '../utils/persian.js';

function bookmarkIcon(saved) {
  return saved
    ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.2L5 21V5a1 1 0 0 1 1-1z"/></svg>`;
}

export const lessonPage = {
  title: 'درس آموزشی',
  subtitle: 'نهال آگاهی',
  parentTab: 'learning',

  render({ param, setHeader }) {
    const lesson = DataService.getLessonById(param);
    if (!lesson) {
      return `
        <div class="empty-state">
          <h3>درس مورد نظر یافت نشد</h3>
          <p>ممکن است شناسه این درس تغییر کرده باشد.</p>
          <button class="btn btn-primary btn-sm" style="margin-top:14px;" data-route="learning" type="button">
            بازگشت به نهال آگاهی
          </button>
        </div>
      `;
    }

    setHeader('نهال آگاهی', lesson.category);

    const prog = Store.getLessonProgress(lesson.id);
    const saved = Store.isFavorite(lesson.id, 'lesson');
    const initialPercent = prog.isCompleted ? 100 : Math.max(15, prog.lastReadPosition || 15);
    const { hook, content = [], realExample, takeaways = [] } = lesson.sections || {};

    return `
      <div class="page-stack">

        <!-- نوار وضعیت مطالعه و ذخیره -->
        <section class="card stack-sm" style="padding:13px 14px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="badge badge-teal">${escapeHtml(lesson.category)}</span>
              <span class="badge badge-neutral">${toPersianDigits(lesson.duration)} دقیقه</span>
              <span id="lesson-done-badge" class="badge badge-gold" style="${prog.isCompleted ? '' : 'display:none;'}">تکمیل‌شده</span>
            </div>
            <button
              type="button"
              id="lesson-fav-btn"
              class="fav-btn ${saved ? 'saved' : ''}"
              aria-label="ذخیره درس در علاقه‌مندی‌ها"
              style="position:static;"
            >
              ${bookmarkIcon(saved)}
            </button>
          </div>

          <div class="progress-track">
            <div id="lesson-progress-fill" class="progress-fill" style="width:${initialPercent}%;"></div>
          </div>
          <span id="lesson-progress-text" style="font-size:0.74rem; color:var(--text-secondary);">
            پیشرفت مطالعه این درس: ${toPersianDigits(initialPercent)}٪
          </span>
        </section>

        <!-- عنوان و تصویر درس -->
        <section class="article-hero">
          <img src="${escapeHtml(lesson.image)}" alt="${escapeHtml(lesson.title)}" />
          <div style="padding:16px; background:var(--bg-card);">
            <h1 style="font-size:1.25rem; font-weight:800; line-height:1.5; margin-bottom:6px;">
              ${escapeHtml(lesson.title)}
            </h1>
            <p style="font-size:0.88rem; color:var(--text-secondary);">
              ${escapeHtml(lesson.description)}
            </p>
          </div>
        </section>

        <!-- بخش ۱: شروع جذاب -->
        ${hook ? `
          <section class="stack-sm">
            <span class="badge badge-gold" style="align-self:flex-start;">۱. تأمل آغازین</span>
            <div class="lesson-hook">${escapeHtml(hook)}</div>
          </section>
        ` : ''}

        <!-- بخش ۲: آموزش کوتاه -->
        ${content.length ? `
          <section class="stack-sm">
            <span class="badge badge-teal" style="align-self:flex-start;">۲. آموزش کوتاه</span>
            <div class="stack-sm">
              ${content.map((block) => `
                <div class="card">
                  <h2 style="font-size:0.98rem; font-weight:800; color:var(--accent-teal); margin-bottom:6px;">
                    ${escapeHtml(block.heading)}
                  </h2>
                  <p style="font-size:0.92rem; color:var(--text-primary); line-height:1.9;">
                    ${escapeHtml(block.text)}
                  </p>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- بخش ۳: مثال واقعی و مستند -->
        ${realExample ? `
          <section class="stack-sm">
            <span class="badge badge-teal" style="align-self:flex-start;">۳. مثال واقعی</span>
            <div class="lesson-example">
              <h2 style="font-size:0.98rem; font-weight:800; margin-bottom:6px;">
                ${escapeHtml(realExample.title)}
              </h2>
              <p style="font-size:0.9rem; color:var(--text-primary); line-height:1.9; margin-bottom:8px;">
                ${escapeHtml(realExample.text)}
              </p>
              <p style="font-size:0.75rem; color:var(--text-muted);">
                منبع: ${escapeHtml(realExample.source)}
              </p>
            </div>
          </section>
        ` : ''}

        <!-- بخش ۴: جمع‌بندی (۳ نکته کلیدی) -->
        ${takeaways.length ? `
          <section class="stack-sm">
            <span class="badge badge-gold" style="align-self:flex-start;">۴. جمع‌بندی و نکات کلیدی</span>
            <div class="stack-sm">
              ${takeaways.map((tip, idx) => `
                <div class="takeaway-item">
                  <span class="takeaway-num">${toPersianDigits(idx + 1)}</span>
                  <span>${escapeHtml(tip)}</span>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <!-- دکمه ثبت تکمیل مطالعه + منبع درس -->
        <section class="stack-sm">
          <button type="button" id="lesson-complete-btn" class="btn ${prog.isCompleted ? 'btn-secondary' : 'btn-gold'} btn-block">
            ${prog.isCompleted ? 'این درس تکمیل شده است (تغییر وضعیت)' : 'علامت‌گذاری درس به‌عنوان تکمیل‌شده'}
          </button>

          ${lesson.source ? `
            <div class="source-box">
              <strong>منبع محتوای آموزشی</strong>
              <span>${escapeHtml(lesson.source)}</span>
            </div>
          ` : ''}
        </section>

        <!-- بخش ۵: سنجش یادگیری (آزمونک) -->
        <section class="stack-sm" id="lesson-quiz-section">
          <div class="section-head" style="margin-bottom:0;">
            <div>
              <span class="badge badge-teal" style="margin-bottom:6px;">۵. سنجش یادگیری</span>
              <h2 class="section-title">آزمونک مرور مفاهیم</h2>
              <p class="section-sub">پاسخ به پرسش‌ها صرفاً برای سنجش یادگیری است، نه امتیازدهی بازی‌گونه.</p>
            </div>
          </div>

          <div id="lesson-quiz-root"></div>
        </section>

      </div>
    `;
  },

  mount(container, { param, navigate, showToast }) {
    const lesson = DataService.getLessonById(param);
    if (!lesson) return;

    // ثبت در تاریخچه مطالعه و حداقل موقعیت خواندن
    Store.recordHistory({
      contentId: lesson.id,
      contentType: 'lesson',
      title: lesson.title,
      route: `lesson/${lesson.id}`
    });

    const prevProg = Store.getLessonProgress(lesson.id);
    if (!prevProg.isCompleted && (prevProg.lastReadPosition || 0) < 15) {
      Store.updateLessonProgress(lesson.id, { lastReadPosition: 15 });
    }

    const progressFill = container.querySelector('#lesson-progress-fill');
    const progressText = container.querySelector('#lesson-progress-text');
    const doneBadge = container.querySelector('#lesson-done-badge');
    const completeBtn = container.querySelector('#lesson-complete-btn');
    const favBtn = container.querySelector('#lesson-fav-btn');
    const quizRoot = container.querySelector('#lesson-quiz-root');

    const syncProgressUI = () => {
      const current = Store.getLessonProgress(lesson.id);
      const pct = current.isCompleted ? 100 : Math.max(15, current.lastReadPosition || 15);
      progressFill.style.width = `${pct}%`;
      progressText.textContent = `پیشرفت مطالعه این درس: ${toPersianDigits(pct)}٪`;
      doneBadge.style.display = current.isCompleted ? 'inline-flex' : 'none';
      completeBtn.textContent = current.isCompleted
        ? 'این درس تکمیل شده است (تغییر وضعیت)'
        : 'علامت‌گذاری درس به‌عنوان تکمیل‌شده';
      completeBtn.className = `btn ${current.isCompleted ? 'btn-secondary' : 'btn-gold'} btn-block`;
    };

    // ذخیره خودکار میزان اسکرول مطالعه
    const appView = document.getElementById('app-view');
    const onScroll = () => {
      const current = Store.getLessonProgress(lesson.id);
      if (current.isCompleted) return;

      const scrollable = appView.scrollHeight - appView.clientHeight;
      if (scrollable <= 0) return;

      const ratio = Math.min(95, Math.max(15, Math.round((appView.scrollTop / scrollable) * 100)));
      if (ratio > (current.lastReadPosition || 0)) {
        Store.updateLessonProgress(lesson.id, { lastReadPosition: ratio });
        progressFill.style.width = `${ratio}%`;
        progressText.textContent = `پیشرفت مطالعه این درس: ${toPersianDigits(ratio)}٪`;
      }
    };
    appView?.addEventListener('scroll', onScroll, { passive: true });

    // دکمه علاقه‌مندی
    favBtn.addEventListener('click', () => {
      const added = Store.toggleFavorite(lesson.id, 'lesson');
      favBtn.classList.toggle('saved', added);
      favBtn.innerHTML = bookmarkIcon(added);
      showToast(added ? 'درس در علاقه‌مندی‌ها ذخیره شد' : 'درس از علاقه‌مندی‌ها حذف شد');
    });

    // دکمه تکمیل دستی درس
    completeBtn.addEventListener('click', () => {
      const current = Store.getLessonProgress(lesson.id);
      const nextDone = !current.isCompleted;
      Store.updateLessonProgress(lesson.id, {
        isCompleted: nextDone,
        lastReadPosition: nextDone ? 100 : Math.min(85, current.lastReadPosition || 50)
      });
      syncProgressUI();
      showToast(nextDone ? 'درس به‌عنوان تکمیل‌شده ثبت شد' : 'وضعیت تکمیل درس برداشته شد');
    });

    // =========================================================
    // موتور آزمونک چهارگزینه‌ای (بخش ۵ درس و بند ۱۱ سند)
    // =========================================================
    const questions = Array.isArray(lesson.questions) ? lesson.questions : [];
    const allLessons = DataService.getLessons();
    const currentLessonIdx = allLessons.findIndex((l) => l.id === lesson.id);
    const nextLesson = currentLessonIdx >= 0 ? allLessons[currentLessonIdx + 1] : null;

    let qIndex = 0;
    let correctCount = 0;
    let answered = false;

    const renderQuizResult = () => {
      Store.saveQuizResult(lesson.id, correctCount, questions.length);
      syncProgressUI();

      const percent = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
      const feedbackText =
        percent === 100
          ? 'عالی! تمام مفاهیم کلیدی این درس را به‌درستی درک کردید.'
          : percent >= 60
            ? 'خوب بود! بخش اصلی مفاهیم را فرا گرفتید؛ برای تسلط بیشتر می‌توانید نکات جمع‌بندی را دوباره مرور کنید.'
            : 'پیشنهاد می‌کنیم یک بار دیگر بخش آموزش و مثال واقعی این درس را مرور کرده و آزمونک را تکرار کنید.';

      quizRoot.innerHTML = `
        <div class="quiz-box stack-md">
          <div style="text-align:center; padding:8px 0;">
            <span class="badge badge-gold" style="margin-bottom:8px;">نتیجه سنجش یادگیری</span>
            <h3 style="font-size:1.45rem; font-weight:800; color:var(--accent-teal);">
              ${toPersianDigits(correctCount)} پاسخ صحیح از ${toPersianDigits(questions.length)}
            </h3>
            <p style="font-size:0.84rem; color:var(--text-secondary); margin-top:4px;">
              تسلط ثبت‌شده: ${toPersianDigits(percent)}٪
            </p>
          </div>

          <div class="progress-track">
            <div class="progress-fill" style="width:${percent}%;"></div>
          </div>

          <p style="font-size:0.88rem; color:var(--text-primary); line-height:1.8;">
            ${feedbackText}
          </p>

          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" id="quiz-retry-btn" class="btn btn-secondary" style="flex:1;">
              تکرار آزمون
            </button>
            ${
              nextLesson
                ? `<button type="button" id="quiz-next-lesson-btn" class="btn btn-primary" style="flex:1;">درس بعدی</button>`
                : `<button type="button" class="btn btn-primary" data-route="learning" style="flex:1;">فهرست درس‌ها</button>`
            }
          </div>
        </div>
      `;

      quizRoot.querySelector('#quiz-retry-btn').addEventListener('click', () => {
        qIndex = 0;
        correctCount = 0;
        answered = false;
        renderQuestion();
      });

      const nextLessonBtn = quizRoot.querySelector('#quiz-next-lesson-btn');
      if (nextLessonBtn && nextLesson) {
        nextLessonBtn.addEventListener('click', () => navigate(`lesson/${nextLesson.id}`));
      }
    };

    const renderQuestion = () => {
      if (!questions.length) {
        quizRoot.innerHTML = `<div class="card"><p style="font-size:0.86rem; color:var(--text-secondary);">برای این درس پرسشی ثبت نشده است.</p></div>`;
        return;
      }

      const q = questions[qIndex];
      const savedQuiz = Store.getLessonProgress(lesson.id).quizResult;
      answered = false;

      quizRoot.innerHTML = `
        <div class="quiz-box">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <span class="badge badge-neutral">پرسش ${toPersianDigits(qIndex + 1)} از ${toPersianDigits(questions.length)}</span>
            ${
              savedQuiz && qIndex === 0
                ? `<span style="font-size:0.74rem; color:var(--accent-gold);">آخرین نتیجه: ${toPersianDigits(savedQuiz.correctCount)} از ${toPersianDigits(savedQuiz.totalCount)}</span>`
                : ''
            }
          </div>

          <p class="quiz-question">${escapeHtml(q.question)}</p>

          <div class="quiz-options" id="quiz-options-list">
            ${q.options
              .map(
                (opt, idx) => `
              <button type="button" class="quiz-option" data-option-idx="${idx}">
                ${toPersianDigits(idx + 1)}. ${escapeHtml(opt)}
              </button>
            `
              )
              .join('')}
          </div>

          <div id="quiz-feedback-area" style="display:none;"></div>
        </div>
      `;

      const optionsWrap = quizRoot.querySelector('#quiz-options-list');
      const feedbackArea = quizRoot.querySelector('#quiz-feedback-area');

      optionsWrap.addEventListener('click', (e) => {
        if (answered) return;
        const optBtn = e.target.closest('[data-option-idx]');
        if (!optBtn) return;

        answered = true;
        const chosenIdx = Number(optBtn.dataset.optionIdx);
        const isCorrect = chosenIdx === q.correctAnswerIndex;
        if (isCorrect) correctCount += 1;

        optionsWrap.querySelectorAll('.quiz-option').forEach((btn, idx) => {
          btn.disabled = true;
          if (idx === q.correctAnswerIndex) {
            btn.classList.add('correct');
          } else if (idx === chosenIdx && !isCorrect) {
            btn.classList.add('wrong');
          }
        });

        const isLast = qIndex === questions.length - 1;
        feedbackArea.style.display = 'block';
        feedbackArea.innerHTML = `
          <div class="quiz-explanation">
            <strong style="display:block; margin-bottom:4px; color:${isCorrect ? 'var(--accent-teal)' : 'var(--accent-warning)'};">
              ${isCorrect ? 'پاسخ شما درست بود' : 'پاسخ صحیح مشخص شد'}
            </strong>
            <p>${escapeHtml(q.explanation)}</p>
          </div>
          <button type="button" id="quiz-next-btn" class="btn btn-primary btn-block" style="margin-top:12px;">
            ${isLast ? 'مشاهده نتیجه آزمونک' : 'پرسش بعدی'}
          </button>
        `;

        feedbackArea.querySelector('#quiz-next-btn').addEventListener('click', () => {
          if (isLast) {
            renderQuizResult();
          } else {
            qIndex += 1;
            renderQuestion();
          }
        });
      });
    };

    renderQuestion();

    return () => {
      appView?.removeEventListener('scroll', onScroll);
    };
  }
};