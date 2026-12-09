(() => {
  // Google Tag Manager container. It already contains the Google tag for GA4 (G-KLLTX6BV1D),
  // including the page_view on load and on history changes (view transitions), so GA4 is NOT
  // loaded separately here: loading it twice would double count every visit.
  const containerId = 'GTM-5NGW5QTC';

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
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
    script.setAttribute('data-astro-transition-persist', containerId);
    document.head.append(script);
  };

  // Remove Google cookies when consent is withdrawn, on every parent domain they may be set on.
  const clearGoogleCookies = () => {
    const parts = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join('.')}`);
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|_gcl)/.test(name)) continue;
      for (const domain of domains) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      }
    }
  };

  if (preference() === 'granted') loadTags();

  const banners = () => document.querySelectorAll('[data-cookie-banner]');
  let reopenedFrom = null;

  // Status lines and button state on the banner and /privacy/. The banner shows only until a
  // choice is stored, unless reopened from a Cookie settings link.
  const syncUi = () => {
    const current = preference();
    const chosen = current === 'granted' || current === 'denied';
    for (const status of document.querySelectorAll('[data-analytics-status]')) {
      const inBanner = status.closest('[data-cookie-banner]');
      status.textContent = current === 'granted'
        ? 'Analytics cookies are currently on.'
        : current === 'denied'
          ? 'Analytics cookies are currently off.'
          : inBanner ? '' : 'Analytics cookies are off until you choose.';
    }
    for (const button of document.querySelectorAll('button[data-analytics-choice]')) {
      button.setAttribute('aria-pressed', String(chosen && button.dataset.analyticsChoice === current));
    }
    if (chosen && !reopenedFrom) for (const banner of banners()) banner.hidden = true;
    if (!chosen) for (const banner of banners()) banner.hidden = false;
  };
  document.addEventListener('astro:page-load', () => {
    reopenedFrom = null;
    syncUi();
  });

  const closeBanner = () => {
    for (const banner of banners()) banner.hidden = true;
    if (reopenedFrom && reopenedFrom.isConnected) reopenedFrom.focus();
    reopenedFrom = null;
  };

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    // Footer "Cookie settings": reopen the banner here. Without JavaScript the link goes to /privacy/#s2-4.
    const settings = event.target.closest('a[data-cookie-settings]');
    if (settings) {
      const banner = document.querySelector('[data-cookie-banner]');
      if (!banner) return;
      event.preventDefault();
      reopenedFrom = settings;
      syncUi();
      banner.hidden = false;
      banner.focus();
      return;
    }

    const button = event.target.closest('button[data-analytics-choice]');
    if (!button) return;
    const choice = button.dataset.analyticsChoice;
    const previous = preference();
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      for (const status of document.querySelectorAll('[data-analytics-status]')) {
        status.textContent = 'Your browser could not save this preference.';
      }
      return;
    }
    if (previous === 'granted' && choice !== 'granted') {
      // Tags cannot be unloaded from a running page, so clear their cookies and reload.
      clearGoogleCookies();
      window.location.reload();
      return;
    }
    if (choice === 'granted') loadTags();
    if (button.closest('[data-cookie-banner]')) closeBanner();
    syncUi();
  });

  // Escape closes a reopened banner without changing the stored choice.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && reopenedFrom && preference()) closeBanner();
  });
})();
