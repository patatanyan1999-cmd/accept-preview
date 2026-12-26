/* Test copy only: lets a test move the page by the address (#y=…), because the phones are driven from afar. */
(() => {
  const go = () => {
    const q = new URLSearchParams(location.hash.slice(1)); const b = document.body.style, h = document.documentElement.style;
    if (q.has('bg')) b.backgroundColor = q.get('bg') ? '#' + q.get('bg').replace(/[^0-9a-f]/gi, '') : '';
    if (q.has('cs')) h.colorScheme = q.get('cs') === 'light' ? 'light' : q.get('cs') === 'dark' ? 'dark' : '';
    if (q.has('off')) document.querySelectorAll('.page-edge').forEach(e => { e.style.display = q.get('off') === '1' ? 'none' : ''; });
    if (q.has('y')) scrollTo({ top: +q.get('y'), behavior: 'instant' });
    if (q.has('menu')) document.querySelector('header [aria-controls=mobile-nav]').click();
    if (q.has('contact')) document.querySelector('header a[href*="contact"]').click();
    if (q.has('esc')) dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })), document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    setTimeout(() => { const e = document.querySelector('.page-edge'), r = e && e.getBoundingClientRect(); document.title = JSON.stringify({ y: Math.round(scrollY), h: innerHeight, body: getComputedStyle(document.body).backgroundColor, edge: r ? [Math.round(r.left), Math.round(r.top), r.width, r.height] : 0, page: document.documentElement.scrollWidth, tall: document.documentElement.scrollHeight }); }, 900);
  };
  try { localStorage.setItem('accept-cookie-consent', 'denied'); } catch (e) {}
  addEventListener('hashchange', go); addEventListener('load', () => setTimeout(go, 300));
})();
