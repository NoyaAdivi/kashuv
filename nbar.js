/* one top bar for every site: logo on one side, the menu in the middle, light/dark and language on the other side.
   It mirrors the site's own menu and buttons, so every link and button keeps doing exactly what it did before. */
(function () {
  const C = {"name": ["Kashuv", ""], "logo": "static/logo.svg", "items": "header.site-head nav a", "lang": "#lang-btn", "theme": "#theme", "home": "#/"};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EN = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const DARK = () => { const h = document.documentElement, b = document.body; return [h, b].some(e => e && (e.getAttribute('data-theme') === 'dark' || e.getAttribute('data-bs-theme') === 'dark' || /(^|\s)(dark|dark-mode|theme-dark)(\s|$)/.test(e.className))); };
  let bar, links, langB, themeB, srcs = [], raf = 0;

  function visible(el) { return !el.closest('[hidden]') && !el.hidden; }
  function label(el) { const t = el.querySelector('.tn-t, b, span:not([aria-hidden])'); const base = t && !t.closest('[aria-hidden="true"]') ? t : el; const parts = []; const w = document.createTreeWalker(base, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const s = n.textContent.trim(); if (s) parts.push(s); } return parts.join(' ').replace(/\s+/g, ' ').trim(); }
  function isOn(el) { return el.classList.contains('on') || el.classList.contains('active') || el.getAttribute('aria-current') === 'page' || el.getAttribute('aria-current') === 'location'; }

  function build() {
    if ($('.nbar')) return;
    bar = document.createElement('div');
    bar.className = 'nbar'; bar.setAttribute('role', 'banner');
    bar.innerHTML = `<div class="nb-wrap">
      <a class="nb-brand" href="${C.home || '#'}"><img src="${C.logo}" alt="" width="40" height="40"><span>${C.name[0]}${C.name[1] ? `<b>${C.name[1]}</b>` : ''}</span></a>
      <div class="nb-links" role="navigation"></div>
      <div class="nb-tools">${(C.extra || []).map((s, i) => `<button class="nb-btn nb-ico" type="button" data-x="${i}"></button>`).join('')}<button class="nb-btn nb-ico" type="button" data-nb="theme"></button><button class="nb-btn nb-lang" type="button" data-nb="lang"></button></div>
    </div>`;
    document.body.prepend(bar);
    document.documentElement.classList.add('has-nbar');
    links = $('.nb-links', bar); langB = $('[data-nb=lang]', bar); themeB = $('[data-nb=theme]', bar);
    $('.nb-brand', bar).addEventListener('click', e => { const b = C.brand && $(C.brand); if (b) { e.preventDefault(); b.click(); } else if (!C.home) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); } });
    langB.addEventListener('click', () => { const b = $(C.lang); b && b.click(); later(); });
    themeB.addEventListener('click', () => { const b = $(C.theme); b && b.click(); later(); });
    bar.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x) { const b = $(C.extra[+x.dataset.x]); b && b.click(); later(); } });
    links.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      const src = srcs[+a.dataset.i]; if (!src) return;
      e.preventDefault(); src.click();
      const h = src.getAttribute('href');
      if (h && h[0] === '#' && h.length > 1 && !h.startsWith('#/')) { const t = document.getElementById(h.slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      later();
    });
    sync();
    new MutationObserver(later).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ['class', 'hidden', 'aria-current', 'lang', 'data-theme'] });
    new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-theme', 'class'] });
    addEventListener('scroll', later, { passive: true });
    addEventListener('hashchange', later);
  }
  function later() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sync(); }); }

  function spy() {
    let cur = -1;
    srcs.forEach((s, i) => {
      const h = s.getAttribute('href') || '';
      if (h.startsWith('#/') || h === '#/') { if ((location.hash || '#/') === h) cur = i; return; }
      if (h[0] === '#' && h.length > 1) { const t = document.getElementById(h.slice(1)); if (t && t.getBoundingClientRect().top < innerHeight * 0.4) cur = i; }
    });
    return cur;
  }

  function sync() {
    if (!bar) return;
    const now = $$(C.items).filter(visible);
    const same = now.length === srcs.length && now.every((n, i) => n === srcs[i]);
    srcs = now;
    if (!same) links.innerHTML = srcs.map((s, i) => `<a href="${s.getAttribute('href') || '#'}" data-i="${i}"></a>`).join('');
    const anyOn = srcs.some(isOn), sp = anyOn ? -1 : spy();
    $$('a', links).forEach((a, i) => {
      const t = label(srcs[i]); if (a.textContent !== t) a.textContent = t;
      const on = anyOn ? isOn(srcs[i]) : i === sp;
      a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    links.setAttribute('aria-label', EN() ? 'Main navigation' : 'ניווט ראשי');
    const lt = EN() ? 'עברית' : 'English'; if (langB.textContent !== lt) langB.textContent = lt;
    langB.setAttribute('lang', EN() ? 'he' : 'en'); langB.setAttribute('data-short', EN() ? 'עב' : 'EN');
    langB.setAttribute('aria-label', EN() ? 'מעבר לעברית' : 'Switch to English');
    const d = DARK(), ti = d ? '☀️' : '🌙'; if (themeB.textContent !== ti) themeB.textContent = ti;
    themeB.setAttribute('aria-label', EN() ? (d ? 'Light mode' : 'Dark mode') : (d ? 'מצב בהיר' : 'מצב כהה'));
    $$('[data-x]', bar).forEach(x => {
      const o = $(C.extra[+x.dataset.x]);
      x.hidden = !o || o.hidden;
      if (!o) return;
      const t = (o.textContent || '').trim(); if (x.textContent !== t) x.textContent = t;
      const l = o.getAttribute('aria-label') || o.getAttribute('title') || ''; if (l) x.setAttribute('aria-label', l);
      x.setAttribute('aria-pressed', o.getAttribute('aria-pressed') || 'false');
    });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => setTimeout(build)) : setTimeout(build);
})();
