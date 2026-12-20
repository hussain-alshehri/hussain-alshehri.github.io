// Opens a picture big when it is clicked. Click the picture for full size, click outside it, the X or Esc to close.
(function () {
  var box, img, from, small;
  function close() {
    if (!box) return;
    box.remove(); box = null; document.documentElement.style.overflow = '';
    if (from) from.focus({ preventScroll: true });
  }
  function open(a) {
    var t = a.querySelector('img'), big = new Image(), x = document.createElement('button');
    from = a; box = document.createElement('div'); box.className = 'big';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', t.alt);
    small = (a.dataset.size || '').split('x');   // a small original is not stretched
    big.src = (window.BIG && window.BIG[a.dataset.big]) || a.href;
    img = new Image(); img.alt = t.alt; img.src = small[1] ? big.src : t.src;
    img.style.setProperty('--r', small[1] ? small[0] / small[1] : t.getAttribute('width') / t.getAttribute('height'));
    if (small[1]) { img.style.maxWidth = small[0] * 1.2 + 'px'; img.style.cursor = 'zoom-out'; }
    big.onload = function () { if (box) img.src = big.src; };
    x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '\u00d7';
    box.append(img, x); document.body.append(box); document.documentElement.style.overflow = 'hidden'; x.focus({ preventScroll: true });
    box.addEventListener('click', function (e) {
      if (e.target !== img || small[1]) return close();
      var r = img.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      if (box.classList.toggle('full')) {
        img.style.width = Math.max(r.width * 1.6, img.naturalWidth / (window.devicePixelRatio || 1)) + 'px';
        box.scrollTo(img.offsetLeft + fx * img.offsetWidth - innerWidth / 2, img.offsetTop + fy * img.offsetHeight - innerHeight / 2);
      } else img.style.width = '';
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.zoom');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); open(a);
  });
  document.addEventListener('keydown', function (e) {
    if (!box) return;
    if (e.key === 'Escape') close(); else if (e.key === 'Tab') e.preventDefault();
  });
})();
