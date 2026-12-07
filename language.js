(() => {
  'use strict';

  const storageKey = 'youpu.siteLanguage';
  const currentLanguage = document.documentElement.lang;
  const page = new URL(location.href);
  const manualLanguage = page.searchParams.get('lang');
  const isSupported = (language) => language === 'zh-Hant' || language === 'zh-Hans';

  function readPreference() {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  }

  function savePreference(language) {
    try { localStorage.setItem(storageKey, language); } catch { /* Storage may be blocked. */ }
  }

  function browserPreference() {
    for (const language of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      if (!/^zh(?:-|$)/i.test(language)) continue;
      const subtags = language.toLowerCase().split('-');
      if (subtags.includes('hant')) return 'zh-Hant';
      if (subtags.includes('hans')) return 'zh-Hans';
      return subtags.some((tag) => ['tw', 'hk', 'mo'].includes(tag)) ? 'zh-Hant' : 'zh-Hans';
    }
    return 'zh-Hans';
  }

  function counterpart() {
    const filename = page.pathname.split('/').pop() || 'index.html';
    const directory = currentLanguage === 'zh-Hant' ? 'zh-hans/' : '../';
    const target = new URL(directory + filename, page);
    target.search = page.search;
    target.hash = page.hash;
    return target;
  }

  if (isSupported(manualLanguage)) {
    savePreference(manualLanguage);
    if (manualLanguage !== currentLanguage) location.replace(counterpart());
    // The explicit language in the URL also works when storage is unavailable.
  } else {
    const saved = readPreference();
    const preferred = isSupported(saved) ? saved : browserPreference();
    if (preferred !== currentLanguage) location.replace(counterpart());
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.language-switch')?.addEventListener('click', (event) => {
      const link = event.target.closest('a[data-language]');
      if (!link) return;
      const target = new URL(link.href);
      const current = new URL(location.href);
      target.search = current.search;
      target.searchParams.set('lang', link.dataset.language);
      target.hash = current.hash;
      link.href = target.href;
    });
  });
})();
