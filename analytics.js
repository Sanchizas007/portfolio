(() => {
  'use strict';
  // PostHog is switched on by filling in KEY (the project's public "phc_" token).
  // Cookieless on purpose: nothing is stored in the browser, so no consent banner is needed.
  const KEY = '';
  if (!KEY) return;
})();
