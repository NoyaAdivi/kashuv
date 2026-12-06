/* theme.js: Kashuv's own look and motion ("sound studio").
   - draws an animated scene in the top section of the page
   - gathers the small language and dark-mode buttons into one quiet settings menu,
     so the top bar stays calm and never shifts (the buttons keep working exactly as before)
   Nothing here changes data. Animations stop for reduced motion or "stop animations". */
(() => {
  'use strict';
  const CFG = {"hero": ".hero-text", "head": "header.site-head", "calm": "header.site-head", "move": [{"sel": "#lang-btn", "he": "English", "en": "עברית"}, {"sel": "#theme", "he": "מצב כהה", "en": "Dark mode"}], "float": ["🎧", "🎙️", "📝", "🎵"]};
  const SCENE = `<svg viewBox="0 0 380 170" xmlns="http://www.w3.org/2000/svg">
  <g class="ks-head" transform="translate(40 30)"><path d="M0 50a40 40 0 0 1 80 0" fill="none" stroke="var(--ks-violet-d)" stroke-width="7" stroke-linecap="round"/><rect x="-6" y="44" width="20" height="36" rx="9" fill="var(--ks-violet)" stroke="var(--ks-violet-d)" stroke-width="2.5"/><rect x="66" y="44" width="20" height="36" rx="9" fill="var(--ks-violet)" stroke="var(--ks-violet-d)" stroke-width="2.5"/></g>
  <g transform="translate(150 40)" class="ks-wave">
    <rect class="kw" x="0" y="10" width="10" height="40" rx="5"/><rect class="kw" x="16" y="10" width="10" height="40" rx="5"/><rect class="kw" x="32" y="10" width="10" height="40" rx="5"/><rect class="kw" x="48" y="10" width="10" height="40" rx="5"/><rect class="kw" x="64" y="10" width="10" height="40" rx="5"/><rect class="kw" x="80" y="10" width="10" height="40" rx="5"/><rect class="kw" x="96" y="10" width="10" height="40" rx="5"/><rect class="kw" x="112" y="10" width="10" height="40" rx="5"/><rect class="kw" x="128" y="10" width="10" height="40" rx="5"/><rect class="kw" x="144" y="10" width="10" height="40" rx="5"/><rect class="kw" x="160" y="10" width="10" height="40" rx="5"/><rect class="kw" x="176" y="10" width="10" height="40" rx="5"/>
  </g>
  <g class="ks-cap"><rect x="126" y="108" width="236" height="44" rx="16" fill="var(--sk-paper)" stroke="var(--sk-line)" stroke-width="2.5"/><circle cx="148" cy="130" r="6" fill="#e5484d" class="ks-rec"/>
    <rect class="ks-w w1" x="164" y="125" width="44" height="10" rx="5" fill="var(--ks-aqua-d)" opacity=".7"/><rect class="ks-w w2" x="214" y="125" width="30" height="10" rx="5" fill="var(--ks-aqua-d)" opacity=".7"/><rect class="ks-w w3" x="250" y="125" width="52" height="10" rx="5" fill="var(--ks-violet-d)" opacity=".7"/><rect class="ks-w w4" x="308" y="125" width="34" height="10" rx="5" fill="var(--ks-aqua-d)" opacity=".7"/></g>
  <g class="ks-note"><text x="20" y="150" font-size="22">✨</text></g>
</svg>`;
  const EN = () => (document.documentElement.lang || '').startsWith('en');
  const $ = (s, r = document) => r.querySelector(s);

  function sceneLang(root = document) { root.querySelectorAll('.sk-scene [data-en], .sk-scene[data-x] [data-en]').forEach(x => { x.textContent = EN() ? x.dataset.en : x.dataset.he; }); }
  new MutationObserver(() => sceneLang()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  function scene() {
    const host = $(CFG.hero);
    if (!host || host.querySelector('.sk-scene')) return;
    const s = document.createElement('div');
    s.className = 'sk-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    s.querySelectorAll('[data-en]').forEach(x => { x.dataset.he = x.textContent; });
    sceneLang(s);
    const anchor = CFG.after && host.querySelector(CFG.after);
    anchor ? anchor.after(s) : CFG.prepend ? host.prepend(s) : host.appendChild(s);
    host.classList.add('sk-hero');
  }

  /* one settings button instead of a row of small ones */
  function menu() {
    const head = $(CFG.head);
    if (!head || head.querySelector('.sk-cfg')) return;
    const items = CFG.move.map(m => ({ m, el: $(m.sel) })).filter(x => x.el);
    if (!items.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'sk-cfgw';
    wrap.innerHTML = `<button type="button" class="sk-cfg" aria-expanded="false" aria-controls="sk-panel"><span aria-hidden="true">⚙️</span><b class="sk-cfg-t"></b></button><div class="sk-panel" id="sk-panel" role="menu" hidden></div>`;
    const btn = wrap.firstElementChild, panel = wrap.lastElementChild;
    items.forEach(({ m, el }) => {
      const row = document.createElement('div');
      row.className = 'sk-row';
      row.innerHTML = `<span class="sk-l"></span>`;
      row.firstElementChild.dataset.he = m.he; row.firstElementChild.dataset.en = m.en;
      row.appendChild(el);
      panel.appendChild(row);
    });
    (CFG.headAnchor ? $(CFG.headAnchor) : head).appendChild(wrap);
    const label = () => {
      btn.querySelector('.sk-cfg-t').textContent = EN() ? 'Settings' : 'הגדרות';
      btn.setAttribute('aria-label', EN() ? 'Settings' : 'הגדרות');
      panel.querySelectorAll('.sk-l').forEach(l => { l.textContent = EN() ? l.dataset.en : l.dataset.he; });
    };
    label();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', e => { e.stopPropagation(); const open = panel.hidden; panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
  }

  function bgfx() {
    if (!CFG.float || document.querySelector('.sk-bgfx')) return;
    const f = document.createElement('div');
    f.className = 'sk-bgfx'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = CFG.float.map(x => `<i>${x}</i>`).join('');
    document.body.prepend(f);
  }

  function run() { if (CFG.calm) document.querySelectorAll(CFG.calm).forEach(e => e.classList.add('sk-calm')); scene(); menu(); bgfx(); }
  function start() {
    run();
    let q = false;
    new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(() => { q = false; scene(); }); } })
      .observe(document.body, { childList: true, subtree: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
