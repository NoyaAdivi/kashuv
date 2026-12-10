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
window.__NF={"repo": "https://github.com/NoyaAdivi/kashuv", "privHe": "הכל רץ במחשב שלכם. שום הקלטה לא עולה לאינטרנט.", "privEn": "Everything runs on your computer. No recording is uploaded."};
/* nfoot: one shared footer row for all of Noya's project sites (brand, credit, legal links, icons) */
(function () {
  var NF = window.__NF || {};
  var d = document;
  function he() { var l = (d.documentElement.getAttribute('lang') || '').toLowerCase(); if (l) return l.indexOf('he') === 0; return d.documentElement.dir === 'rtl'; }
  function L(h, e) { return he() ? h : e; }
  var IN = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0z"/></svg>';
  var GH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.2-3.1-.1-.4-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.2 1.9 1.2 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/></svg>';
  var WEB = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
  var LINKS = [['accessibility', '♿', 'הצהרת נגישות', 'Accessibility'], ['privacy', '🔒', 'פרטיות', 'Privacy'], ['terms', '📜', 'תנאי שימוש', 'Terms'], ['contact', '✉️', 'יצירת קשר', 'Contact']];
  function own(k) {
    return d.querySelector('[data-act="legal"][data-p="' + k + '"]') || (k === 'accessibility' ? d.querySelector('a[href="#/accessibility"]') : null);
  }
  function text(k) {
    var name = NF.name || '', repo = NF.repo || '';
    var issues = repo + '/issues/new';
    var contactBtns = '<p class="nf-btns"><a class="nf-b" href="' + issues + '" target="_blank" rel="noopener">' + GH + ' ' + L('פתיחת Issue ב-GitHub', 'Open an issue on GitHub') + '</a><a class="nf-b" href="https://www.linkedin.com/in/noya-adivi/" target="_blank" rel="noopener">' + IN + ' ' + L('הודעה בלינקדאין', 'Message on LinkedIn') + '</a></p>';
    if (k === 'accessibility') return ['♿ ' + L('הצהרת נגישות', 'Accessibility statement'), L(
      '<p>חשוב לי ש-' + name + ' יהיה נוח לכולם. האתר נבנה בהתאם לתקן הישראלי ת״י 5568 ולהנחיות WCAG 2.1 ברמה AA, ככל שהדבר אפשרי.</p><ul><li>ניווט מלא במקלדת, עם סימון ברור של המיקוד</li><li>תמיכה בקוראי מסך וטקסט חלופי לתמונות</li><li>ניגודיות צבעים ומצב כהה</li><li>התאמה לטלפון, לטאבלט ולמחשב</li><li>כפתור נגישות שאפשר להזיז, עם אפשרויות תצוגה</li><li>תמיכה בהגדרת "הפחתת תנועה" של המכשיר</li></ul><p>נתקלתם בבעיית נגישות? אשמח לשמוע ולתקן.</p>',
      '<p>I want ' + name + ' to work well for everyone. The site follows the Israeli standard IS 5568 and WCAG 2.1 level AA as far as possible.</p><ul><li>Full keyboard navigation with a clear focus ring</li><li>Screen reader support and alt text for images</li><li>Color contrast and a dark mode</li><li>Works on phone, tablet and desktop</li><li>A movable accessibility button with display options</li><li>Respects the device "reduce motion" setting</li></ul><p>Found an accessibility problem? I would love to hear about it and fix it.</p>') + contactBtns + '<p class="nf-up">' + L('עודכן: דצמבר 2026', 'Updated: December 2026') + '</p>'];
    if (k === 'privacy') return ['🔒 ' + L('מדיניות פרטיות', 'Privacy policy'), '<p>' + L(NF.privHe || 'כל מה שאתם מזינים נשמר רק בדפדפן שלכם.', NF.privEn || 'Everything you enter stays in your own browser.') + '</p><p>' + L('אין הרשמה, אין עוגיות פרסום ואין מעקב אחרי המשתמשים.', 'No sign up, no ad cookies and no tracking.') + '</p>'];
    if (k === 'terms') return ['📜 ' + L('תנאי שימוש', 'Terms of use'), L('<p>השימוש ב-' + name + ' חופשי. האתר ניתן כמו שהוא, בלי התחייבות ובלי אחריות לתוצאות השימוש בו.</p><p>הקוד פתוח ב-GitHub, ואפשר ללמוד ממנו ולהשתמש בו לפי תנאי הרישיון שלו.</p>', '<p>' + name + ' is free to use. It is provided as is, without any warranty.</p><p>The code is open on GitHub and may be used under the terms of its license.</p>') + '<p class="nf-btns"><a class="nf-b" href="' + repo + '" target="_blank" rel="noopener">' + GH + ' ' + L('הקוד ב-GitHub', 'Code on GitHub') + '</a></p>'];
    return ['✉️ ' + L('יצירת קשר', 'Contact'), '<p>' + L('יש שאלה, רעיון לשיפור או משהו שלא עובד? אשמח לשמוע.', 'A question, an idea or something that does not work? I would love to hear.') + '</p>' + contactBtns];
  }
  var dlg;
  function openDlg(k) {
    if (!dlg) {
      dlg = d.createElement('dialog'); dlg.className = 'nf-dlg';
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.nf-x')) dlg.close(); });
      d.body.appendChild(dlg);
    }
    var t = text(k);
    dlg.setAttribute('dir', he() ? 'rtl' : 'ltr');
    dlg.innerHTML = '<div class="nf-dc"><button type="button" class="nf-x" aria-label="' + L('סגירה', 'Close') + '">✕</button><h2>' + t[0] + '</h2>' + t[1] + '</div>';
    dlg.showModal(); dlg.querySelector('.nf-x').focus();
  }
  function render(host) {
    var bar = d.querySelector('.nbar .nb-brand');
    var bi = bar && bar.querySelector('img');
    var logo = NF.logo || (bi ? bi.getAttribute('src') : (d.querySelector('link[rel~="icon"]') || {}).href || 'logo.svg');
    var name = NF.name || (bar ? bar.textContent.trim() : d.title.split(/[·|]/)[0].trim());
    if (bar) { NF.name = name; NF.logo = logo; }
    var f = host.querySelector('.nfoot') || d.createElement('div');
    f.className = 'nfoot';
    f.innerHTML = '<div class="nf-in"><div class="nf-a"><a class="nf-brand" href="#top" aria-label="' + L('חזרה לראש העמוד', 'Back to top') + '"><img src="' + logo + '" alt="" width="26" height="26"><span>' + name + '</span></a>' +
      '<span class="nf-by">' + L('נבנה על ידי', 'Built by') + ' <a class="nf-pill" href="https://www.linkedin.com/in/noya-adivi/" target="_blank" rel="noopener">' + IN + '<span>' + L('נויה אדיבי', 'Noya Adivi') + '</span></a></span></div>' +
      '<nav class="nf-legal" aria-label="' + L('נגישות ומידע', 'Accessibility and info') + '">' + LINKS.map(function (x) { return '<a href="#' + x[0] + '" data-nf="' + x[0] + '">' + x[1] + ' ' + L(x[2], x[3]) + '</a>'; }).join('') + '</nav>' +
      '<div class="nf-soc"><a class="nf-ic" href="' + NF.repo + '" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">' + GH + '</a><a class="nf-ic" href="https://noyaadivi.github.io/noya-website/" target="_blank" rel="noopener" aria-label="' + L('תיק העבודות שלי', 'My portfolio') + '" title="' + L('תיק העבודות שלי', 'My portfolio') + '">' + WEB + '</a></div></div>';
    if (!f.parentNode) host.appendChild(f);
  }
  function init() {
    var host = d.querySelector('footer.site-foot') || d.querySelector('body > footer') || d.querySelector('footer');
    if (!host) { host = d.createElement('footer'); d.body.appendChild(host); }
    host.classList.add('nf-host');
    var mount = d.createElement('footer'); mount.className = 'nf-mount';
    d.body.appendChild(mount);
    render(mount);
    mount.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-nf]');
      if (a) { e.preventDefault(); var k = a.getAttribute('data-nf'), o = own(k); if (o) o.click(); else openDlg(k); return; }
      if (e.target.closest && e.target.closest('.nf-brand')) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    new MutationObserver(function () { render(mount); }).observe(d.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    new MutationObserver(function () { if (!mount.querySelector('.nfoot')) render(mount); }).observe(mount, { childList: true });
    if (!NF.logo) { setTimeout(function () { render(mount); }, 60); addEventListener('load', function () { render(mount); }); }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
