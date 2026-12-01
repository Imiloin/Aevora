const header = document.getElementById('header');

if (header) {
  let lastScrollTop = window.scrollY;
  let anchorTimer: number | undefined;

  const settleAnchor = () => {
    window.clearTimeout(anchorTimer);
    // Fragment positioning can settle in several passes while the page loads.
    if (document.readyState !== 'complete') return;
    anchorTimer = window.setTimeout(() => {
      header.dataset.scrollState = window.scrollY > 0 ? 'hidden' : 'visible';
      lastScrollTop = window.scrollY;
    }, 150);
  };

  const navigateToAnchor = (initial = false) => {
    header.dataset.scrollState = initial ? 'anchor-initial' : 'anchor';
    settleAnchor();
  };

  if (location.hash) navigateToAnchor(true);
  window.addEventListener('pageshow', () => {
    lastScrollTop = window.scrollY;
    if (location.hash) navigateToAnchor(true);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash) navigateToAnchor();
  });
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => navigateToAnchor());
  });

  window.addEventListener(
    'scroll',
    () => {
      const scrollTop = Math.max(0, window.scrollY);
      if (header.dataset.scrollState?.startsWith('anchor')) {
        settleAnchor();
        return;
      }

      const delta = scrollTop - lastScrollTop;
      // Ignore small corrections, but accumulate slow scrolling.
      if (scrollTop > 0 && Math.abs(delta) < 8) return;
      const state = scrollTop > 0 && delta > 0 ? 'hidden' : 'visible';
      if (header.dataset.scrollState !== state) header.dataset.scrollState = state;
      lastScrollTop = scrollTop;
    },
    { passive: true }
  );
}
