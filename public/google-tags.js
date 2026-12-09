(() => {
  // Google tag IDs. Add or replace IDs here (GTM-XXXXXXX for Tag Manager, G-XXXXXXXXXX for GA4).
  // GA4 is installed directly. The GTM container should not duplicate it.
  const tagIds = ['GTM-5NGW5QTC', 'G-KLLTX6BV1D'];

  const preferenceKey = 'apex-analytics-consent';
  const preference = () => {
    try {
      return localStorage.getItem(preferenceKey);
    } catch {
      return null;
    }
  };

  let tagsLoaded = false;
  const loadTags = () => {
    if (tagsLoaded) return;
    tagsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    // Consent was given for analytics only, so advertising storage and signals stay off.
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

    for (const id of tagIds) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${id}`;
      script.setAttribute('data-astro-transition-persist', id);
      document.head.append(script);
    }
  };

  // Remove Google Analytics cookies when consent is withdrawn.
  const clearAnalyticsCookies = () => {
    const parts = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join('.')}`);
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat)/.test(name)) continue;
      for (const domain of domains) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      }
    }
  };

  if (preference() === 'granted') loadTags();

  // Status line on /privacy/ and the first-visit banner (shown only until a choice is stored).
  const syncUi = () => {
    const current = preference();
    const status = document.querySelector('[data-analytics-status]');
    if (status) {
      status.textContent = current === 'granted'
        ? 'Optional analytics are enabled.'
        : 'Optional analytics are off.';
    }
    for (const banner of document.querySelectorAll('[data-cookie-banner]')) {
      banner.hidden = current === 'granted' || current === 'denied';
    }
  };
  document.addEventListener('astro:page-load', syncUi);

  document.addEventListener('click', (event) => {
    const button = event.target instanceof Element && event.target.closest('button[data-analytics-choice]');
    if (!button) return;
    const choice = button.dataset.analyticsChoice;
    const previous = preference();
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      const status = document.querySelector('[data-analytics-status]');
      if (status) status.textContent = 'Your browser could not save this preference.';
      for (const banner of document.querySelectorAll('[data-cookie-banner]')) banner.hidden = true;
      return;
    }
    if (previous === 'granted' && choice !== 'granted') {
      // Tags cannot be unloaded from a running page, so clear their cookies and reload.
      clearAnalyticsCookies();
      window.location.reload();
      return;
    }
    if (choice === 'granted') loadTags();
    syncUi();
  });
})();
