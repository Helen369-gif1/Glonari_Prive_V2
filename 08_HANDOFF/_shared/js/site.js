/* Glonari Privé V2 — shared behaviour: menu, Gia panel, quick estimate. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* Navigation menu (narrow screens) */
  var menuBtn = $('.menu-btn'), nav = $('#site-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus();
      }
    });
  }

  /* Gia panel: opens on request only, never automatically */
  var launch = $('#gia-launch'), panel = $('#gia-panel');
  if (launch && panel) {
    var chat = $('#gia-chat', panel);
    var setOpen = function (v) {
      panel.hidden = !v; launch.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) { var c = $('.gia-close', panel); if (c) c.focus(); } else { launch.focus(); }
    };
    launch.addEventListener('click', function () { setOpen(panel.hidden); });
    $('.gia-close', panel).addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
    panel.querySelectorAll('[data-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var me = document.createElement('p'); me.className = 'gia-msg me'; me.textContent = b.textContent;
        var re = document.createElement('p'); re.className = 'gia-msg'; re.textContent = panel.getAttribute('data-status');
        chat.append(me, re);
      });
    });
  }

  /* HOME-05 quick estimate: invest = value x qualification; monthly fee = value x 8.5% / 12 */
  var qe = $('#quick-estimate');
  if (qe) {
    var vIn = $('#qe-value', qe), qIn = $('#qe-q', qe), invOut = $('#qe-invest', qe), feeOut = $('#qe-fee', qe), link = $('#qe-link', qe);
    var usd = function (n) { return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }); };
    var update = function () {
      var v = Number(vIn.value), q = Number(qIn.value);
      var ok = isFinite(v) && v > 0 && isFinite(q) && q > 0 && q <= 100;
      vIn.setAttribute('aria-invalid', isFinite(v) && v > 0 ? 'false' : 'true');
      qIn.setAttribute('aria-invalid', isFinite(q) && q > 0 && q <= 100 ? 'false' : 'true');
      if (!ok) { invOut.textContent = '—'; feeOut.textContent = '—'; return; }
      var inv = Math.round(v * q / 100), fee = Math.round(v * 0.085 / 12);
      invOut.textContent = usd(inv); feeOut.textContent = usd(fee);
      link.href = 'finance.html?mode=member&value=' + Math.round(v) + '&personal=' + inv + '&qualification=' + q;
    };
    vIn.addEventListener('input', update); qIn.addEventListener('input', update); update();
  }
})();

/* Chapter index, reveal on scroll, carousel */
(function () {
  var secs = Array.prototype.slice.call(document.querySelectorAll('main > section[data-section-id]'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.index a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = secs.indexOf(en.target);
        links.forEach(function (a, k) { a.classList.toggle('on', k === i); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { io.observe(s); });
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.copy, .figures, .paths .path, .reserve, .quick, .steps, .ring, .nested-wrap, .slide').forEach(function (el) {
      if (el.closest('.hero')) return;
      el.classList.add('reveal'); rv.observe(el);
    });
  }
  var track = document.querySelector('.track');
  document.querySelectorAll('.car-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!track) return;
      var w = track.querySelector('.slide').getBoundingClientRect().width + 24;
      track.scrollBy({ left: Number(b.dataset.dir) * w, behavior: 'smooth' });
    });
  });
  if (track) track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') track.scrollBy({ left: 300, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') track.scrollBy({ left: -300, behavior: 'smooth' });
  });
})();

/* Header: transparent over the first dark screen, dark backing once it leaves it */
(function () {
  var h = document.querySelector('.site-header'), hero = document.querySelector('.hero');
  if (!h) return;
  function upd() {
    var lim = hero ? hero.getBoundingClientRect().bottom - h.offsetHeight : 0;
    h.classList.toggle('solid', !hero || lim <= 0 || document.querySelector('.nav.open') !== null);
  }
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
  document.addEventListener('click', function () { setTimeout(upd, 0); }); upd();
})();
