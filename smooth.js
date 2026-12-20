// Moves between the pages of this website without loading everything again: the menu and the picture stay, only the right side changes.
// If anything is missing or fails, the links work as normal links.
(function () {
  var side = document.querySelector('.side'), root = document.documentElement, pages = {}, turn = 0, shown = location.href, wait;
  if (!side || !window.fetch || !window.DOMParser || !history.pushState) return;
  if (document.body.classList.contains('solo') && !root.classList.contains('in')) return;   // a paper opened from outside stays alone
  side.querySelectorAll('a[href]').forEach(function (a) { a.href = a.href; });   // full addresses, because the page address will change
  history.scrollRestoration = 'manual';

  function keep() { try { history.replaceState({ in: 1, y: scrollY }, ''); } catch (x) {} }   // remembers the scroll position for the Back button
  function page(u) {   // the address if this link is another page of the website, otherwise nothing
    var l = new URL(u, location.href);
    return l.origin === location.origin && /\/$/.test(l.pathname) && !l.search && !l.hash ? l.href : '';
  }
  function get(u) {
    return pages[u] || (pages[u] = fetch(u).then(function (r) {
      if (!r.ok) throw 0;
      return r.text();
    }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), m = d.querySelector('main'), s = d.querySelectorAll('.side nav a');
      if (!m || !s.length) throw 0;
      m.querySelectorAll('img').forEach(function (i) {   // start loading the pictures now
        var src = new URL(i.getAttribute('src'), u).href;
        i.setAttribute('src', src); i.removeAttribute('loading'); i.setAttribute('decoding', 'sync'); new Image().src = src;
      });
      return d;
    }).catch(function () { delete pages[u]; throw 0; }));
  }
  function show(u, push, y) {
    var me = ++turn;
    get(u).then(function (d) {
      var main = document.importNode(d.querySelector('main'), true);
      var ready = [].map.call(main.querySelectorAll('img'), function (i) { return i.decode ? i.decode().catch(function () {}) : 0; });
      return Promise.race([Promise.all(ready), new Promise(function (k) { setTimeout(k, 400); })]).then(function () {   // pictures are ready before the page is shown
        if (me !== turn) return;
        if (push) { keep(); history.pushState({ in: 1, y: 0 }, '', u); }
        var c = d.querySelector('link[rel=canonical]'), k = document.querySelector('link[rel=canonical]'), h;
        var now = side.querySelectorAll('nav a'), next = d.querySelectorAll('.side nav a');
        shown = u; document.title = d.title; if (c && k) k.href = c.href;
        document.body.className = d.body.className; root.classList.add('in');
        [].forEach.call(now, function (a, i) {
          if (next[i] && next[i].hasAttribute('aria-current')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
        document.querySelector('main').replaceWith(main);
        scrollTo(0, y || 0);
        h = main.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }   // screen readers start at the new page
      });
    }).catch(function () { if (me === turn) location.href = u; });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'), u;
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || !(u = page(a.href))) return;
    e.preventDefault();
    if (u === location.href) { turn++; scrollTo(0, 0); } else show(u, 1);
  });
  ['pointerover', 'touchstart', 'focusin'].forEach(function (n) {   // start reading the page when the mouse is on the link
    document.addEventListener(n, function (e) {
      var a = e.target.closest && e.target.closest('a[href]'), u = a && !a.hasAttribute('download') && page(a.href);
      if (u && u !== location.href) get(u).catch(function () {});
    }, { passive: true });
  });
  addEventListener('popstate', function (e) {
    if (document.querySelector('.big')) {   // Back closes an open picture first
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      history.pushState({ in: 1, y: scrollY }, '', shown); return;
    }
    if (location.href !== shown) show(location.href, 0, e.state && e.state.y);
  });
  addEventListener('scroll', function () { clearTimeout(wait); wait = setTimeout(function () { if (location.href === shown) keep(); }, 200); }, { passive: true });
  if (history.state && history.state.y) scrollTo(0, history.state.y);
  if (document.fonts) ['400', 'italic 400', '700'].forEach(function (w) { document.fonts.load(w + ' 1em Lato'); });
})();
