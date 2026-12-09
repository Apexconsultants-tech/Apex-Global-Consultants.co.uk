(() => {
  // Google Tag Manager container. It already contains the Google tag for GA4 (G-KLLTX6BV1D),
  // including the page_view on load and on history changes (view transitions), so GA4 is NOT
  // loaded separately here: loading it twice would double count every visit.
  const containerId = 'GTM-5NGW5QTC';

  // The choice is kept for 12 months, then the banner asks again.
  const preferenceKey = 'apex-analytics-consent';
  const preferenceTimeKey = 'apex-analytics-consent-at';
  const maxAge = 365 * 24 * 60 * 60 * 1000;
  const preference = () => {
    try {
      const value = localStorage.getItem(preferenceKey);
      if (!value) return null;
      const savedAt = Number(localStorage.getItem(preferenceTimeKey));
      if (!savedAt || Date.now() - savedAt > maxAge) {
        localStorage.removeItem(preferenceKey);
        localStorage.removeItem(preferenceTimeKey);
        if (value === 'granted') clearGoogleCookies();
        return null;
      }
      return value;
    } catch {
      return null;
    }
  };
  const savePreference = (choice) => {
    localStorage.setItem(preferenceKey, choice);
    localStorage.setItem(preferenceTimeKey, String(Date.now()));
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

  // A cookie written while the page was unloading can survive a withdrawal, so clear again
  // on every load without consent.
  const initial = preference();
  if (initial === 'granted') loadTags();
  else if (initial === 'denied') clearGoogleCookies();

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
      savePreference(choice);
    } catch {
      for (const status of document.querySelectorAll('[data-analytics-status]')) {
        status.textContent = 'Your browser could not save this preference.';
      }
      return;
    }
    if (previous === 'granted' && choice !== 'granted') {
      // Tags cannot be unloaded from a running page: tell them consent is withdrawn so they stop
      // writing cookies, clear the cookies and reload.
      if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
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
