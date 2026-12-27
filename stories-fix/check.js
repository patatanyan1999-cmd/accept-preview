/* Test helper for real devices: puts the Stories of Success block into fixed states, one per tap on the white strip, and
   writes what it measures into the strip. Not part of the website. */
(() => {
  const OLD = document.documentElement.dataset.check === 'before', KEY = 'stories-check';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const strip = document.createElement('div'); strip.id = 'check-strip'; strip.setAttribute('role', 'button'); strip.setAttribute('aria-label', 'NEXT STATE');
  strip.style.cssText = 'position:fixed;left:0;right:0;top:0;height:78px;overflow:hidden;z-index:2147483647;background:#fff;color:#000;font:600 12px/15px Menlo,monospace;padding:3px 8px;box-sizing:border-box;white-space:pre-wrap;word-break:break-word;text-align:left';
  let head = ''; const say = (t) => { strip.textContent = (OLD ? 'BEFORE ' : 'AFTER ') + head + ' ' + t; document.title = strip.textContent; };
  const go = (y) => scrollTo({ top: y, behavior: 'instant' });
  const shown = (e) => !!e && e.getClientRects().length > 0;
  let O, e;

  const engine = () => {
    const root = $('.orbit-root'), key = Object.keys(root).find((k) => k.startsWith('__reactFiber$')); let f = root[key], x = null;
    while (f && !x) { let h = f.memoizedState; while (h && typeof h === 'object' && 'next' in h) { const c = h.memoizedState && h.memoizedState.current; if (c && c.cards && c.photos) { x = c; break; } h = h.next; } f = f.return; }
    const real = performance.now.bind(performance);
    return { e: x, now: 0, held: false,
      hold() { if (this.held) return; this.held = true; cancelAnimationFrame(x.raf); this.now = real(); performance.now = () => this.now; },
      free() { if (!this.held) return; this.held = false; performance.now = real; x.last = real(); cancelAnimationFrame(x.raf); x.raf = requestAnimationFrame(x.tick); },
      run(ms) { const dt = 1000 / 60; for (let i = Math.round(ms / dt); i > 0; i--) { this.now += dt; x.tick(this.now); cancelAnimationFrame(x.raf); } } };
  };
  const step = (k) => { const t = $('.stories-scene .scroll-stage'); go(t.getBoundingClientRect().top + scrollY + ((k + 0.5) / 6) * 3.5 * innerHeight); };
  /* the same places on every visit */
  const place = () => {
    const W = innerWidth, H = innerHeight, P = [[.2, .3], [.5, .42], [.8, .3], [.22, .75], [.52, .8], [.8, .74]];
    e.setFocus(null, null); e.pv = null; e.kbd = false; e.t = 10; e.m.x = e.m.y = e.mT.x = e.mT.y = 0;
    e.cards.forEach((c, i) => { c.cx = W * P[i][0]; c.cy = 80 + (H - 80) * P[i][1]; }); e.photos.forEach((c, i) => { c.cx = W * ((i * .37) % 1); c.cy = H * ((i * .61) % 1); });
    for (const c of e.all) { c.vx = c.vy = 0; c.rr = 0; c.fa = c.dim = 0; }
    O.now = 1e6; e.last = 1e6; O.run(17);
  };
  /* everything the browser computed for the six finished cards */
  const styles = () => {
    const m = {};
    for (const li of $$('[data-orbit-card]')) [li, ...$$('*', li)].forEach((el, n) => { for (const ps of ['', '::before', '::after']) { const s = getComputedStyle(el, ps || null); if (ps && s.content === 'none') continue; for (const p of s) if (!p.startsWith('--') && p !== 'font-family') m[li.dataset.index + '/' + n + el.tagName + ps + '/' + p] = s.getPropertyValue(p).replace(/header-fix|stories-fix/g, 'X').replace(/_next\/[^")]+/g, 'N'); if (!ps) { const r = el.getBoundingClientRect(); m[li.dataset.index + '/' + n + el.tagName + '/rect'] = [r.x, r.y, r.width, r.height].map((v) => v.toFixed(2)).join(); } } });
    return m;
  };
  const brackets = () => {
    const f = e.focused; if (!f) return 'nothing selected'; const im = $$('figure > img', f.el), R = im.map((q) => q.getBoundingClientRect()), H = innerHeight;
    return `card ${f.index} brackets visible ${im.map((q) => (+getComputedStyle(q).opacity).toFixed(1)).join('/')} px to: left ${Math.round(Math.min(...R.map((r) => r.left)))}, header ${Math.round(Math.min(...R.map((r) => r.top)) - 80)}, right ${Math.round(innerWidth - Math.max(...R.map((r) => r.right)))}, bottom ${Math.round(H - Math.max(...R.map((r) => r.bottom)))}; name ${getComputedStyle($('figcaption p', f.el)).color}`;
  };
  const pick = async (i, x, y) => {
    place(); e.touch = true; const W = innerWidth, H = innerHeight; for (const c of e.cards) { if (c.index === i) { c.cx = x; c.cy = y; } else { c.cx = W - x + (c.index % 3 - 1) * 90; c.cy = H - y + (c.index % 2) * 90; } c.vx = c.vy = 0; } O.run(17);
    e.setFocus(e.cards.find((c) => c.index === i), 'tap'); O.run(6000); await wait(900); return brackets();
  };
  const frames = (ms) => new Promise((res) => { const a = []; let l = 0, t0 = 0; const f = (n) => { if (l) a.push(n - l); else t0 = n; l = n; if (n - t0 < ms) requestAnimationFrame(f); else { a.sort((x, y) => x - y); res(`${a.length} pictures in ${ms / 1000} s, usual ${a[a.length >> 1].toFixed(1)} ms, slowest ${a.slice(-3).map((v) => v.toFixed(0)).join(' ')} ms`); } }; requestAnimationFrame(f); });

  /* ways of drawing the fade, to compare their speed */
  const P = 'html.vX .orbit-root.orbit-root .orbit-story[data-orbit-appearing]', T = 'radial-gradient(ellipse 30px 100% at 0 0, rgb(255 255 255 / G), transparent), radial-gradient(ellipse 100% 30px at 0 0, rgb(255 255 255 / G), transparent), rgb(255 255 255 / F)', I = 'var(--orbit-in)';
  const tint = (k) => T.replace(/G/g, k ? `calc(0.037 * ${k})` : '0.037').replace('F', k ? `calc(0.1 * ${k})` : '0.1');
  const layer = `{ opacity: ${I}; will-change: opacity }`;
  const text = { drawn: `${P} figure > :is(blockquote, figcaption) { opacity: var(--orbit-dim, 1); will-change: auto } ${P} figcaption > * { opacity: ${I} } ${P} blockquote { color: rgb(255 255 255 / ${I}) }`, layer: `${P} figure > :is(blockquote, figcaption) { opacity: calc(var(--orbit-dim, 1) * ${I}); transition: none; will-change: opacity } ${P} figcaption > * { opacity: 1 } ${P} blockquote { color: #fff }` };
  const glass = `${P} figure { -webkit-backdrop-filter: blur(8.5px) opacity(${I}); backdrop-filter: blur(8.5px) opacity(${I}) }`;
  const back = { drawn: `${P} figure { background: ${tint(I)} } ${P} figure::after { content: none }`, layer: `${P} figure { background: none } ${P} figure::after { content: ''; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: ${tint()}; opacity: ${I}; will-change: opacity }` };
  const rim = { drawn: `${P} figure::before { opacity: ${I}; will-change: auto }`, layer: `${P} figure::before ${layer}`, none: `${P} figure::before { content: none }` };
  const M = new URLSearchParams(location.search).get('m') || '';
  const WAYS = {
    built: '',
    none: `${P} figure { -webkit-backdrop-filter: blur(8.5px); backdrop-filter: blur(8.5px); background: ${tint()} } ${P} figure::after { content: none } ${P} figure::before { opacity: 1; will-change: auto } ${P} figure > :is(blockquote, figcaption) { opacity: 1; will-change: auto } ${P} figcaption > * { opacity: 1 } ${P} blockquote { color: #fff }`,
    A: glass + back.drawn + rim.drawn + text.drawn, 'A without rim': glass + back.drawn + rim.none + text.drawn, B: glass + back.layer + rim.layer + text.layer, C: glass + back.layer + rim.layer + text.drawn, G: glass + back.drawn + rim.layer + text.layer,
  };
  const css = document.createElement('style'), way = (n) => { document.documentElement.classList.toggle('vX', !!n); css.textContent = n ? WAYS[n] : ''; document.head.append(css); };
  const pace = (ms) => new Promise((res) => { const a = []; let l = 0, t0 = 0; const f = (n) => { if (l) a.push(n - l); else t0 = n; l = n; if (n - t0 < ms) requestAnimationFrame(f); else { a.sort((x, y) => y - x); res(`${a.length} (${a.slice(0, 3).map((v) => v.toFixed(0)).join(' ')})`); } }; requestAnimationFrame(f); });
  const race = (names) => async () => {
    O.free(); const out = {}; for (let r = 0; r < 2; r++) for (const n of names || Object.keys(WAYS)) { way(n); step(4); await wait(1500); step(5); (out[n] ||= []).push(await pace(2300)); say('ways … ' + n); }
    way(''); return Object.entries(out).map(([n, v]) => `${n}: ${v.join(', ')}`).join('; ');
  };
  /* the last picture of the fade, then the finished cards: does the text jump? */
  const last = (n, on) => async () => { O.hold(); way(n); place(); e.setShown(true); for (const c of e.cards) { c.on = on; c.wait = 0; e.present(c); } O.run(on < 1 ? 1 : 17); await wait(700); return e.cards.map((c) => c.on.toFixed(3) + (c.el.hasAttribute('data-orbit-appearing') ? '+' : '')).join(' '); };

  const all = M === 'ways' ? [
    ['ways', race()], ['B, last picture of the fade', last('B', .997)], ['B, finished', last('B', 1)], ['A, last picture of the fade', last('A', .997)], ['B half way', last('B', .5)], ['A half way', last('A', .5)],
  ] : [
    ['cards at rest', async () => {
      O.hold(); if (!OLD) { e.setShown(true); e.appear(Infinity); } place(); await wait(3000); const m = styles(), n = Object.keys(m).length;
      if (OLD) { localStorage.setItem(KEY, JSON.stringify(m)); return `${n} values stored`; }
      const b = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!b) return `${n} values, nothing to compare with`;
      const d = [...new Set([...Object.keys(m), ...Object.keys(b)])].filter((k) => m[k] !== b[k]); return `${n} values, different from BEFORE: ${d.length} ${d.slice(0, 4).map((k) => k + ' ' + b[k] + ' > ' + m[k]).join(' | ')}`;
    }],
    ...(OLD ? [] : [400, 800, 1200, 1700].map((t) => [`appearing, ${t} ms`, async () => { place(); e.setShown(false); e.appear(Infinity); e.setShown(true); O.run(t); await wait(300); return 'how far each card is: ' + e.cards.map((c) => c.on.toFixed(2)).join(' '); }])),
    ['cut at the left', () => pick(1, -20, innerHeight * .55)], ['cut at the right', () => pick(2, innerWidth + 20, innerHeight * .5)], ['cut at the top', () => pick(5, innerWidth * .5, 90)], ['cut at the bottom', () => pick(3, innerWidth * .5, innerHeight + 10)],
    ['speed', async () => { if (!OLD) { e.setShown(true); e.appear(Infinity); } place(); O.free(); step(4); await wait(2500); step(5); const a = await frames(2300); await wait(300); const b = await frames(2300); return `while appearing: ${a}; while floating: ${b}`; }],
    ['live, for taps', async () => { O.free(); step(5); return ''; }],
  ];
  const pickStates = (names) => all.filter(([n]) => names.includes(n));
  const orbit = M !== 'quick' ? all : OLD ? pickStates(['cards at rest']) : [...pickStates(['cards at rest', 'appearing, 800 ms', 'cut at the right', 'cut at the top']), ['speed', race(['none', 'built'])], ...pickStates(['live, for taps'])];
  const at = (s) => $(s).getBoundingClientRect().top + scrollY;
  const list = [
    ['title', async () => { const t = $('.sos-section .scroll-stage'); go(at('.sos-section .scroll-stage') + (t.offsetHeight - innerHeight * 1.6) * .5); await wait(2200); return ''; }],
    ['first card', async () => { go(at('.sos-list') - innerHeight * .35); await wait(1800); const r = $('.sos-list-item').getBoundingClientRect(); return `card ${Math.round(r.width)}x${Math.round(r.height)}, left ${Math.round(r.left)} right ${Math.round(innerWidth - r.right)}`; }],
    ['second card', async () => { go($$('.sos-list-item')[1].getBoundingClientRect().top + scrollY - 90); await wait(1500); return ''; }],
    ['end of the list', async () => { go($$('.sos-list-item').at(-1).getBoundingClientRect().bottom + scrollY - innerHeight * .8); await wait(1500); return ''; }],
  ];

  let k = -1, busy = false, states = [];
  const next = async () => {
    if (busy) return; busy = true; k++;
    if (k >= states.length) { if (OLD) { location.href = 'check.html' + (M ? '?m=' + M : ''); return; } k = 0; }
    const [n, f] = states[k]; say(`${k + 1}/${states.length} ${n} …`); let t; try { t = await f(); } catch (err) { t = 'ERROR ' + err; } say(`${k + 1}/${states.length} ${n}: ${t}`); busy = false;
  };
  const begin = () => {
    const o = shown($('.stories-scene')); head = `${innerWidth}x${innerHeight}@${devicePixelRatio} ${o ? 'FLOATING' : 'LIST'} pointer ${matchMedia('(pointer: coarse)').matches ? 'coarse' : 'fine'} hover ${matchMedia('(hover: hover)').matches ? 'yes' : 'no'} |`;
    if (o && !O) { O = engine(); e = O.e; } if (o) step(5); states = o ? orbit : list; k = -1; busy = false;
  };
  addEventListener('load', async () => {
    const s = document.createElement('style'); s.textContent = 'html{scroll-snap-type:none!important}'; document.head.append(s); document.body.append(strip); say('loading');
    await wait(1500); await document.fonts.ready; begin(); await wait(3000); strip.addEventListener('click', next); next();
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; if (O) O.free(); busy = true; say('turned …'); setTimeout(() => { begin(); setTimeout(next, 3000); }, 1500); });
  });
})();
