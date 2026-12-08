/* ==========================================================================
   Reusable Theme Controller (System Auto + Manual Light / Dark Override)
   Load synchronously in <head> to prevent theme flash on initial paint.
   ========================================================================== */
(function () {
  const STORAGE_KEY = 'frontend-course-theme';
  const MODES = ['auto', 'light', 'dark'];
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return MODES.includes(saved) ? saved : 'auto';
    } catch (_) {
      return 'auto';
    }
  }

  function saveMode(mode) {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (_) {
      // Ignore storage failures (e.g., restricted file:// contexts)
    }
  }

  function applyTheme(mode) {
    const root = document.documentElement;
    if (mode === 'light' || mode === 'dark') {
      root.setAttribute('data-theme', mode);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  function getLabel(mode) {
    if (mode === 'light') return '☀ 白天';
    if (mode === 'dark') return '☾ 夜间';
    return mediaQuery.matches ? '◐ 跟随系统（夜）' : '◐ 跟随系统（昼）';
  }

  // Apply immediately before first paint
  let currentMode = getSavedMode();
  applyTheme(currentMode);

  function mountToggle() {
    const navLinks = document.querySelector('.course-nav .nav-links');
    if (!navLinks || navLinks.querySelector('.theme-toggle')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-toggle no-print';
    btn.setAttribute('aria-label', '切换主题模式（跟随系统 / 白天 / 夜间）');
    btn.title = '点击切换：跟随系统 → 白天 → 夜间';

    function updateButton() {
      btn.textContent = getLabel(currentMode);
    }

    btn.addEventListener('click', () => {
      const nextIndex = (MODES.indexOf(currentMode) + 1) % MODES.length;
      currentMode = MODES[nextIndex];
      saveMode(currentMode);
      applyTheme(currentMode);
      updateButton();
    });

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', () => {
        if (currentMode === 'auto') {
          applyTheme('auto');
          updateButton();
        }
      });
    }

    updateButton();
    navLinks.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountToggle);
  } else {
    mountToggle();
  }
})();
