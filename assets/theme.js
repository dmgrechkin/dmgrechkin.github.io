(() => {
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'theme';

  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === 'light' || stored === 'dark') root.dataset.theme = stored;
  } catch {
    // The theme still works for the current page if storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme');
    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
    const sync = () => button.setAttribute('aria-pressed', String(isDark()));

    button.addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      sync();
      try {
        localStorage.setItem(storageKey, root.dataset.theme);
      } catch {
        // Keep the theme active for the current page.
      }
    });
    systemTheme.addEventListener('change', sync);
    sync();
    button.hidden = false;
  });
})();
