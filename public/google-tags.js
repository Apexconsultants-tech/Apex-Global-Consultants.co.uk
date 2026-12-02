(() => {
  const preferenceKey = 'apex-analytics-consent';
  const preference = () => {
    try {
      return localStorage.getItem(preferenceKey);
    } catch {
      return null;
    }
  };

  if (preference() === 'granted') {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

    // GA4 is installed directly. The GTM container should not duplicate it.
    for (const id of ['GTM-5NGW5QTC', 'G-KLLTX6BV1D']) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${id}`;
      script.setAttribute('data-astro-transition-persist', id);
      document.head.append(script);
    }
  }

  const showPreference = () => {
    const status = document.querySelector('[data-analytics-status]');
    if (status) {
      status.textContent = preference() === 'granted'
        ? 'Optional analytics are enabled.'
        : 'Optional analytics are off.';
    }
  };
  document.addEventListener('astro:page-load', showPreference);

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
      return;
    }
    if ((previous === 'granted') !== (choice === 'granted')) {
      window.location.reload();
    } else {
      showPreference();
    }
  });
})();
