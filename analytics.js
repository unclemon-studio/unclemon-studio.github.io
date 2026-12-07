(() => {
  'use strict';

  // Use tracking IDs assigned to this site. An empty ID disables that route.
  const gtmId = 'GTM-WJ36SNXW';
  const baiduId = 'a2f0edaab2c0a4d0c62959010692a401';
  const gtmEnabled = /^GTM-[A-Z0-9]+$/.test(gtmId);
  const baiduEnabled = /^[a-f0-9]{32}$/i.test(baiduId);
  const productionOrigins = new Set([
    'https://unclemon.studio',
    'https://lex-ai-work-systems.pluckypesto16.chatgpt.site',
  ]);
  if (!productionOrigins.has(location.origin) || (!gtmEnabled && !baiduEnabled)) return;

  const eventNames = new Set([
    'workflow_intake_open',
    'workflow_brief_generated',
    'workflow_brief_download_click',
    'consultation_link_click',
  ]);
  const scenarios = new Set(['team', 'creator', 'knowledge', 'other']);
  const pending = [];
  let route = 'pending';

  function send(event) {
    if (route === 'gtm') {
      window.dataLayer.push(event);
    } else if (route === 'baidu') {
      const label = [event.site_language, event.workflow_scenario].filter(Boolean).join('|');
      window._hmt.push(['_trackEvent', 'LexAIWorkSystems', event.event, label]);
    }
  }

  window.trackLexWorkflowEvent = (name, scenario) => {
    if (!eventNames.has(name) || route === 'off') return;
    const event = {
      event: name,
      site_language: document.documentElement.lang,
      workflow_scenario: scenarios.has(scenario) ? scenario : null,
    };

    if (route === 'pending') {
      if (pending.length < 32) pending.push(event);
    } else {
      send(event);
    }
  };

  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[data-analytics-event]');
    if (link) window.trackLexWorkflowEvent(link.dataset.analyticsEvent, link.dataset.scenario);
  });

  async function detectCountry() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await fetch('/cdn-cgi/trace', {
        cache: 'no-store',
        credentials: 'omit',
        mode: 'same-origin',
        redirect: 'error',
        signal: controller.signal,
      });
      if (!response.ok) return null;
      const match = (await response.text()).match(/^loc=([A-Z]{2})\r?$/m);
      return match && !['XX', 'ZZ'].includes(match[1]) ? match[1] : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function loadScript(url) {
    const script = document.createElement('script');
    script.async = true;
    script.src = url;
    document.head.append(script);
  }

  detectCountry().then((country) => {
    if (country === 'CN' && baiduEnabled) {
      window._hmt = window._hmt || [];
      route = 'baidu';
      loadScript('https://hm.baidu.com/hm.js?' + baiduId);
    } else if (country && country !== 'CN' && gtmEnabled) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      route = 'gtm';
      loadScript('https://www.googletagmanager.com/gtm.js?id=' + gtmId);
    } else {
      route = 'off';
    }
    for (const event of pending.splice(0)) send(event);
  });
})();
