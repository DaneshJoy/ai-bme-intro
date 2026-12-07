/* Shared course header + theme/language bootstrap for standalone labs.
   Loaded synchronously in <head>: applies the stored theme before first paint
   and redirects to the matching language copy, then injects the header. */
(() => {
  'use strict';
  const script = document.currentScript;
  const isEn = /\/en\/labs\//.test(location.pathname);
  const lang = isEn ? 'en' : 'fa';
  const L = lang === 'en'
    ? { lessons: 'Lessons', lang: 'Switch language', theme: 'Toggle theme', langLabel: 'FA' }
    : { lessons: 'جلسه‌ها', lang: 'تغییر زبان', theme: 'تغییر پوسته', langLabel: 'EN' };

  try {
    const want = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang');
    if (want === 'en' || want === 'fa') {
      if (want !== lang && location.protocol !== 'file:') {
        const fa = location.pathname.replace('/en/labs/', '/labs/');
        const en = fa.replace('/labs/', '/en/labs/');
        const url = new URL(location.href);
        url.pathname = want === 'en' ? en : fa;
        url.searchParams.delete('lang');
        location.replace(url.toString());
        return;
      }
      localStorage.setItem('lang', want);
    }
  } catch (e) { /* private mode */ }

  const root = document.documentElement;
  try {
    let theme = localStorage.getItem('theme');
    if (theme !== 'light' && theme !== 'dark') {
      theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  } catch (e) { /* private mode */ }

  const sun = '<svg class="lab-icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moon = '<svg class="lab-icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  function setTheme(next) {
    root.classList.toggle('dark', next === 'dark');
    root.dataset.theme = next;
    root.style.colorScheme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
    document.dispatchEvent(new CustomEvent('labthemechange', { detail: { theme: next } }));
  }

  function build() {
    const course = (script && script.dataset.course) || '/courses/ai-bme-intro/';
    const title = (script && script.dataset.title) || '';
    const pill = script && script.dataset.pill;
    const home = course + (lang === 'en' ? 'en/' : '');

    const header = document.createElement('header');
    header.className = 'lab-course-header';

    const brand = document.createElement('div');
    brand.className = 'lab-course-brand';
    const homeLink = document.createElement('a');
    homeLink.className = 'lab-course-title';
    homeLink.href = home;
    homeLink.textContent = title;
    const lessons = document.createElement('a');
    lessons.className = 'lab-course-link';
    lessons.href = home;
    lessons.textContent = L.lessons;
    brand.append(homeLink, lessons);

    const actions = document.createElement('div');
    actions.className = 'lab-course-actions';
    if (pill) {
      const badge = document.createElement('span');
      badge.className = 'lab-course-pill';
      const dot = document.createElement('i');
      badge.append(dot, document.createTextNode(' ' + pill));
      actions.appendChild(badge);
    }

    const langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.className = 'lab-lang-toggle';
    langBtn.textContent = L.langLabel;
    langBtn.setAttribute('aria-label', L.lang);
    langBtn.addEventListener('click', () => {
      const fa = location.pathname.replace('/en/labs/', '/labs/');
      const target = lang === 'en' ? fa : fa.replace('/labs/', '/en/labs/');
      try { localStorage.setItem('lang', lang === 'en' ? 'fa' : 'en'); } catch (e) { /* private mode */ }
      const url = new URL(location.href);
      url.pathname = target;
      url.searchParams.delete('lang');
      location.assign(url.toString());
    });

    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'lab-theme-toggle';
    themeBtn.innerHTML = sun + moon;
    themeBtn.setAttribute('aria-label', L.theme);
    themeBtn.addEventListener('click', () => setTheme(root.classList.contains('dark') ? 'light' : 'dark'));

    actions.append(langBtn, themeBtn);
    header.append(brand, actions);
    document.body.insertBefore(header, document.body.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
