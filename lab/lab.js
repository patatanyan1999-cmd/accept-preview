/* Test copy only: lets a test move the page and try a style by the address (#y=…&css=…), because the phones are driven from afar. */
(() => {
  let sheet;
  const go = () => {
    const q = new URLSearchParams(location.hash.slice(1));
    if (q.has('css')) { sheet = sheet || document.head.appendChild(document.createElement('style')); sheet.textContent = q.get('css'); }
    if (q.has('y')) scrollTo({ top: +q.get('y'), behavior: 'instant' });
    if (q.has('menu')) document.querySelector('header [aria-controls=mobile-nav]').click();
    if (q.has('contact')) document.querySelector('header a[href*="contact"]').click();
    if (q.has('open')) { const l = [...document.querySelectorAll('a[href*="' + q.get('open') + '"]')]; (l.find(e => e.getClientRects().length) || l[0]).click(); }
    if (q.has('ps')) setTimeout(() => { const o = document.querySelector('.popup-overlay,.panel-root'); const e = o && [o, ...o.querySelectorAll('*')].find(x => /auto|scroll/.test(getComputedStyle(x).overflowY)); if (e) e.scrollTop = +q.get('ps'); }, 700);
    if (q.has('go')) { const t = document.querySelectorAll('.scroll-stage')[+q.get('go')], pin = t.querySelector('.scroll-stage-pin'); scrollTo({ top: t.getBoundingClientRect().top + scrollY + (t.offsetHeight - Math.max(pin.offsetHeight, innerHeight)) * +(q.get('at') || 0), behavior: 'instant' }); }
    setTimeout(() => { const e = document.querySelector('.page-edge'), r = e && e.getBoundingClientRect(); document.title = JSON.stringify({ y: Math.round(scrollY), h: innerHeight, vv: visualViewport.height, body: getComputedStyle(document.body).backgroundColor, edge: r ? [Math.round(r.left), Math.round(r.top), r.width, r.height] : 0, tall: document.documentElement.scrollHeight, ios: navigator.userAgent.match(/Version\/[\d.]+/)[0] }); }, 900);
  };
  try { localStorage.setItem('accept-cookie-consent', new URLSearchParams(location.hash.slice(1)).has('cookie') ? '' : 'denied'); } catch (e) {}
  addEventListener('hashchange', go); addEventListener('load', () => setTimeout(go, 300));
  // A tour: a tap on the left edge of the screen goes to the next place.
  const TOUR = [['about', 'go=5&at=.5', 1], ['about', 'go=5&at=.5&open=careers', 1], ['businesses', 'go=4&at=.45', 1], ['businesses', 'y=0&open=discovery-call', 1], ['individuals', 'y=0', 1], ['individuals', 'go=5&at=.6'], ['success-stories', 'y=0', 1], ['partners', 'go=4&at=.6', 1], ['businesses', 'y=99999&contact=1', 1], ['about', 'go=4&at=.35', 1], ['businesses', 'go=8&at=1&by=150', 1], ['businesses', 'y=0', 1], ['businesses', 'y=500']];
  // ?ua shows who I am: the browser's own line and whether the Safari switch is on
  if (new URLSearchParams(location.search).has('ua')) addEventListener('load', () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;z-index:9999;left:12px;right:12px;top:150px;padding:14px;background:#fff;color:#000;font:600 17px/1.35 system-ui;word-break:break-word;border-radius:10px'; d.textContent = (document.documentElement.hasAttribute('data-safari-bar') ? 'SWITCH ON' : 'switch off') + ' · ' + navigator.userAgent + ' · ' + innerWidth + 'x' + innerHeight; document.body.append(d); });
  const start = new URLSearchParams(location.search).get('t'); if (start === null) return;
  let i = +start; const base = '/accept-preview/lab/';
  const run = fresh => { const [page, what, reload] = TOUR[i]; if (location.pathname !== base + page + '/' || (reload && !fresh)) { location.href = base + page + '/?r=11&t=' + i; return; } history.replaceState(history.state, '', location.pathname + '?t=' + i); const q = new URLSearchParams(what); if (q.has('go')) { const t = document.querySelectorAll('.scroll-stage')[+q.get('go')], pin = t.querySelector('.scroll-stage-pin'); scrollTo({ top: t.getBoundingClientRect().top + scrollY + (t.offsetHeight - Math.max(pin.offsetHeight, innerHeight)) * +(q.get('at') || 0) + +(q.get('by') || 0), behavior: 'instant' }); } else if (q.has('y')) scrollTo({ top: +q.get('y'), behavior: 'instant' });
    if (q.has('open')) setTimeout(() => { const l = [...document.querySelectorAll('a[href*="' + q.get('open') + '"]')]; (l.find(e => e.getClientRects().length) || l[0]).click(); }, 300); if (q.has('contact')) document.querySelector('header a[href*="contact"]').click(); if (q.has('menu')) document.querySelector('header [aria-controls=mobile-nav]').click();
    if (q.has('ps')) setTimeout(() => { const o = document.querySelector('.popup-overlay,.panel-root'); if (o) o.scrollTop = +q.get('ps'); }, 1200); };
  addEventListener('load', () => setTimeout(() => run(true), 900));
  let last = performance.now(); addEventListener('touchstart', e => { const t = e.touches[0]; if (performance.now() - last > 2500 && t.clientX < 16 && t.clientY > 330 && t.clientY < 400) { e.preventDefault(); e.stopPropagation(); last = performance.now(); i = Math.min(i + 1, TOUR.length - 1); run(); } }, { capture: true, passive: false });
})();
