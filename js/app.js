import { DataService } from './dataService.js';
import { Store } from './store.js';
import { Router } from './router.js';
import { initOnboarding } from './pages/onboarding.js';
import { startSplash } from './splash.js';
import { startArt } from './art.js';
import { initLogin } from './login.js';

import { homePage } from './pages/home.js';
import { atlasPage } from './pages/atlas.js';
import { provincePage } from './pages/province.js';
import { learningPage } from './pages/learning.js';
import { lessonPage } from './pages/lesson.js';
import { storiesPage } from './pages/stories.js';
import { storyDetailPage } from './pages/storyDetail.js';
import { initiativesPage } from './pages/initiatives.js';
import { timelinePage } from './pages/timeline.js';
import { mediaPage } from './pages/media.js';
import { searchPage } from './pages/search.js';
import { favoritesPage } from './pages/favorites.js';
import { profilePage } from './pages/profile.js';
import { settingsPage } from './pages/settings.js';
import { danaPage } from './pages/dana.js';

async function bootstrap() {
  const viewContainer = document.getElementById('app-view');
  const splashScreen = document.getElementById('splash-screen');

  Store.applyPreferences();
  startArt(document.body);
  const endSplash = splashScreen ? startSplash(splashScreen) : null;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

  const minSplashDelay = new Promise((resolve) => setTimeout(resolve, 600));
  await Promise.all([DataService.loadAll(), minSplashDelay]);

  const routes = {
    home: homePage,
    atlas: atlasPage,
    province: provincePage,
    learning: learningPage,
    lesson: lessonPage,
    stories: storiesPage,
    story: storyDetailPage,
    initiatives: initiativesPage,
    timeline: timelinePage,
    media: mediaPage,
    search: searchPage,
    favorites: favoritesPage,
    profile: profilePage,
    settings: settingsPage,
    dana: danaPage
  };

  const router = new Router(routes, viewContainer);
  await router.resolve();

  if (endSplash) await endSplash();
  await initLogin();
  Store.updateStreak();
  Store.checkAndUnlockBadges();
  initOnboarding();
}

bootstrap().catch((err) => {
  console.error('خطای بحرانی در راه‌اندازی اپلیکیشن ریشه:', err);
  const splash = document.getElementById('splash-screen');
  if (splash) splash.classList.add('hidden');
  const view = document.getElementById('app-view');
  if (view) {
    view.innerHTML = `
      <div class="empty-state">
        <h3>خطا در بارگذاری اپلیکیشن</h3>
        <p>لطفاً کنسول مرورگر (F12) را بررسی کنید.</p>
      </div>
    `;
  }
});