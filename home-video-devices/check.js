// Homepage video test. Loads the finished page in a frame at each screen size and compares it with the rules.
// The same code runs in Chrome, Firefox and Safari.
const raf = w => new Promise(r => { let done = 0; const go = () => { if (!done) { done = 1; r(); } }; w.requestAnimationFrame(() => w.requestAnimationFrame(go)); setTimeout(go, 150); });
const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2 }; };
const hit = (a, b, g = 0) => a.l < b.r + g && b.l < a.r + g && a.t < b.b + g && b.t < a.b + g;
// The rules, written down again here on purpose instead of being read from the page.
function rules(W, H, cw) {
  const up = H >= W, phone = W < 768, tab = W < 1024, side = phone ? 16 : tab ? 24 : 40, top = phone ? 88 : tab ? 96 : 92, foot = phone ? 107 : 61;
  const bottom = up ? (phone ? 16 : 24) : foot, bw = cw - 2 * side, bh = Math.max(240, H - top - bottom);
  const w = up ? Math.min(bw, bh * 11 / 18) : Math.min(bw, bh * 16 / 9), h = up ? Math.min(bh, bw * 16 / 9) : Math.min(bh, bw * 9 / 16);
  return { up, phone, side, top, foot, bw, bh, w, h, x: side + (bw - w) / 2, y: top + (bh - h) / 2, low: H - top - bottom < 240 };
}
const SPOTS = { '/businesses': [[.3463, .0843], [.0997, .65], [.0673, .6508]], '/individuals': [[.6934, .0843], [.0997, .3087], [.0673, .3035]], '/success-stories': [[.2493, .9157], [.9003, .7591], [.9327, .7505]], '/partners': [[.5132, .9157], [.9003, .487], [.9327, .4879]], '/about': [[.0868, .5118], [.3213, .8805], [.2643, .8203]], '/contact': [[.5132, .4948], [.4931, .4855], [.5067, .4842]], '/insights': [[.8772, .4595], [.4404, .1134], [.4613, .1173]] };
function check(w, W, H, name, group) {
  const d = w.document, bad = [], cw = d.documentElement.clientWidth, e = rules(W, H, cw), near = (a, b, t, what) => { if (Math.abs(a - b) > t) bad.push(`${what}: ${a.toFixed(1)} instead of ${b.toFixed(1)}`); };
  if (w.innerWidth !== W || w.innerHeight !== H) bad.push(`window ${w.innerWidth}x${w.innerHeight}`);
  const v = d.querySelector('[data-home-page] video'), img = d.querySelector('[data-home-page] picture img'), F = R(v.parentElement), sx = w.scrollX, sy = w.scrollY;
  // 1 size and place of the video
  near(F.w, e.w, .6, 'video width'); near(F.h, e.h, .6, 'video height'); near(F.l, e.x, .6, 'video left'); near(F.t + sy, e.y, .6, 'video top');
  if (!(F.w > e.bw - 1 || F.h > e.bh - 1)) bad.push('not as big as possible');
  // 2 what is hidden, from the browser's own values
  const pic = e.up ? [1080, 1920] : [1920, 1080]; let cut = 0, cutTop = 0;
  for (const m of [v, img]) { const c = w.getComputedStyle(m), M = R(m), s = Math.max(M.w / pic[0], M.h / pic[1]), ih = pic[1] * s, iw = pic[0] * s, [px, py] = c.objectPosition.split(' ').map(parseFloat); if (c.objectFit !== 'cover') bad.push('object-fit ' + c.objectFit); const hidV = (ih - M.h) / ih, hidH = (iw - M.w) / iw; if (hidH > .002) bad.push(`cut at the sides ${(hidH * 100).toFixed(1)}%`); if (Math.abs(M.w - F.w) > .5 || Math.abs(M.h - F.h) > .5) bad.push('picture and frame differ'); cut = hidV * 100; cutTop = cut * py / 100; if (px !== 50) bad.push('object-position ' + c.objectPosition); }
  if (!e.up && cut > .15) bad.push(`wide video cut ${cut.toFixed(2)}%`); if (e.up && cut > 8) bad.push(`cut ${cut.toFixed(2)}%`); if (e.up && cut > .2) near(cutTop / cut, .15, .005, 'share of the cut at the top');
  // 3 buttons on their spots
  const vw = Math.max(F.w, F.h * pic[0] / pic[1]), vh = vw * pic[1] / pic[0], oy = F.t - (vh - F.h) * .15, B = [], k = !e.up ? 0 : W < 768 ? 1 : 2; let shift = 0, who = '';
  for (const a of d.querySelectorAll('a[data-hotspot]')) { const b = R(a), id = a.dataset.hotspot, [x, y] = SPOTS[id][k]; let X = F.l + x * vw, Y = oy + y * vh; const arrow = ['/businesses', '/individuals', '/success-stories', '/partners'].includes(id);
    if (arrow && e.up) X = id === '/businesses' || id === '/individuals' ? F.l + 20 + b.w / 2 : F.r - 20 - b.w / 2; if (arrow && !e.up) Y = id === '/businesses' || id === '/individuals' ? F.t + 20 + b.h / 2 : F.b - 20 - b.h / 2;
    const s = Math.hypot(b.cx - X, b.cy - Y); if (s > shift) { shift = s; who = id; } if (b.l < F.l + 3 || b.r > F.r - 3 || b.t < F.t + 3 || b.b > F.b - 3) bad.push(`button ${id} leaves the video`); for (const [i2, b2] of B) if (hit(b, b2, 2)) bad.push(`buttons ${id} and ${i2} touch`); B.push([id, b]); }
  if (B.length !== 7) bad.push(B.length + ' buttons'); if (shift > (e.up ? 17 : 1)) bad.push(`button ${who} is ${shift.toFixed(0)}px off its spot`);
  // 4 menu
  const menu = [...d.querySelectorAll('.site-header a, .site-header button, .site-header nav')].filter(x => x.getClientRects().length && w.getComputedStyle(x).visibility !== 'hidden' && !x.closest('#mobile-nav')).map(R), mb = Math.max(...menu.map(m => m.b)); if (F.t + sy - mb < 15.5) bad.push(`only ${(F.t - mb).toFixed(0)}px under the menu`);
  // 5 footer row
  const ft = R(d.querySelector('.site-footer')), st = R(d.querySelector('.footer-bottom')), P = d.querySelector('.footer-bottom p'), rg = d.createRange(); rg.selectNodeContents(P); const tp = R(rg), tt = R(d.querySelector('.footer-bottom a[href*="policy"]')), ti = R(d.querySelector('.footer-bottom ul'));
  for (const [n, a] of [['copyright', tp], ['terms', tt], ['icons', ti]]) { if (a.l < st.l - .6 || a.r > st.r + .6) bad.push(`footer ${n} leaves its row by ${Math.max(st.l - a.l, a.r - st.r).toFixed(1)}px`); }
  if (hit(tp, tt, 6) || hit(tp, ti, 6) || hit(tt, ti, 6)) bad.push('footer texts touch');
  if (!e.up) { near(ft.h, e.foot, .6, 'footer height'); const want = Math.min(e.bw, Math.max(F.w, 640)); near(st.w, want, 1.1, 'footer width'); near(st.cx, F.cx, .6, 'footer centre'); if (!e.low) { near(ft.b + sy, H, .6, 'page end'); if (d.documentElement.scrollHeight > H) bad.push('page scrolls by ' + (d.documentElement.scrollHeight - H)); } }
  else { // nothing of the footer may show on the first screen: every point of it is covered, or it starts below
    const sec = d.querySelector('[data-home-page]'), S = R(sec); near(S.b + sy, H, .6, 'first screen end'); if (e.phone) { if (ft.t < H - .5) for (const a of [tp, tt, ti]) { const y = Math.min(a.cy, H - 2), el = d.elementFromPoint(a.cx, y); if (a.cy < H && !(el && sec.contains(el))) bad.push('footer shows on the first screen'); } } else if (ft.t + sy < H - .5) bad.push('footer on the first screen'); }
  // 6 page width
  if (d.documentElement.scrollWidth > cw) bad.push(`page ${d.documentElement.scrollWidth - cw}px too wide`);
  return { name, group, W, H, cw, w: +F.w.toFixed(1), h: +F.h.toFixed(1), x: +F.l.toFixed(1), y: +(F.t + sy).toFixed(1), cut: +cut.toFixed(2), shift: +shift.toFixed(1), who, foot: +st.w.toFixed(1), fill: +(100 * F.w * F.h / (e.bw * e.bh)).toFixed(1), bad };
}
const HIDE = '[data-hotspot],[data-hotspot] *{transition:none!important}[role=dialog].z-\\[60\\]{display:none!important}';
// frame: an iframe on the same address. list: DEVICES. step: called after every size, onSize: before it.
async function runTest(frame, base, list, step, onSize) {
  const size = async (W, H) => { frame.style.width = W + 'px'; frame.style.height = H + 'px'; if (onSize) onSize(W, H); await raf(frame.contentWindow); };
  await size(1280, 800); await new Promise(r => { frame.onload = r; frame.src = base; });
  const w = frame.contentWindow, d = w.document, out = []; await d.fonts.ready;
  const st = d.createElement('style'); st.textContent = HIDE; d.head.append(st); await new Promise(r => setTimeout(r, 1500));
  for (const [name, W, H, group] of list) {
    await size(W, H); w.scrollTo(0, 0); await raf(w); const r = check(w, W, H, name, group), F = R(d.querySelector('[data-home-page] video').parentElement);
    // every label open: it must stay inside the video
    for (const a of d.querySelectorAll('a[data-hotspot]')) { a.setAttribute('data-open', 'true'); const b = R(a); if (b.w < 60) r.bad.push('label of ' + a.dataset.hotspot + ' did not open'); if (b.l < F.l + 2 || b.r > F.r - 2) r.bad.push(`open label ${a.dataset.hotspot} cut by ${Math.max(F.l - b.l, b.r - F.r).toFixed(0)}px`); a.removeAttribute('data-open'); }
    // at the end of the page the footer row must be free and its links must work
    w.scrollTo(0, 1e6); await raf(w); const ft = R(d.querySelector('.site-footer')), se = R(d.querySelector('[data-home-page]')); if (Math.abs(ft.b - H) > 1) r.bad.push('footer end not at the page end'); if (ft.t < se.b - 1) r.bad.push(`footer still ${(se.b - ft.t).toFixed(0)}px covered at the end`);
    for (const a of d.querySelectorAll('.footer-bottom a')) { const b = R(a), el = d.elementFromPoint(b.cx, b.cy); if (!(el && a.contains(el))) r.bad.push('footer link not clickable: ' + (a.getAttribute('aria-label') || a.textContent.trim().slice(0, 20))); }
    w.scrollTo(0, 0); out.push(r); if (step) step(out.length, list.length, r);
  }
  return out;
}
