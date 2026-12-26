/* Test copy only: lets a test move the page and try a style by the address (#y=…&css=…), because the phones are driven from afar. */
(() => {
  let sheet;
  const go = () => {
    const q = new URLSearchParams(location.hash.slice(1));
    if (q.has('css')) { sheet = sheet || document.head.appendChild(document.createElement('style')); sheet.textContent = q.get('css'); }
    if (q.has('y')) scrollTo({ top: +q.get('y'), behavior: 'instant' });
    if (q.has('menu')) document.querySelector('header [aria-controls=mobile-nav]').click();
    if (q.has('contact')) document.querySelector('header a[href*="contact"]').click();
    setTimeout(() => { const e = document.querySelector('.page-edge'), r = e && e.getBoundingClientRect(); document.title = JSON.stringify({ y: Math.round(scrollY), h: innerHeight, vv: visualViewport.height, body: getComputedStyle(document.body).backgroundColor, edge: r ? [Math.round(r.left), Math.round(r.top), r.width, r.height] : 0, tall: document.documentElement.scrollHeight, ios: navigator.userAgent.match(/Version\/[\d.]+/)[0] }); }, 900);
  };
  try { localStorage.setItem('accept-cookie-consent', new URLSearchParams(location.hash.slice(1)).has('cookie') ? '' : 'denied'); } catch (e) {}
  addEventListener('hashchange', go); addEventListener('load', () => setTimeout(go, 300));
})();
